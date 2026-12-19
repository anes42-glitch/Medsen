import React from 'react';

const TONE_MAP = {
  healthy: {
    color: 'var(--status-healthy)',
    bg: 'var(--status-healthy-bg)',
    border: 'var(--status-healthy-border)',
  },
  active: {
    color: 'var(--status-active)',
    bg: 'var(--status-active-bg)',
    border: 'var(--status-active-border)',
  },
  warning: {
    color: 'var(--status-warning)',
    bg: 'var(--status-warning-bg)',
    border: 'var(--status-warning-border)',
  },
  alert: {
    color: 'var(--status-alert)',
    bg: 'var(--status-alert-bg)',
    border: 'var(--status-alert-border)',
  },
  neutral: {
    color: 'var(--text-secondary)',
    bg: 'rgba(148, 163, 184, 0.08)',
    border: 'var(--border-subtle)',
  },
};

export function StatusBadge({
  tone = 'neutral',
  pulse = false,
  icon = null,
  className = '',
  children,
  style = {},
}) {
  const palette = TONE_MAP[tone] || TONE_MAP.neutral;
  return (
    <span
      className={className}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '7px',
        padding: '4px 10px',
        borderRadius: 'var(--radius-full)',
        fontSize: '12px',
        fontWeight: 500,
        lineHeight: 1.2,
        color: palette.color,
        backgroundColor: palette.bg,
        border: `1px solid ${palette.border}`,
        whiteSpace: 'nowrap',
        ...style,
      }}
    >
      {pulse ? (
        <span className="live-dot" style={{ backgroundColor: palette.color }} />
      ) : (
        icon || (
          <span
            style={{
              width: 7,
              height: 7,
              borderRadius: '50%',
              backgroundColor: palette.color,
              flexShrink: 0,
            }}
          />
        )
      )}
      {children}
    </span>
  );
}

export function getHardwareStateTone(state) {
  switch (state) {
    case 'Warming Up':
      return 'warning';
    case 'Sampling':
      return 'active';
    case 'Purging':
      return 'warning';
    case 'Ready':
    case 'Complete':
      return 'healthy';
    default:
      return 'neutral';
  }
}
