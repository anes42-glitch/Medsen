import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  Activity,
  ChevronLeft,
  ChevronRight,
  Compass,
  History,
  Sliders,
  Wind,
  ShieldAlert,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/', label: 'Overview', icon: Compass, end: true },
  { to: '/dashboard', label: 'Live Scan', icon: Activity },
  { to: '/history', label: 'History', icon: History },
  { to: '/calibration', label: 'Calibration', icon: Sliders },
];

export function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  hardwareState,
  esp32Connected,
  simulationMode,
}) {
  return (
    <>
      {mobileOpen && (
        <div
          onClick={onCloseMobile}
          className="no-print"
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(6, 9, 19, 0.7)',
            zIndex: 40,
          }}
        />
      )}

      <aside
        className={`no-print dr-sidebar ${mobileOpen ? 'is-mobile-open' : ''}`}
        style={{
          width: collapsed ? 'var(--sidebar-collapsed)' : 'var(--sidebar-width)',
          flexShrink: 0,
          backgroundColor: 'var(--bg-surface)',
          borderRight: '1px solid var(--border-subtle)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          transition: 'width 0.2s ease, transform 0.2s ease',
          position: 'sticky',
          top: 0,
          height: '100vh',
          zIndex: 50,
        }}
      >
        <div>
          {/* Brand Header */}
          <div
            style={{
              height: 'var(--topbar-height)',
              padding: collapsed ? '0 14px' : '0 16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: collapsed ? 'center' : 'space-between',
              borderBottom: '1px solid var(--border-subtle)',
            }}
          >
            <NavLink
              to="/"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: '9px',
                  backgroundColor: 'rgba(56, 189, 248, 0.14)',
                  border: '1px solid rgba(56, 189, 248, 0.4)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--status-active)',
                  flexShrink: 0,
                }}
              >
                <Wind size={18} />
              </div>
              {!collapsed && (
                <div style={{ minWidth: 0 }}>
                  <div
                    style={{
                      fontSize: '14px',
                      fontWeight: 700,
                      letterSpacing: '-0.01em',
                      color: 'var(--text-primary)',
                    }}
                  >
                    Dr. Nose
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                    Drs. Senses Suite
                  </div>
                </div>
              )}
            </NavLink>

            {!collapsed && (
              <button
                type="button"
                onClick={onToggleCollapse}
                title="Collapse sidebar"
                className="desktop-only-btn"
                style={{
                  background: 'transparent',
                  border: '1px solid var(--border-subtle)',
                  color: 'var(--text-secondary)',
                  borderRadius: 'var(--radius-sm)',
                  width: 26,
                  height: 26,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                <ChevronLeft size={14} />
              </button>
            )}

            {mobileOpen && (
              <button
                type="button"
                onClick={onCloseMobile}
                className="mobile-only-btn"
                aria-label="Close navigation"
                style={{
                  background: 'transparent',
                  border: '1px solid var(--border-subtle)',
                  color: 'var(--text-secondary)',
                  borderRadius: 'var(--radius-sm)',
                  width: 28,
                  height: 28,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                <X size={15} />
              </button>
            )}
          </div>

          {collapsed && (
            <div style={{ display: 'flex', justifyContent: 'center', paddingTop: '10px' }}>
              <button
                type="button"
                onClick={onToggleCollapse}
                title="Expand sidebar"
                style={{
                  background: 'transparent',
                  border: '1px solid var(--border-subtle)',
                  color: 'var(--text-secondary)',
                  borderRadius: 'var(--radius-sm)',
                  width: 28,
                  height: 28,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                <ChevronRight size={14} />
              </button>
            </div>
          )}

          {/* Navigation Links */}
          <nav style={{ padding: '14px 10px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
            {!collapsed && (
              <div
                style={{
                  fontSize: '10px',
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                  color: 'var(--text-muted)',
                  padding: '4px 10px 6px',
                }}
              >
                Diagnostic Workspace
              </div>
            )}

            {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={onCloseMobile}
                title={collapsed ? label : undefined}
                style={({ isActive }) => ({
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: collapsed ? 'center' : 'flex-start',
                  gap: '11px',
                  padding: collapsed ? '10px' : '9px 12px',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '13px',
                  fontWeight: isActive ? 600 : 500,
                  color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                  backgroundColor: isActive ? 'var(--bg-elevated)' : 'transparent',
                  border: isActive
                    ? '1px solid var(--border-active)'
                    : '1px solid transparent',
                  transition: 'all 0.15s ease',
                })}
              >
                <Icon size={17} style={{ flexShrink: 0 }} />
                {!collapsed && <span>{label}</span>}
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Bottom Pod Telemetry & Clinical Disclaimer */}
        <div style={{ padding: collapsed ? '12px 8px' : '14px', borderTop: '1px solid var(--border-subtle)' }}>
          {!collapsed ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div
                style={{
                  backgroundColor: 'var(--bg-inset)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-md)',
                  padding: '10px 12px',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    fontSize: '11px',
                    color: 'var(--text-secondary)',
                    marginBottom: '4px',
                  }}
                >
                  <span>Pod Telemetry</span>
                  <span
                    className="tabular-nums"
                    style={{
                      color: esp32Connected
                        ? 'var(--status-healthy)'
                        : simulationMode
                        ? 'var(--status-active)'
                        : 'var(--status-warning)',
                      fontWeight: 600,
                    }}
                  >
                    {esp32Connected ? 'LIVE' : simulationMode ? 'SIM' : 'OFFLINE'}
                  </span>
                </div>
                <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)' }}>
                  State: {hardwareState}
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
                  5-Ch MOX + BME680 Array
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '7px',
                  fontSize: '11px',
                  lineHeight: 1.4,
                  color: 'var(--text-muted)',
                }}
              >
                <ShieldAlert size={14} style={{ flexShrink: 0, marginTop: '2px' }} />
                <span>
                  Research prototype (v0.9). Not a certified medical diagnostic device.
                </span>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', justifyContent: 'center' }} title={`State: ${hardwareState}`}>
              <ShieldAlert size={16} color="var(--text-muted)" />
            </div>
          )}
        </div>
      </aside>

      <style>{`
        .mobile-only-btn { display: none !important; }
        @media (max-width: 900px) {
          .desktop-only-btn { display: none !important; }
          .mobile-only-btn { display: inline-flex !important; }
          .dr-sidebar {
            position: fixed !important;
            left: 0;
            top: 0;
            transform: translateX(-100%);
            width: var(--sidebar-width) !important;
          }
          .dr-sidebar.is-mobile-open {
            transform: translateX(0);
          }
        }
      `}</style>
    </>
  );
}
