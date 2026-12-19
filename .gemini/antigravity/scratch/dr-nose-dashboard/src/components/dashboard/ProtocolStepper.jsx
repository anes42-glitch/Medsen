import React from 'react';
import { Bell, CheckCircle2, Volume2 } from 'lucide-react';
import { SAMPLE_TYPES, SIMULATION_PROFILES } from '../../data/mockScans';

const PROTOCOL_STEPS = [
  { index: 1, title: '1. Preheat / Baseline', duration: '0–8s' },
  { index: 2, title: '2. Insert Sample / Exhale', duration: '8–16s' },
  { index: 3, title: '3. Hold 20s', duration: '16–36s' },
  { index: 4, title: '4. Purge Chamber', duration: '36–46s' },
];

export function ProtocolStepper({
  hardwareState,
  scanPhaseIndex,
  scanElapsedSec,
  buzzerCue,
  sampleType,
  onChangeSampleType,
  simulationMode,
  simulationProfile,
  onChangeSimulationProfile,
}) {
  const progressPct =
    hardwareState === 'Complete'
      ? 100
      : hardwareState === 'Sampling' || hardwareState === 'Purging'
      ? Math.min(100, Math.round((scanElapsedSec / 46) * 100))
      : 0;

  return (
    <div
      className="clinical-panel"
      style={{
        padding: '14px 18px',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
      }}
    >
      {/* Top row: Protocol Title, Buzzer Sync, Sample Type & Sim Profile */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>
            Guided Scan Protocol
          </span>
          <span
            className="mono tabular-nums"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '11.5px',
              padding: '3px 9px',
              borderRadius: 'var(--radius-full)',
              backgroundColor: 'var(--bg-inset)',
              border: '1px solid var(--border-subtle)',
              color:
                hardwareState === 'Sampling'
                  ? 'var(--status-active)'
                  : hardwareState === 'Purging'
                  ? 'var(--status-warning)'
                  : 'var(--text-secondary)',
            }}
          >
            <Volume2 size={12} />
            {buzzerCue}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          {/* Sample Matrix Selector */}
          <label
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '12px',
              color: 'var(--text-secondary)',
            }}
          >
            <span>Sample:</span>
            <select
              value={sampleType}
              onChange={(e) => onChangeSampleType(e.target.value)}
              style={{
                backgroundColor: 'var(--bg-inset)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-sm)',
                padding: '4px 8px',
                fontSize: '12px',
              }}
            >
              {SAMPLE_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </label>

          {/* Simulation Profile Selector */}
          {simulationMode && (
            <label
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '12px',
                color: 'var(--text-secondary)',
              }}
            >
              <span>Sim Profile:</span>
              <select
                value={simulationProfile}
                onChange={(e) => onChangeSimulationProfile(e.target.value)}
                style={{
                  backgroundColor: 'var(--bg-inset)',
                  color: 'var(--status-active)',
                  border: '1px solid var(--status-active-border)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '4px 8px',
                  fontSize: '12px',
                  fontWeight: 500,
                }}
              >
                {Object.values(SIMULATION_PROFILES).map((prof) => (
                  <option key={prof.id} value={prof.id}>
                    {prof.label}
                  </option>
                ))}
              </select>
            </label>
          )}

          <span className="tabular-nums" style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
            {hardwareState === 'Sampling' || hardwareState === 'Purging'
              ? `${scanElapsedSec}s / 46s`
              : hardwareState === 'Complete'
              ? '46s / 46s'
              : 'Idle'}
          </span>
        </div>
      </div>

      {/* 4-Step Progress Bar */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
          gap: '8px',
        }}
      >
        {PROTOCOL_STEPS.map((step) => {
          const isDone =
            hardwareState === 'Complete' ||
            (scanPhaseIndex > step.index && scanPhaseIndex !== 0);
          const isCurrent = scanPhaseIndex === step.index;

          const borderColor = isCurrent
            ? step.index === 4
              ? 'var(--status-warning-border)'
              : 'var(--status-active-border)'
            : isDone
            ? 'var(--status-healthy-border)'
            : 'var(--border-subtle)';

          const textColor = isCurrent
            ? step.index === 4
              ? 'var(--status-warning)'
              : 'var(--status-active)'
            : isDone
            ? 'var(--status-healthy)'
            : 'var(--text-muted)';

          return (
            <div
              key={step.index}
              style={{
                padding: '8px 10px',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: isCurrent ? 'var(--bg-elevated)' : 'var(--bg-inset)',
                border: `1px solid ${borderColor}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '6px',
              }}
            >
              <div style={{ minWidth: 0 }}>
                <div
                  style={{
                    fontSize: '12px',
                    fontWeight: isCurrent ? 600 : 500,
                    color: isCurrent || isDone ? 'var(--text-primary)' : 'var(--text-secondary)',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {step.title}
                </div>
                <div className="tabular-nums" style={{ fontSize: '10.5px', color: textColor }}>
                  {step.duration}
                </div>
              </div>
              {isDone ? (
                <CheckCircle2 size={14} color="var(--status-healthy)" style={{ flexShrink: 0 }} />
              ) : isCurrent ? (
                <Bell size={13} color={textColor} style={{ flexShrink: 0 }} />
              ) : null}
            </div>
          );
        })}
      </div>

      {/* Linear Progress Track */}
      <div
        style={{
          height: 4,
          borderRadius: '999px',
          backgroundColor: 'var(--bg-inset)',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${progressPct}%`,
            backgroundColor:
              hardwareState === 'Complete'
                ? 'var(--status-healthy)'
                : hardwareState === 'Purging'
                ? 'var(--status-warning)'
                : 'var(--status-active)',
            transition: 'width 0.35s ease',
          }}
        />
      </div>
    </div>
  );
}
