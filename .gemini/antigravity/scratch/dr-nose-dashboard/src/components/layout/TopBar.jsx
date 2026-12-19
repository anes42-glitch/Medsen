import React, { useState } from 'react';
import {
  Download,
  Ear,
  Eye,
  Menu,
  Play,
  Radio,
  RotateCcw,
  Wind,
} from 'lucide-react';
import { Button } from '../ui/Button';
import { getHardwareStateTone, StatusBadge } from '../ui/Badge';
import { Modal } from '../ui/Modal';

const SUITE_MODULES = [
  {
    id: 'nose',
    name: 'Dr. Nose',
    status: 'Active Prototype',
    tone: 'healthy',
    icon: Wind,
    description:
      'Cross-reactive 5-channel VOC olfactory array (MQ-135, MQ-3, MQ-138, MQ-2, BME680) running on ESP32 telemetry.',
  },
  {
    id: 'ear',
    name: 'Dr. Ear',
    status: 'Planned',
    tone: 'neutral',
    icon: Ear,
    description:
      'Digital acoustic auscultation module for cardiopulmonary sound capture, spectral murmur screening, and respiratory cadence analysis.',
  },
  {
    id: 'eye',
    name: 'Dr. Eye',
    status: 'Planned',
    tone: 'neutral',
    icon: Eye,
    description:
      'Non-contact optical PPG & micro-perfusion pulse detection module using dual-wavelength illumination.',
  },
];

