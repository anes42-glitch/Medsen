import React, { useMemo, useState } from 'react';
import { SENSOR_DEFINITIONS } from '../data/mockScans';
import { ProtocolStepper } from '../components/dashboard/ProtocolStepper';
import { SensorCard } from '../components/dashboard/SensorCard';
import { TimeSeriesChart } from '../components/dashboard/TimeSeriesChart';
import { FingerprintRadar } from '../components/dashboard/FingerprintRadar';
import { AnalysisPanel } from '../components/dashboard/AnalysisPanel';

export function DashboardPage({ stream }) {
  const [selectedSensorId, setSelectedSensorId] = useState(null);

  const {
    simulationMode,
    simulationProfile,
    setSimulationProfile,
    sampleType,
    setSampleType,
    hardwareState,
    buzzerCue,
    scanPhaseIndex,
    scanElapsedSec,
    series,
    currentValues,
    baselines,
    env,
    analysis,
    saveCurrentScanToHistory,
  } = stream;

  const sparklinesBySensor = useMemo(() => {
    const map = {};
    SENSOR_DEFINITIONS.forEach((s) => {
      map[s.id] = series.map((pt) => pt.values[s.id] ?? baselines[s.id]);
    });
    return map;
  }, [baselines, series]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      {/* Guided Scan Protocol Stepper */}
      <ProtocolStepper
        hardwareState={hardwareState}
        scanPhaseIndex={scanPhaseIndex}
        scanElapsedSec={scanElapsedSec}
        buzzerCue={buzzerCue}
        sampleType={sampleType}
        onChangeSampleType={setSampleType}
        simulationMode={simulationMode}
        simulationProfile={simulationProfile}
        onChangeSimulationProfile={setSimulationProfile}
      />

      {/* Row 1 — Live KPI & Sensor Matrix Cards */}
      <section aria-label="Live sensor matrix">
        <div className="sensor-matrix-grid">
          {SENSOR_DEFINITIONS.map((sensor) => (
            <SensorCard
              key={sensor.id}
              sensor={sensor}
              value={currentValues[sensor.id]}
              baseline={baselines[sensor.id]}
              historyValues={sparklinesBySensor[sensor.id]}
              hardwareState={hardwareState}
              selected={selectedSensorId === sensor.id}
              onSelect={(id) =>
                setSelectedSensorId((prev) => (prev === id ? null : id))
              }
            />
          ))}
        </div>
      </section>

      {/* Row 2 — Primary Visualizations (65% Time-Series / 35% Olfactory Fingerprint Radar) */}
      <section className="primary-viz-split" aria-label="Primary telemetry visualizations">
        <TimeSeriesChart
          series={series}
          baselines={baselines}
          selectedSensorId={selectedSensorId}
          onSelectSensor={setSelectedSensorId}
        />
        <FingerprintRadar
          vector={currentValues}
          baselines={baselines}
          primaryLabel="Current Sample"
          severity={analysis.severity}
        />
      </section>

      {/* Row 3 — Analytical Inference & Environmental Compensation */}
      <section aria-label="Analytical inference and environmental telemetry">
        <AnalysisPanel
          analysis={analysis}
          env={env}
          hardwareState={hardwareState}
          onSaveScan={saveCurrentScanToHistory}
        />
      </section>
    </div>
  );
}
