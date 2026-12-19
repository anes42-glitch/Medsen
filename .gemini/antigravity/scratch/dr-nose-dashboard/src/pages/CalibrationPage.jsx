import React, { useState } from 'react';
import { CheckCircle2, Flame, RefreshCw, Sliders } from 'lucide-react';
import { SENSOR_DEFINITIONS } from '../data/mockScans';
import { Button } from '../components/ui/Button';
import { StatusBadge } from '../components/ui/Badge';

export function CalibrationPage({ stream }) {
  const {
    baselines,
    currentValues,
    resistanceMap,
    burnInElapsedSec,
    hardwareState,
    setCurrentAirAsBaseline,
    triggerWarmup,
  } = stream;

  const [calibratedFlag, setCalibratedFlag] = useState(false);

  const handleSetBaseline = () => {
    setCurrentAirAsBaseline();
    setCalibratedFlag(true);
    setTimeout(() => setCalibratedFlag(false), 3000);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      {/* Header & One-Click Baseline Action */}
      <div
        className="clinical-panel"
        style={{
          padding: '18px 20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '14px',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: '10px',
              backgroundColor: 'var(--bg-elevated)',
              border: '1px solid var(--border-subtle)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--status-active)',
            }}
          >
            <Sliders size={18} />
          </div>
          <div>
            <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 600 }}>
              Calibration & MOX Burn-In Monitor
            </h2>
            <p style={{ margin: '2px 0 0', fontSize: '12.5px', color: 'var(--text-muted)' }}>
              Track sensor heater burn-in stability, live resistance (Rₛ), and clean-air reference (R₀).
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <Button
            variant="secondary"
            size="md"
            icon={<Flame size={15} />}
            onClick={triggerWarmup}
          >
            Simulate Burn-In Window
          </Button>
          <Button
            variant={calibratedFlag ? 'healthy' : 'solid'}
            size="md"
            icon={calibratedFlag ? <CheckCircle2 size={15} /> : <RefreshCw size={15} />}
            onClick={handleSetBaseline}
          >
            {calibratedFlag
              ? 'Clean Air Baseline Updated'
              : 'Set Current Air as Baseline'}
          </Button>
        </div>
      </div>

      {/* Per-Sensor Resistance & Drift Table */}
      <div className="clinical-panel" style={{ padding: '18px 20px' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '14px',
            flexWrap: 'wrap',
            gap: '8px',
          }}
        >
          <h3 style={{ margin: 0, fontSize: '14.5px', fontWeight: 600 }}>
            Sensor Array Resistance & Drift Matrix (R₀ / Rₛ)
          </h3>
          <StatusBadge tone={hardwareState === 'Warming Up' ? 'warning' : 'healthy'}>
            {hardwareState === 'Warming Up'
              ? 'Heater Burn-In Active'
              : 'Heater Thermal Equilibrium OK'}
          </StatusBadge>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
            <thead>
              <tr
                style={{
                  borderBottom: '1px solid var(--border-subtle)',
                  color: 'var(--text-muted)',
                  textAlign: 'left',
                  fontSize: '12px',
                }}
              >
                <th style={{ padding: '10px' }}>Channel</th>
                <th style={{ padding: '10px' }}>Target Family</th>
                <th style={{ padding: '10px' }}>Baseline R₀</th>
                <th style={{ padding: '10px' }}>Live Rₛ</th>
                <th style={{ padding: '10px' }}>Rₛ / R₀ Ratio</th>
                <th style={{ padding: '10px' }}>Drift vs R₀</th>
                <th style={{ padding: '10px' }}>Burn-In Progress</th>
                <th style={{ padding: '10px' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {SENSOR_DEFINITIONS.map((s) => {
                const res = resistanceMap[s.id] || {
                  r0: s.defaultR0,
                  rs: s.defaultR0,
                  ratio: 1,
                  driftPct: 0,
                };
                const burnPct = Math.min(
                  100,
                  Math.round((burnInElapsedSec / s.burnInTargetSec) * 100)
                );
                const isWarming = hardwareState === 'Warming Up' || burnPct < 100;
                const isDrifting = Math.abs(res.driftPct) > 15;

                const tone = isWarming
                  ? 'warning'
                  : isDrifting
                  ? 'warning'
                  : 'healthy';

                const label = isWarming
                  ? 'Warming Up'
                  : isDrifting
                  ? 'Drift Detected'
                  : 'Calibrated';

                return (
                  <tr key={s.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                    <td style={{ padding: '12px 10px', fontWeight: 700 }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                        <span
                          style={{
                            width: 8,
                            height: 8,
                            borderRadius: '2px',
                            backgroundColor: s.color,
                          }}
                        />
                        {s.name}
                      </span>
                    </td>
                    <td style={{ padding: '12px 10px', color: 'var(--text-secondary)' }}>
                      {s.shortFamily}
                    </td>
                    <td className="tabular-nums" style={{ padding: '12px 10px' }}>
                      {res.r0.toFixed(2)} kΩ
                    </td>
                    <td className="tabular-nums" style={{ padding: '12px 10px' }}>
                      {res.rs.toFixed(2)} kΩ
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                        ({currentValues[s.id]} {s.unit} · Base {baselines[s.id]})
                      </div>
                    </td>
                    <td className="tabular-nums" style={{ padding: '12px 10px', fontWeight: 600 }}>
                      {res.ratio.toFixed(2)}
                    </td>
                    <td
                      className="tabular-nums"
                      style={{
                        padding: '12px 10px',
                        fontWeight: 600,
                        color: isDrifting ? 'var(--status-warning)' : 'var(--status-healthy)',
                      }}
                    >
                      {res.driftPct >= 0 ? '+' : ''}
                      {res.driftPct.toFixed(1)}%
                    </td>
                    <td style={{ padding: '12px 10px', minWidth: '140px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div
                          style={{
                            flex: 1,
                            height: 6,
                            borderRadius: '999px',
                            backgroundColor: 'var(--bg-inset)',
                            overflow: 'hidden',
                          }}
                        >
                          <div
                            style={{
                              width: `${burnPct}%`,
                              height: '100%',
                              backgroundColor:
                                burnPct < 100
                                  ? 'var(--status-warning)'
                                  : 'var(--status-healthy)',
                              transition: 'width 0.3s ease',
                            }}
                          />
                        </div>
                        <span className="tabular-nums" style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
                          {burnPct}%
                        </span>
                      </div>
                    </td>
                    <td style={{ padding: '12px 10px' }}>
                      <StatusBadge tone={tone}>{label}</StatusBadge>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