export function TopBar({
  onOpenMobileMenu,
  esp32Connected,
  packetAgeSec,
  simulationMode,
  onToggleSimulation,
  hardwareState,
  onStartScan,
  onPurgeChamber,
  onExportCsv,
}) {
  const [selectedModule, setSelectedModule] = useState(null);

  const connectionTone = esp32Connected
    ? 'healthy'
    : simulationMode
    ? 'active'
    : 'warning';

  const connectionLabel = esp32Connected
    ? `ESP32 Connected · ${packetAgeSec}s ago`
    : simulationMode
    ? `Simulation Mode · ${packetAgeSec}s ago`
    : 'ESP32 Offline / Polling /api/latest';

  const hwTone = getHardwareStateTone(hardwareState);

  return (
    <>
      <header
        className="no-print"
        style={{
          minHeight: 'var(--topbar-height)',
          backgroundColor: 'rgba(15, 23, 42, 0.92)',
          backdropFilter: 'blur(8px)',
          borderBottom: '1px solid var(--border-subtle)',
          padding: '8px 20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          flexWrap: 'wrap',
          position: 'sticky',
          top: 0,
          zIndex: 30,
        }}
      >
        {/* Left: Mobile menu + Connection Pill + Hardware RGB LED State */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation"
            className="topbar-mobile-trigger"
            style={{
              background: 'var(--bg-elevated)',
              border: '1px solid var(--border-subtle)',
              color: 'var(--text-primary)',
              borderRadius: 'var(--radius-sm)',
              width: 34,
              height: 34,
              display: 'none',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            <Menu size={17} />
          </button>

          {/* Device Connection Pill */}
          <StatusBadge
            tone={connectionTone}
            pulse={esp32Connected || simulationMode}
            className="tabular-nums"
          >
            <span className="tabular-nums">{connectionLabel}</span>
          </StatusBadge>

          {/* Hardware RGB LED State Badge */}
          <StatusBadge tone={hwTone} pulse={hardwareState === 'Sampling'}>
            <span>Pod LED: {hardwareState}</span>
          </StatusBadge>

          {/* Demo / Simulation Mode Toggle */}
          <button
            type="button"
            onClick={onToggleSimulation}
            title="Toggle synthetic VOC stream when ESP32 is unplugged"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '4px 10px',
              borderRadius: 'var(--radius-full)',
              border: '1px solid var(--border-subtle)',
              backgroundColor: simulationMode ? 'var(--bg-elevated)' : 'transparent',
              color: 'var(--text-secondary)',
              fontSize: '12px',
              fontWeight: 500,
              cursor: 'pointer',
            }}
          >
            <Radio
              size={13}
              color={simulationMode ? 'var(--status-active)' : 'var(--text-muted)'}
            />
            <span>Demo Sim</span>
            <span
              style={{
                width: 28,
                height: 16,
                borderRadius: '999px',
                backgroundColor: simulationMode ? 'var(--status-active)' : '#1E293B',
                position: 'relative',
                display: 'inline-block',
                transition: 'background-color 0.15s ease',
              }}
            >
              <span
                style={{
                  position: 'absolute',
                  top: 2,
                  left: simulationMode ? 14 : 2,
                  width: 12,
                  height: 12,
                  borderRadius: '50%',
                  backgroundColor: '#F8FAFC',
                  transition: 'left 0.15s ease',
                }}
              />
            </span>
          </button>
        </div>

        {/* Right: Quick Controls + Suite Switcher */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          {/* Quick Controls */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
            <Button
              variant="primary"
              size="sm"
              icon={<Play size={13} />}
              onClick={onStartScan}
              disabled={hardwareState === 'Sampling'}
            >
              {hardwareState === 'Sampling' ? 'Scanning…' : 'Start Scan'}
            </Button>
            <Button
              variant="warning"
              size="sm"
              icon={<RotateCcw size={13} />}
              onClick={onPurgeChamber}
            >
              Purge Chamber
            </Button>
            <Button
              variant="secondary"
              size="sm"
              icon={<Download size={13} />}
              onClick={onExportCsv}
            >
              Export CSV
            </Button>
          </div>

          {/* Suite Switcher Pills */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              padding: '3px',
              backgroundColor: 'var(--bg-inset)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-full)',
            }}
          >
            {SUITE_MODULES.map((mod) => {
              const Icon = mod.icon;
              const isActive = mod.id === 'nose';
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => {
                    if (!isActive) setSelectedModule(mod);
                  }}
                  title={`${mod.name} — ${mod.status}`}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '5px',
                    padding: '4px 9px',
                    borderRadius: 'var(--radius-full)',
                    border: 'none',
                    fontSize: '11.5px',
                    fontWeight: isActive ? 600 : 500,
                    cursor: isActive ? 'default' : 'pointer',
                    backgroundColor: isActive ? 'var(--bg-elevated)' : 'transparent',
                    color: isActive ? 'var(--status-active)' : 'var(--text-muted)',
                  }}
                >
                  <Icon size={12} />
                  <span>{mod.name}</span>
                  {!isActive && (
                    <span
                      style={{
                        fontSize: '9.5px',
                        padding: '1px 5px',
                        borderRadius: '999px',
                        backgroundColor: 'rgba(148, 163, 184, 0.1)',
                        color: 'var(--text-muted)',
                      }}
                    >
                      Soon
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <Modal
        open={Boolean(selectedModule)}
        onClose={() => setSelectedModule(null)}
        title={selectedModule ? `${selectedModule.name} — Roadmap Module` : ''}
        subtitle="Drs. Senses Multi-Modal Screening Suite"
      >
        {selectedModule && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <StatusBadge tone="neutral">Status: {selectedModule.status}</StatusBadge>
            <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              {selectedModule.description}
            </p>
            <div
              style={{
                padding: '10px 12px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--bg-inset)',
                border: '1px solid var(--border-subtle)',
                fontSize: '12px',
                color: 'var(--text-muted)',
              }}
            >
              Currently active hardware stream is bound to <strong style={{ color: 'var(--text-primary)' }}>Dr. Nose</strong>. Additional sensory pods share the unified ESP32 telemetry envelope.
            </div>
          </div>
        )}
      </Modal>

      <style>{`
        @media (max-width: 900px) {
          .topbar-mobile-trigger {
            display: inline-flex !important;
          }
        }
      `}</style>
    </>
  );
}
