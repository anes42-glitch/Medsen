import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  classifySensorVector,
  INITIAL_HISTORY_SCANS,
  SENSOR_DEFINITIONS,
  SIMULATION_PROFILES,
} from '../data/mockScans';

const STORAGE_KEY_HISTORY = 'dr_nose_scan_history_v1';
const STORAGE_KEY_BASELINES = 'dr_nose_baselines_v1';
const MAX_HISTORY_POINTS = 120; // 120-second rolling telemetry window

/**
 * Expected Flask backend payload at GET /api/latest:
 * {
 *   "timestamp": "2026-12-18T11:52:45Z",
 *   "hardwareState": "Sampling", // "Warming Up" | "Ready" | "Sampling" | "Purging" | "Complete"
 *   "sensors": {
 *     "mq135": 2.45,
 *     "mq3": 1.82,
 *     "mq138": 1.64,
 *     "mq2": 2.12,
 *     "bme680": 51.0
 *   },
 *   "resistanceKOhm": {
 *     "mq135": 14.2, "mq3": 10.9, "mq138": 18.1, "mq2": 9.4, "bme680": 41.5
 *   },
 *   "env": { "tempC": 31.4, "humidity": 46.8, "pressureHpa": 1013.2 }
 * }
 */

function loadInitialBaselines() {
  const defaults = {};
  const defaultR0 = {};
  SENSOR_DEFINITIONS.forEach((s) => {
    defaults[s.id] = s.baselineValue;
    defaultR0[s.id] = s.defaultR0;
  });
  try {
    const raw = localStorage.getItem(STORAGE_KEY_BASELINES);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        ppm: { ...defaults, ...(parsed.ppm || {}) },
        r0: { ...defaultR0, ...(parsed.r0 || {}) },
      };
    }
  } catch {
    // Ignore storage read errors
  }
  return { ppm: defaults, r0: defaultR0 };
}

function loadInitialScans() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_HISTORY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Ignore storage read errors
  }
  return INITIAL_HISTORY_SCANS;
}

