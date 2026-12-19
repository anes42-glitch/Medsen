import React from 'react';

const VARIANTS = {
  primary: {
    backgroundColor: 'rgba(56, 189, 248, 0.16)',
    color: '#38BDF8',
    border: '1px solid rgba(56, 189, 248, 0.45)',
  },
  solid: {
    backgroundColor: '#38BDF8',
    color: '#060913',
    border: '1px solid #38BDF8',
  },
  secondary: {
    backgroundColor: 'var(--bg-elevated)',
    color: 'var(--text-primary)',
    border: '1px solid var(--border-subtle)',
  },
  ghost: {
    backgroundColor: 'transparent',
    color: 'var(--text-secondary)',
    border: '1px solid var(--border-subtle)',
  },
  warning: {
    backgroundColor: 'var(--status-warning-bg)',
    color: 'var(--status-warning)',
    border: '1px solid var(--status-warning-border)',
  },
  healthy: {
    backgroundColor: 'var(--status-healthy-bg)',
    color: 'var(--status-healthy)',
    border: '1px solid var(--status-healthy-border)',
  },
};

export function Button({
  variant = 'secondary',
  size = 'md',
  icon = null,
  children,
  disabled = false,
  style = {},
  ...props
}) {
  const palette = VARIANTS[variant] || VARIANTS.secondary;
  const padding = size === 'sm' ? '6px 11px' : size === 'lg' ? '11px 20px' : '8px 14px';
  const fontSize = size === 'sm' ? '12px' : size === 'lg' ? '14px' : '13px';

  return (
    <button
      disabled={disabled}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '7px',
        padding,
        fontSize,
        fontWeight: 600,
        borderRadius: 'var(--radius-sm)',
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.5 : 1,
        transition: 'all 0.15s ease',
        whiteSpace: 'nowrap',
        ...palette,
        ...style,
      }}
      {...props}
    >
      {icon}
      {children}
    </button>
  );
}
