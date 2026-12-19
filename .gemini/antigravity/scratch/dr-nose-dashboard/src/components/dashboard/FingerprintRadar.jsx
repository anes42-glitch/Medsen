import React from 'react';
import { SENSOR_DEFINITIONS } from '../../data/mockScans';

export function FingerprintRadar({
  vector,
  baselines,
  compareVector = null,
  primaryLabel = 'Current Sample',
  compareLabel = 'Comparison Scan',
  severity = 'active',
  title = 'Olfactory Fingerprint Polygon',
  subtitle = 'Current vector vs. healthy reference baseline',
}) {
  const size = 320;
  const cx = size / 2;
  const cy = size / 2;
  const radius = 104;
  const maxRatio = 4.0; // Outer ring = 4.0x baseline

  const angleForIndex = (idx, total) => -Math.PI / 2 + (idx * 2 * Math.PI) / total;

  const toPoint = (idx, total, ratioVal) => {
    const clamped = Math.max(0.2, Math.min(maxRatio, ratioVal));
    const r = (clamped / maxRatio) * radius;
    const angle = angleForIndex(idx, total);
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
    };
  };

  const buildPolygonPoints = (vec) =>
    SENSOR_DEFINITIONS.map((s, idx) => {
      const base = baselines[s.id] || s.baselineValue || 1;
      const val = vec?.[s.id] ?? base;
      const ratio = val / base;
      const pt = toPoint(idx, SENSOR_DEFINITIONS.length, ratio);
      return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
    }).join(' ');

  const baselinePolygon = SENSOR_DEFINITIONS.map((_, idx) => {
    const pt = toPoint(idx, SENSOR_DEFINITIONS.length, 1.0);
    return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
  }).join(' ');

  const primaryPolygon = buildPolygonPoints(vector);
  const comparePolygon = compareVector ? buildPolygonPoints(compareVector) : null;

  const primaryColor =
    severity === 'alert'
      ? '#EF4444'
      : severity === 'warning'
      ? '#F59E0B'
      : '#38BDF8';

  const rings = [1.0, 2.0, 3.0, 4.0];

  return (
    <div
      className="clinical-panel"
      style={{
        padding: '16px 18px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        gap: '10px',
      }}
    >
      <div>
        <h3 style={{ margin: 0, fontSize: '14.5px', fontWeight: 600 }}>{title}</h3>
        <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>
          {subtitle}
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <svg viewBox={`0 0 ${size} ${size}`} width="100%" style={{ maxWidth: '300px', height: 'auto' }}>
          {/* Concentric Ratio Rings */}
          {rings.map((ring) => {
            const poly = SENSOR_DEFINITIONS.map((_, idx) => {
              const pt = toPoint(idx, SENSOR_DEFINITIONS.length, ring);
              return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
            }).join(' ');
            return (
              <g key={ring}>
                <polygon
                  points={poly}
                  fill="none"
                  stroke="#1E293B"
                  strokeWidth={ring === 1.0 ? '1.3' : '1'}
                />
                <text
                  x={cx + 4}
                  y={cy - (ring / maxRatio) * radius + 10}
                  fill="#64748B"
                  fontSize="9"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {ring.toFixed(0)}x
                </text>
              </g>
            );
          })}

          {/* Axis Spokes & Labels */}
          {SENSOR_DEFINITIONS.map((s, idx) => {
            const outer = toPoint(idx, SENSOR_DEFINITIONS.length, maxRatio);
            const labelPos = toPoint(idx, SENSOR_DEFINITIONS.length, maxRatio + 0.72);
            const base = baselines[s.id] || s.baselineValue || 1;
            const currentVal = vector?.[s.id] ?? base;
            const ratio = currentVal / base;

            return (
              <g key={s.id}>
                <line
                  x1={cx}
                  y1={cy}
                  x2={outer.x}
                  y2={outer.y}
                  stroke="#1E293B"
                  strokeWidth="1"
                />
                <text
                  x={labelPos.x}
                  y={labelPos.y}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fill="#F1F5F9"
                  fontSize="10.5"
                  fontWeight="600"
                >
                  {s.name}
                </text>
                <text
                  x={labelPos.x}
                  y={labelPos.y + 13}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fill="#64748B"
                  fontSize="9.5"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {ratio.toFixed(2)}x
                </text>
              </g>
            );
          })}

          {/* Healthy Reference Baseline Polygon */}
          <polygon
            points={baselinePolygon}
            fill="rgba(16, 185, 129, 0.10)"
            stroke="#10B981"
            strokeWidth="1.6"
            strokeDasharray="4 3"
          />

          {/* Optional Comparison Scan Polygon */}
          {comparePolygon && (
            <polygon
              points={comparePolygon}
              fill="rgba(245, 158, 11, 0.14)"
              stroke="#F59E0B"
              strokeWidth="2"
            />
          )}

          {/* Primary Sample Polygon */}
          <polygon
            points={primaryPolygon}
            fill={
              severity === 'alert'
                ? 'rgba(239, 68, 68, 0.18)'
                : severity === 'warning'
                ? 'rgba(245, 158, 11, 0.18)'
                : 'rgba(56, 189, 248, 0.20)'
            }
            stroke={primaryColor}
            strokeWidth="2.2"
          />

          {/* Vertex Dots on Primary Polygon */}
          {SENSOR_DEFINITIONS.map((s, idx) => {
            const base = baselines[s.id] || s.baselineValue || 1;
            const val = vector?.[s.id] ?? base;
            const pt = toPoint(idx, SENSOR_DEFINITIONS.length, val / base);
            return (
              <circle
                key={s.id}
                cx={pt.x}
                cy={pt.y}
                r="3.5"
                fill={primaryColor}
                stroke="#060913"
                strokeWidth="1.2"
              />
            );
          })}
        </svg>
      </div>

      {/* Legend */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '14px',
          flexWrap: 'wrap',
          paddingTop: '8px',
          borderTop: '1px solid var(--border-subtle)',
          fontSize: '11.5px',
          color: 'var(--text-secondary)',
        }}
      >
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
          <span
            style={{
              width: 10,
              height: 10,
              borderRadius: '2px',
              backgroundColor: primaryColor,
            }}
          />
          {primaryLabel}
        </span>

        {compareVector && (
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <span
              style={{
                width: 10,
                height: 10,
                borderRadius: '2px',
                backgroundColor: '#F59E0B',
              }}
            />
            {compareLabel}
          </span>
        )}

        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
          <span
            style={{
              width: 12,
              height: 0,
              borderTop: '2px dashed #10B981',
            }}
          />
          Healthy Baseline (1.0x)
        </span>
      </div>
    </div>
  );
}