function formatTimeLabel(date) {
  return date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

function createSeedSeries(baselines) {
  const now = Date.now();
  const points = [];
  for (let i = 59; i >= 0; i--) {
    const ts = new Date(now - i * 1000);
    const wave = Math.sin(i * 0.22) * 0.04;
    const values = {};
    SENSOR_DEFINITIONS.forEach((s, idx) => {
      const jitter = Math.sin(i * 0.37 + idx * 1.4) * (s.baselineValue * 0.025);
      values[s.id] = Number((baselines[s.id] * (1 + wave) + jitter).toFixed(2));
    });
    points.push({
      ts: ts.getTime(),
      label: formatTimeLabel(ts),
      phase: 'Baseline',
      values,
    });
  }
  return points;
}

export function useSensorStream() {
  const initialBaselines = useMemo(() => loadInitialBaselines(), []);
  const [baselines, setBaselines] = useState(initialBaselines.ppm);
  const [r0Map, setR0Map] = useState(initialBaselines.r0);

  // Simulation Mode defaults ON so the dashboard never breaks without hardware attached
  const [simulationMode, setSimulationMode] = useState(true);
  const [simulationProfile, setSimulationProfile] = useState('ketone');
  const [sampleType, setSampleType] = useState('Breath');

  // Connection & Hardware State
  const [esp32Connected, setEsp32Connected] = useState(false);
  const [lastPacketTs, setLastPacketTs] = useState(Date.now());
  const [packetAgeSec, setPacketAgeSec] = useState(1);
  const [hardwareState, setHardwareState] = useState('Ready'); // Warming Up | Ready | Sampling | Purging | Complete
  const [buzzerCue, setBuzzerCue] = useState('Idle — Pod Ready');

  // Guided Scan Protocol state: idle | preheat | intake | hold | purge | complete
  const [scanPhaseIndex, setScanPhaseIndex] = useState(0); // 0 = Ready/Idle, 1..4 = protocol steps, 5 = Complete
  const [scanElapsedSec, setScanElapsedSec] = useState(0);
  const [burnInElapsedSec, setBurnInElapsedSec] = useState(185); // Starts burned-in; user can reset or simulate warm-up

  // Telemetry buffer & environmental strip
  const [series, setSeries] = useState(() => createSeedSeries(initialBaselines.ppm));
  const [env, setEnv] = useState({
    tempC: 31.4,
    humidity: 46.8,
    pressureHpa: 1013.2,
    dht22TempC: 25.8,
    dht22Humidity: 44.5,
    driftCorrection: true,
    compensationFactor: 0.984,
  });

  // Saved scan history
  const [scanHistory, setScanHistory] = useState(loadInitialScans);
  const scanPeakRef = useRef({ ...initialBaselines.ppm });

  // Persist history & baselines
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify(scanHistory));
    } catch {
      // Ignore quota issues
    }
  }, [scanHistory]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY_BASELINES,
        JSON.stringify({ ppm: baselines, r0: r0Map })
      );
    } catch {
      // Ignore quota issues
    }
  }, [baselines, r0Map]);

  // Update "2s ago" packet age counter cleanly
  useEffect(() => {
    const timer = setInterval(() => {
      setPacketAgeSec(Math.max(0, Math.floor((Date.now() - lastPacketTs) / 1000)));
    }, 500);
    return () => clearInterval(timer);
  }, [lastPacketTs]);

  // Compute simulated response curve multiplier [0..1] based on guided scan elapsed seconds
  const getSimulatedEnvelope = useCallback((elapsed, state) => {
    if (state === 'Warming Up') return 0.12;
    if (state === 'Ready') return 0.0;
    if (state === 'Purging') {
      return Math.max(0, 0.72 * Math.exp(-Math.max(0, elapsed - 36) * 0.18));
    }
    if (state === 'Complete') return 0.05;
    // Sampling protocol:
    // 0-8s: Preheat / Baseline -> 0.03
    // 8-16s: Insert Sample / Exhale -> smooth sigmoid ramp up
    // 16-36s: Hold 20s -> plateau around 0.92..1.0
    if (elapsed < 8) return 0.03;
    if (elapsed < 16) {
      const t = (elapsed - 8) / 8;
      return 0.03 + 0.92 * (1 - Math.exp(-3.4 * t));
    }
    if (elapsed <= 36) {
      const micro = Math.sin((elapsed - 16) * 0.35) * 0.03;
      return Math.min(1.02, 0.96 + micro);
    }
    return Math.max(0, 0.9 * Math.exp(-(elapsed - 36) * 0.22));
  }, []);

  // Guided Scan Protocol progression (runs 1Hz when active)
  useEffect(() => {
    if (
      hardwareState !== 'Sampling' &&
      hardwareState !== 'Purging' &&
      hardwareState !== 'Warming Up'
    ) {
      return undefined;
    }

    const interval = setInterval(() => {
      setBurnInElapsedSec((prev) => prev + 1);

      if (hardwareState === 'Warming Up') {
        setScanElapsedSec((prev) => {
          const next = prev + 1;
          if (next >= 10) {
            setHardwareState('Ready');
            setScanPhaseIndex(0);
            setBuzzerCue('2x Short Beep — Chamber Ready');
            return 0;
          }
          return next;
        });
        return;
      }

      setScanElapsedSec((prev) => {
        const next = prev + 1;
        if (hardwareState === 'Sampling') {
          if (next < 8) {
            setScanPhaseIndex(1);
            setBuzzerCue('Single Beep — Capturing Clean Baseline');
          } else if (next < 16) {
            setScanPhaseIndex(2);
            setBuzzerCue('Double Beep — Insert Sample / Exhale Now');
          } else if (next < 36) {
            setScanPhaseIndex(3);
            setBuzzerCue('Steady Amber/Cyan — Hold Sample (20s)');
          } else {
            setHardwareState('Purging');
            setScanPhaseIndex(4);
            setBuzzerCue('Long Beep — Purging Chamber Airflow');
          }
        } else if (hardwareState === 'Purging') {
          setScanPhaseIndex(4);
          if (next >= 46) {
            setHardwareState('Complete');
            setScanPhaseIndex(5);
            setBuzzerCue('Triple Chime — Diagnostic Complete');
          }
        }
        return next;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [hardwareState]);

  // 1Hz Telemetry Loop: polls Flask /api/latest when simulationMode=false, else generates synthetic VOC stream
  useEffect(() => {
    const tick = async () => {
      const now = new Date();
      let nextValues = null;
      let nextEnv = null;
      let chartPhase = 'Baseline';

      if (scanPhaseIndex === 2 || scanPhaseIndex === 3) {
        chartPhase = 'Exposure';
      } else if (scanPhaseIndex === 4 || hardwareState === 'Purging') {
        chartPhase = 'Purge';
      }

      if (!simulationMode) {
        try {
          const controller = new AbortController();
          const timeout = setTimeout(() => controller.abort(), 850);
          const res = await fetch('/api/latest', { signal: controller.signal });
          clearTimeout(timeout);

          if (res.ok) {
            const payload = await res.json();
            if (payload && payload.sensors) {
              nextValues = payload.sensors;
              if (payload.env) {
                nextEnv = payload.env;
              }
              if (payload.hardwareState) {
                setHardwareState(payload.hardwareState);
              }
              setEsp32Connected(true);
              setLastPacketTs(Date.now());
            }
          } else {
            setEsp32Connected(false);
          }
        } catch {
          setEsp32Connected(false);
        }
      } else {
        setEsp32Connected(false);
      }

      // Generate synthetic telemetry when in Simulation Mode (or if hardware offline)
      if (!nextValues) {
        const profile = SIMULATION_PROFILES[simulationProfile] || SIMULATION_PROFILES.ketone;
        const envelope = getSimulatedEnvelope(scanElapsedSec, hardwareState);
        nextValues = {};

        SENSOR_DEFINITIONS.forEach((s, idx) => {
          const base = baselines[s.id] ?? s.baselineValue;
          const peak = profile.peaks[s.id] ?? base * 1.2;
          const noiseAmplitude = s.id === 'bme680' ? 1.4 : 0.055;
          const noise =
            (Math.sin(now.getTime() * 0.0021 + idx * 2.3) * 0.6 +
              (Math.random() - 0.5) * 0.8) *
            noiseAmplitude;
          const val = Math.max(0.2, base + (peak - base) * envelope + noise);
          nextValues[s.id] = Number(val.toFixed(s.id === 'bme680' ? 1 : 2));
        });

        // Subtle chamber temperature & humidity coupling during breath intake
        const breathHumidityBoost = chartPhase === 'Exposure' ? 3.2 : 0;
        nextEnv = {
          tempC: Number((31.4 + Math.sin(now.getTime() * 0.0004) * 0.2).toFixed(1)),
          humidity: Number(
            (46.6 + breathHumidityBoost + Math.cos(now.getTime() * 0.0006) * 0.5).toFixed(1)
          ),
          pressureHpa: 1013.2,
          dht22TempC: 25.8,
          dht22Humidity: 44.5,
          driftCorrection: true,
          compensationFactor: Number((0.982 + Math.sin(now.getTime() * 0.0005) * 0.004).toFixed(3)),
        };

        if (simulationMode) {
          setLastPacketTs(Date.now());
        }
      }

      // Track peak reading during an active scan for accurate classification summary
      if (hardwareState === 'Sampling') {
        SENSOR_DEFINITIONS.forEach((s) => {
          if (nextValues[s.id] > (scanPeakRef.current[s.id] || 0)) {
            scanPeakRef.current[s.id] = nextValues[s.id];
          }
        });
      }

      if (nextEnv) {
        setEnv((prev) => ({ ...prev, ...nextEnv }));
      }

      setSeries((prev) => {
        const point = {
          ts: now.getTime(),
          label: formatTimeLabel(now),
          phase: chartPhase,
          values: nextValues,
        };
        const updated = [...prev, point];
        return updated.length > MAX_HISTORY_POINTS
          ? updated.slice(updated.length - MAX_HISTORY_POINTS)
          : updated;
      });
    };

    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [
    baselines,
    getSimulatedEnvelope,
    hardwareState,
    scanElapsedSec,
    scanPhaseIndex,
    simulationMode,
    simulationProfile,
  ]);

  const latestPoint = series[series.length - 1] || { values: baselines, label: '--:--:--', phase: 'Baseline' };
  const currentValues = latestPoint.values;

  // Sensor resistance estimates Rs (kOhm) derived from baseline R0 and concentration ratio
  const resistanceMap = useMemo(() => {
    const map = {};
    SENSOR_DEFINITIONS.forEach((s) => {
      const val = currentValues[s.id] || baselines[s.id];
      const base = baselines[s.id] || s.baselineValue;
      const ratio = Math.max(0.2, base / Math.max(0.1, val));
      const r0 = r0Map[s.id] || s.defaultR0;
      const rs = Number((r0 * Math.pow(ratio, 0.72)).toFixed(2));
      map[s.id] = {
        r0,
        rs,
        ratio: Number((rs / r0).toFixed(2)),
        driftPct: Number((((rs - r0) / r0) * 100).toFixed(1)),
      };
    });
    return map;
  }, [baselines, currentValues, r0Map]);

  // ML analytical inference computed on current vector (or peak vector if Complete)
  const activeAnalysisVector =
    hardwareState === 'Complete' ? scanPeakRef.current : currentValues;

  const analysis = useMemo(
    () => classifySensorVector(activeAnalysisVector, baselines),
    [activeAnalysisVector, baselines]
  );

  // Actions
  const startScan = useCallback(() => {
    scanPeakRef.current = { ...currentValues };
    setScanElapsedSec(0);
    setScanPhaseIndex(1);
    setHardwareState('Sampling');
    setBuzzerCue('Single Beep — Scan Initiated');
  }, [currentValues]);

  const purgeChamber = useCallback(() => {
    setHardwareState('Purging');
    setScanPhaseIndex(4);
    setScanElapsedSec(37);
    setBuzzerCue('Long Beep — Manual Chamber Purge');
  }, []);

  const triggerWarmup = useCallback(() => {
    setHardwareState('Warming Up');
    setScanPhaseIndex(0);
    setScanElapsedSec(0);
    setBurnInElapsedSec(15);
    setBuzzerCue('Heating MOX Array — Burn-in Window Active');
  }, []);

  const setCurrentAirAsBaseline = useCallback(() => {
    setBaselines({ ...currentValues });
    const nextR0 = {};
    SENSOR_DEFINITIONS.forEach((s) => {
      nextR0[s.id] = resistanceMap[s.id]?.rs || s.defaultR0;
    });
    setR0Map(nextR0);
    setBuzzerCue('Baseline Calibrated — Current Clean Air Saved as R0');
  }, [currentValues, resistanceMap]);

  const saveCurrentScanToHistory = useCallback(() => {
    const vectorToSave =
      hardwareState === 'Complete' ? { ...scanPeakRef.current } : { ...currentValues };
    const result = classifySensorVector(vectorToSave, baselines);
    const idNum = 42 + scanHistory.length;
    const newRecord = {
      id: `SCAN-2026-0${idNum}`,
      timestamp: new Date().toISOString(),
      sampleType,
      pattern: result.pattern,
      severity: result.severity,
      confidence: result.confidence,
      explanation: result.explanation,
      contributions: result.contributions,
      env: { ...env },
      vector: vectorToSave,
      baseline: { ...baselines },
    };
    setScanHistory((prev) => [newRecord, ...prev]);
    return newRecord;
  }, [baselines, currentValues, env, hardwareState, sampleType, scanHistory.length]);

  const exportCsv = useCallback(() => {
    const headers = [
      'timestamp',
      'phase',
      'mq135_ppm',
      'mq3_ppm',
      'mq138_ppm',
      'mq2_ppm',
      'bme680_iaq',
      'temp_c',
      'humidity_pct',
    ];
    const rows = series.map((pt) => [
      new Date(pt.ts).toISOString(),
      pt.phase,
      pt.values.mq135,
      pt.values.mq3,
      pt.values.mq138,
      pt.values.mq2,
      pt.values.bme680,
      env.tempC,
      env.humidity,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dr-nose-telemetry-${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }, [env.humidity, env.tempC, series]);

  return {
    simulationMode,
    setSimulationMode,
    simulationProfile,
    setSimulationProfile,
    sampleType,
    setSampleType,
    esp32Connected,
    packetAgeSec,
    hardwareState,
    buzzerCue,
    scanPhaseIndex,
    scanElapsedSec,
    burnInElapsedSec,
    series,
    currentValues,
    baselines,
    r0Map,
    resistanceMap,
    env,
    analysis,
    scanHistory,
    startScan,
    purgeChamber,
    triggerWarmup,
    setCurrentAirAsBaseline,
    saveCurrentScanToHistory,
    exportCsv,
  };
}
