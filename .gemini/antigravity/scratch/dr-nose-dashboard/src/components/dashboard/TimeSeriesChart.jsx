import React, { useMemo, useState } from 'react';
import { SENSOR_DEFINITIONS } from '../../data/mockScans';

const PHASE_BAND_COLORS = {
  Baseline: 'rgba(16, 185, 129, 0.06)',
  Exposure: 'rgba(56, 189, 248, 0.11)',
  Purge: 'rgba(245, 158, 11, 0.09)',
};

export function TimeSeriesChart({
  series,
  baselines,
  selectedSensorId,
  onSelectSensor,
}) {
  const [windowSec, setWindowSec] = useState(60); // 60 | 90 | 120
  const [scaleMode, setScaleMode] = useState('normalized'); // 'normalized' (% of baseline) | 'raw'
  const [visibleMap, setVisibleMap] = useState(() => {
    const map = {};
    SENSOR_DEFINITIONS.forEach((s) => {
      map[s.id] = true;
    });
    return map;
  });
  const [hoverIndex, setHoverIndex] = useState(null);

  const visibleSeries = useMemo(() => {
    return series.slice(-windowSec);
  }, [series, windowSec]);

  const toggleChannel = (id) => {
    setVisibleMap((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      // Ensure at least one channel stays visible
      if (Object.values(next).every((v) => !v)) return prev;
      return next;
    });
  };

  // Chart SVG dimensions
  const width = 760;
  const height = 275;
  const pad = { top: 24, right: 16, bottom: 28, left: 50 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  // Compute y-axis bounds across visible channels
  const { yMin, yMax } = useMemo(() => {
    let min = Infinity;
    let max = -Infinity;

    visibleSeries.forEach((pt) => {
      SENSOR_DEFINITIONS.forEach((s) => {
        if (!visibleMap[s.id]) return;
        const raw = pt.values[s.id] ?? baselines[s.id];
        const val =
          scaleMode === 'normalized'
            ? (raw / (baselines[s.id] || s.baselineValue)) * 100
            : raw;
        if (val < min) min = val;
        if (val > max) max = val;
      });
    });

    if (!Number.isFinite(min) || !Number.isFinite(max)) {
      return { yMin: 0, yMax: scaleMode === 'normalized' ? 200 : 15 };
    }

    const paddedMin = scaleMode === 'normalized' ? Math.min(80, Math.floor(min * 0.9)) : 0;
    const paddedMax = Math.max(
      scaleMode === 'normalized' ? 140 : 6,
      Math.ceil(max * 1.12)
    );
    return { yMin: paddedMin, yMax: paddedMax };
  }, [baselines, scaleMode, visibleMap, visibleSeries]);

  const ySpan = Math.max(1, yMax - yMin);

  const getX = (idx) => {
    if (visibleSeries.length <= 1) return pad.left;
    return pad.left + (idx / (visibleSeries.length - 1)) * plotW;
  };

  const getY = (val) => {
    const ratio = (val - yMin) / ySpan;
    return pad.top + plotH - ratio * plotH;
  };

  // Compute contiguous phase bands for shaded background regions
  const phaseBands = useMemo(() => {
    if (visibleSeries.length === 0) return [];
    const bands = [];
    let current = {
      phase: visibleSeries[0].phase || 'Baseline',
      startIdx: 0,
      endIdx: 0,
    };
    for (let i = 1; i < visibleSeries.length; i++) {
      const p = visibleSeries[i].phase || 'Baseline';
      if (p === current.phase) {
        current.endIdx = i;
      } else {
        bands.push(current);
        current = { phase: p, startIdx: i, endIdx: i };
      }
    }
    bands.push(current);
    return bands;
  }, [visibleSeries]);

  const activeHoverPoint =
    hoverIndex !== null && visibleSeries[hoverIndex]
      ? visibleSeries[hoverIndex]
      : null;

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(yMin + t * ySpan));

  return (
    <div
      className="clinical-panel"
      style={{
        padding: '16px 18px',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
      }}
    >
      {/* Chart Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '10px',
          flexWrap: 'wrap',
        }}
      >
        <div>
          <h3 style={{ margin: 0, fontSize: '14.5px', fontWeight: 600 }}>
            Multi-Channel VOC Time-Series
          </h3>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>
            Rolling {windowSec}s telemetry with Baseline → Exposure → Purge phase bands
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          {/* Scale Toggle */}
          <div
            style={{
              display: 'inline-flex',
              padding: '2px',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: 'var(--bg-inset)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            {[
              { id: 'normalized', label: '% Baseline' },
              { id: 'raw', label: 'Raw Units' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setScaleMode(opt.id)}
                style={{
                  border: 'none',
                  padding: '4px 9px',
                  borderRadius: '4px',
                  fontSize: '11.5px',
                  fontWeight: 500,
                  cursor: 'pointer',
                  backgroundColor: scaleMode === opt.id ? 'var(--bg-elevated)' : 'transparent',
                  color: scaleMode === opt.id ? 'var(--status-active)' : 'var(--text-muted)',
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Window Toggle */}
          <div
            style={{
              display: 'inline-flex',
              padding: '2px',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: 'var(--bg-inset)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            {[60, 90, 120].map((sec) => (
              <button
                key={sec}
                type="button"
                onClick={() => setWindowSec(sec)}
                className="tabular-nums"
                style={{
                  border: 'none',
                  padding: '4px 8px',
                  borderRadius: '4px',
                  fontSize: '11.5px',
                  fontWeight: 500,
                  cursor: 'pointer',
                  backgroundColor: windowSec === sec ? 'var(--bg-elevated)' : 'transparent',
                  color: windowSec === sec ? 'var(--text-primary)' : 'var(--text-muted)',
                }}
              >
                {sec}s
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Toggleable Sensor Channel Pills */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '7px', flexWrap: 'wrap' }}>
        {SENSOR_DEFINITIONS.map((s) => {
          const active = visibleMap[s.id];
          const isSelected = selectedSensorId === s.id;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => toggleChannel(s.id)}
              onDoubleClick={() => onSelectSensor?.(s.id)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '4px 10px',
                borderRadius: 'var(--radius-full)',
                fontSize: '11.5px',
                fontWeight: isSelected ? 600 : 500,
                cursor: 'pointer',
                backgroundColor: active ? 'var(--bg-elevated)' : 'transparent',
                border: `1px solid ${
                  isSelected ? s.color : active ? 'var(--border-subtle)' : 'var(--border-subtle)'
                }`,
                color: active ? 'var(--text-primary)' : 'var(--text-muted)',
                opacity: active ? 1 : 0.55,
              }}
            >
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  backgroundColor: s.color,
                }}
              />
              {s.name}
            </button>
          );
        })}

        <span style={{ marginLeft: 'auto', fontSize: '11px', color: 'var(--text-muted)' }}>
          Click pill to toggle line
        </span>
      </div>

      {/* SVG Plot Area */}
      <div style={{ position: 'relative', width: '100%' }}>
        <svg
          viewBox={`0 0 ${width} ${height}`}
          width="100%"
          height="auto"
          style={{ display: 'block', overflow: 'visible' }}
          onMouseLeave={() => setHoverIndex(null)}
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const relX = ((e.clientX - rect.left) / rect.width) * width;
            const norm = (relX - pad.left) / plotW;
            if (norm < 0 || norm > 1 || visibleSeries.length === 0) {
              setHoverIndex(null);
              return;
            }
            const idx = Math.round(norm * (visibleSeries.length - 1));
            setHoverIndex(Math.max(0, Math.min(visibleSeries.length - 1, idx)));
          }}
        >
          {/* Shaded vertical phase bands */}
          {phaseBands.map((band, idx) => {
            const x1 = getX(band.startIdx);
            const x2 = getX(band.endIdx);
            const bandW = Math.max(4, x2 - x1);
            return (
              <g key={`${band.phase}-${idx}`}>
                <rect
                  x={x1}
                  y={pad.top}
                  width={bandW}
                  height={plotH}
                  fill={PHASE_BAND_COLORS[band.phase] || 'transparent'}
                />
                {bandW > 38 && (
                  <text
                    x={x1 + 6}
                    y={pad.top + 13}
                    fill="#94A3B8"
                    fontSize="9.5"
                    fontFamily="IBM Plex Mono, monospace"
                    opacity="0.85"
                  >
                    {band.phase.toUpperCase()}
                  </text>
                )}
              </g>
            );
          })}

          {/* Horizontal Y gridlines */}
          {yTicks.map((tick) => {
            const y = getY(tick);
            return (
              <g key={tick}>
                <line
                  x1={pad.left}
                  y1={y}
                  x2={pad.left + plotW}
                  y2={y}
                  stroke="#1E293B"
                  strokeDasharray="3 3"
                  strokeWidth="1"
                />
                <text
                  x={pad.left - 8}
                  y={y + 3}
                  textAnchor="end"
                  fill="#64748B"
                  fontSize="10"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {scaleMode === 'normalized' ? `${tick}%` : tick}
                </text>
              </g>
            );
          })}

          {/* 100% Baseline reference line when in normalized mode */}
          {scaleMode === 'normalized' && yMin <= 100 && yMax >= 100 && (
            <line
              x1={pad.left}
              y1={getY(100)}
              x2={pad.left + plotW}
              y2={getY(100)}
              stroke="#10B981"
              strokeOpacity="0.45"
              strokeDasharray="5 4"
              strokeWidth="1.2"
            />
          )}

          {/* Sensor lines */}
          {SENSOR_DEFINITIONS.map((s) => {
            if (!visibleMap[s.id]) return null;
            const isEmphasized = selectedSensorId === s.id;
            const pathPoints = visibleSeries
              .map((pt, i) => {
                const raw = pt.values[s.id] ?? baselines[s.id];
                const val =
                  scaleMode === 'normalized'
                    ? (raw / (baselines[s.id] || s.baselineValue)) * 100
                    : raw;
                return `${getX(i).toFixed(1)},${getY(val).toFixed(1)}`;
              })
              .join(' ');

            return (
              <polyline
                key={s.id}
                fill="none"
                stroke={s.color}
                strokeWidth={isEmphasized ? 2.8 : 1.8}
                strokeOpacity={selectedSensorId && !isEmphasized ? 0.55 : 0.95}
                strokeLinejoin="round"
                strokeLinecap="round"
                points={pathPoints}
              />
            );
          })}

          {/* X-axis timestamps */}
          {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
            if (visibleSeries.length === 0) return null;
            const idx = Math.round(frac * (visibleSeries.length - 1));
            const pt = visibleSeries[idx];
            if (!pt) return null;
            return (
              <text
                key={frac}
                x={getX(idx)}
                y={height - 6}
                textAnchor={frac === 0 ? 'start' : frac === 1 ? 'end' : 'middle'}
                fill="#64748B"
                fontSize="10"
                fontFamily="IBM Plex Mono, monospace"
              >
                {pt.label}
              </text>
            );
          })}

          {/* Hover crosshair */}
          {activeHoverPoint && hoverIndex !== null && (
            <g>
              <line
                x1={getX(hoverIndex)}
                y1={pad.top}
                x2={getX(hoverIndex)}
                y2={pad.top + plotH}
                stroke="#38BDF8"
                strokeWidth="1"
                strokeDasharray="3 3"
              />
              {SENSOR_DEFINITIONS.map((s) => {
                if (!visibleMap[s.id]) return null;
                const raw = activeHoverPoint.values[s.id] ?? baselines[s.id];
                const val =
                  scaleMode === 'normalized'
                    ? (raw / (baselines[s.id] || s.baselineValue)) * 100
                    : raw;
                return (
                  <circle
                    key={s.id}
                    cx={getX(hoverIndex)}
                    cy={getY(val)}
                    r="3.5"
                    fill={s.color}
                    stroke="#060913"
                    strokeWidth="1.2"
                  />
                );
              })}
            </g>
          )}
        </svg>

        {/* Hover Telemetry Readout */}
        {activeHoverPoint && (
          <div
            className="clinical-panel-elevated"
            style={{
              position: 'absolute',
              top: 6,
              right: 8,
              padding: '8px 11px',
              fontSize: '11px',
              pointerEvents: 'none',
              minWidth: '175px',
            }}
          >
            <div
              className="tabular-nums"
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                color: 'var(--text-secondary)',
                marginBottom: '5px',
                borderBottom: '1px solid var(--border-subtle)',
                paddingBottom: '4px',
              }}
            >
              <span>{activeHoverPoint.label}</span>
              <span style={{ color: 'var(--status-active)' }}>{activeHoverPoint.phase}</span>
            </div>
            {SENSOR_DEFINITIONS.map((s) => {
              if (!visibleMap[s.id]) return null;
              const raw = activeHoverPoint.values[s.id];
              return (
                <div
                  key={s.id}
                  className="tabular-nums"
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: '12px',
                    lineHeight: 1.5,
                  }}
                >
                  <span style={{ color: s.color }}>{s.name}</span>
                  <span style={{ color: 'var(--text-primary)' }}>
                    {raw} {s.unit}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
