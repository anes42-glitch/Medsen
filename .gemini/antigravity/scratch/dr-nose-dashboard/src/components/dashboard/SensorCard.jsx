import React from 'react';

export function SensorCard({
  sensor,
  value,
  baseline,
  historyValues = [],
  hardwareState,
  selected = false,
  onSelect,
}) {
  const safeVal = Number.isFinite(value) ? value : baseline;
  const safeBase = baseline > 0 ? baseline : 1;
  const deltaPct = ((safeVal - safeBase) / safeBase) * 100;
  const deltaSign = deltaPct >= 0 ? '+' : '';

  // Determine strict semantic status
  let statusColor = 'var(--status-healthy)';
  let statusLabel = 'Normal';

  if (hardwareState === 'Warming Up') {
    statusColor = 'var(--status-warning)';
    statusLabel = 'Warming Up';
  } else if (safeVal >= sensor.alertThreshold) {
    statusColor = 'var(--status-alert)';
    statusLabel = 'Elevated';
  } else if (safeVal >= sensor.warnThreshold) {
    statusColor = 'var(--status-warning)';
    statusLabel = 'Borderline';
  }

  // Build SVG mini sparkline from last 28 readings
  const sparkData = historyValues.slice(-28);
  const minV = Math.min(...sparkData, safeBase * 0.9);
  const maxV = Math.max(...sparkData, safeBase * 1.15);
  const span = Math.max(0.1, maxV - minV);
  const width = 120;
  const height = 32;

  const points = sparkData
    .map((v, idx) => {
      const x = sparkData.length <= 1 ? 0 : (idx / (sparkData.length - 1)) * width;
      const y = height - 3 - ((v - minV) / span) * (height - 6);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <button
      type="button"
      onClick={() => onSelect?.(sensor.id)}
      className={selected ? 'clinical-panel-elevated' : 'clinical-panel'}
      style={{
        textAlign: 'left',
        padding: '14px 16px',
        cursor: 'pointer',
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        width: '100%',
        transition: 'border-color 0.15s ease, background-color 0.15s ease',
      }}
    >
      {/* Header row: Sensor name + colored status dot */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: '2px',
              backgroundColor: sensor.color,
              flexShrink: 0,
            }}
          />
          <span style={{ fontSize: '13.5px', fontWeight: 700, color: 'var(--text-primary)' }}>
            {sensor.name}
          </span>
        </div>

        <span
          title={statusLabel}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            fontSize: '11px',
            fontWeight: 500,
            color: statusColor,
          }}
        >
          <span
            style={{
              width: 7,
              height: 7,
              borderRadius: '50%',
              backgroundColor: statusColor,
            }}
          />
          {statusLabel}
        </span>
      </div>

      {/* Target chemical family */}
      <div
        style={{
          fontSize: '11.5px',
          color: 'var(--text-secondary)',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}
        title={sensor.family}
      >
        {sensor.family}
      </div>

      {/* Value & Delta row */}
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: '5px' }}>
          <span
            className="tabular-nums"
            style={{
              fontSize: '22px',
              fontWeight: 600,
              letterSpacing: '-0.02em',
              color: 'var(--text-primary)',
            }}
          >
            {sensor.id === 'bme680' ? safeVal.toFixed(1) : safeVal.toFixed(2)}
          </span>
          <span className="mono" style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
            {sensor.unit}
          </span>
        </div>

        <span
          className="tabular-nums"
          style={{
            fontSize: '12px',
            fontWeight: 600,
            color:
              Math.abs(deltaPct) >= 120
                ? 'var(--status-alert)'
                : Math.abs(deltaPct) >= 45
                ? 'var(--status-warning)'
                : 'var(--status-healthy)',
          }}
        >
          {deltaSign}
          {deltaPct.toFixed(1)}%
        </span>
      </div>

      {/* Mini Sparkline */}
      <div
        style={{
          paddingTop: '4px',
          borderTop: '1px solid var(--border-subtle)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
        }}
      >
        <svg viewBox={`0 0 ${width} ${height}`} width="100%" height={height} style={{ display: 'block' }}>
          {points && (
            <polyline
              fill="none"
              stroke={sensor.color}
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={points}
            />
          )}
        </svg>
      </div>
    </button>
  );
}
