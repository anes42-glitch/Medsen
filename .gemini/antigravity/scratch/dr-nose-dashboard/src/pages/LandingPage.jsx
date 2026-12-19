import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Cpu,
  Ear,
  Eye,
  FlaskConical,
  ShieldAlert,
  Wind,
} from 'lucide-react';
import { Button } from '../ui/Button';
import { StatusBadge } from '../ui/Badge';
import { PodIllustration } from '../landing/PodIllustration';

const SUITE_CARDS = [
  {
    name: 'Dr. Nose',
    badge: 'Active Prototype',
    tone: 'healthy',
    icon: Wind,
    summary:
      '5-channel cross-reactive MOX + BME680 olfactory array capturing volatile organic compound (VOC) fingerprints from breath or headspace vials.',
  },
  {
    name: 'Dr. Ear',
    badge: 'Planned — Acoustic Auscultation',
    tone: 'neutral',
    icon: Ear,
    summary:
      'High-sensitivity digital stethoscope array designed for automated cardiopulmonary sound segmentation and respiratory acoustic screening.',
  },
  {
    name: 'Dr. Eye',
    badge: 'Planned — Optical Pulse Detection',
    tone: 'neutral',
    icon: Eye,
    summary:
      'Non-invasive optical photoplethysmography (PPG) sensor module targeting pulse wave velocity and peripheral oxygenation dynamics.',
  },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Sample Intake',
    subtitle: 'Breath or Headspace Vial',
    icon: FlaskConical,
    detail:
      'Guided 4-phase protocol captures clean-air baseline before routing exhaled breath, sweat, saliva, or urine headspace into the heated PTFE chamber.',
  },
  {
    step: '02',
    title: 'Cross-Reactive Array Sensing',
    subtitle: 'MQ-135 · MQ-3 · MQ-138 · MQ-2 · BME680',
    icon: Activity,
    detail:
      'ESP32-S3 streams 1Hz resistance and ppm telemetry with live ambient temperature and humidity drift compensation.',
  },
  {
    step: '03',
    title: 'Analytical AI Classification',
    subtitle: 'Pattern Matching & Fingerprint Radar',
    icon: Cpu,
    detail:
      'Multi-dimensional response vectors are normalized against R₀ baselines to highlight ketone, amine, or volatile alcohol deviations with per-sensor explainability.',
  },
];

export function LandingPage() {
  const navigate = useNavigate();

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: 'var(--bg-canvas)',
        color: 'var(--text-primary)',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Top Header */}
      <header
        style={{
          borderBottom: '1px solid var(--border-subtle)',
          backgroundColor: 'rgba(15, 23, 42, 0.72)',
          backdropFilter: 'blur(8px)',
        }}
      >
        <div
          style={{
            maxWidth: '1240px',
            margin: '0 auto',
            padding: '14px 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: '9px',
                backgroundColor: 'var(--status-active-bg)',
                border: '1px solid var(--status-active-border)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--status-active)',
              }}
            >
              <Wind size={18} />
            </div>
            <div>
              <span style={{ fontWeight: 700, fontSize: '15px', letterSpacing: '-0.01em' }}>
                Dr. Nose
              </span>
              <span style={{ color: 'var(--text-muted)', fontSize: '13px', marginLeft: '8px' }}>
                / Drs. Senses Suite
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <StatusBadge tone="healthy" pulse>
              v0.9 Prototype Ready
            </StatusBadge>
            <Button
              variant="primary"
              size="md"
              icon={<ArrowRight size={15} />}
              onClick={() => navigate('/dashboard')}
            >
              Launch Diagnostic Dashboard
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main
        style={{
          flex: 1,
          maxWidth: '1240px',
          width: '100%',
          margin: '0 auto',
          padding: '44px 24px 48px',
          display: 'flex',
          flexDirection: 'column',
          gap: '48px',
        }}
      >
        {/* Hero Section */}
        <section
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: '32px',
            alignItems: 'center',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <div>
              <StatusBadge tone="active">Non-Invasive VOC Olfactory Telemetry</StatusBadge>
            </div>

            <h1
              style={{
                margin: 0,
                fontSize: 'clamp(30px, 4vw, 44px)',
                lineHeight: 1.12,
                fontWeight: 700,
                letterSpacing: '-0.025em',
                color: 'var(--text-primary)',
              }}
            >
              Clinical-grade electronic nose telemetry for rapid VOC pattern screening.
            </h1>

            <p
              style={{
                margin: 0,
                fontSize: '16px',
                lineHeight: 1.6,
                color: 'var(--text-secondary)',
                maxWidth: '560px',
              }}
            >
              <strong>Dr. Nose</strong> pairs an ESP32 cross-reactive metal-oxide gas array with
              real-time baseline normalization and analytical ML classification to surface
              metabolic and volatile biomarker signatures in under 60 seconds.
            </p>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap', paddingTop: '6px' }}>
              <Button
                variant="solid"
                size="lg"
                icon={<ArrowRight size={16} />}
                onClick={() => navigate('/dashboard')}
              >
                Launch Diagnostic Dashboard
              </Button>
              <Button
                variant="secondary"
                size="lg"
                onClick={() => navigate('/history')}
              >
                View Sample History
              </Button>
            </div>

            <div
              style={{
                display: 'flex',
                gap: '24px',
                flexWrap: 'wrap',
                paddingTop: '10px',
                borderTop: '1px solid var(--border-subtle)',
              }}
            >
              <div>
                <div className="tabular-nums" style={{ fontSize: '18px', fontWeight: 700 }}>
                  5 Channels
                </div>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                  MQ-135, MQ-3, MQ-138, MQ-2, BME680
                </div>
              </div>
              <div>
                <div className="tabular-nums" style={{ fontSize: '18px', fontWeight: 700 }}>
                  1.0 Hz
                </div>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                  Live ESP32 / Sim Packet Stream
                </div>
              </div>
              <div>
                <div className="tabular-nums" style={{ fontSize: '18px', fontWeight: 700 }}>
                  R₀ + Env
                </div>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                  Active Drift Compensation
                </div>
              </div>
            </div>
          </div>

          <PodIllustration />
        </section>

        {/* Suite Modules Strip */}
        <section style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
            <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 600 }}>
              Drs. Senses Diagnostic Suite
            </h2>
            <span style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>
              Modular non-invasive screening architecture
            </span>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              gap: '16px',
            }}
          >
            {SUITE_CARDS.map((card) => {
              const Icon = card.icon;
              const isActive = card.tone === 'healthy';
              return (
                <div
                  key={card.name}
                  className={isActive ? 'clinical-panel-elevated' : 'clinical-panel'}
                  style={{
                    padding: '20px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '12px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div
                        style={{
                          width: 34,
                          height: 34,
                          borderRadius: '8px',
                          backgroundColor: isActive ? 'var(--status-healthy-bg)' : 'var(--bg-inset)',
                          border: `1px solid ${isActive ? 'var(--status-healthy-border)' : 'var(--border-subtle)'}`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: isActive ? 'var(--status-healthy)' : 'var(--text-muted)',
                        }}
                      >
                        <Icon size={17} />
                      </div>
                      <span style={{ fontSize: '16px', fontWeight: 600 }}>{card.name}</span>
                    </div>
                    <StatusBadge tone={card.tone}>{card.badge}</StatusBadge>
                  </div>
                  <p style={{ margin: 0, fontSize: '13px', lineHeight: 1.55, color: 'var(--text-secondary)' }}>
                    {card.summary}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* How It Works (3-Step Flow) */}
        <section style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 600 }}>
            How It Works — Clinical Screening Pipeline
          </h2>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              gap: '16px',
            }}
          >
            {WORKFLOW_STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="clinical-panel"
                  style={{
                    padding: '20px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span
                      className="mono tabular-nums"
                      style={{
                        fontSize: '12px',
                        fontWeight: 600,
                        color: 'var(--status-active)',
                      }}
                    >
                      STEP {item.step}
                    </span>
                    <Icon size={16} color="var(--text-muted)" />
                  </div>
                  <div>
                    <div style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text-primary)' }}>
                      {item.title}
                    </div>
                    <div className="mono" style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '2px' }}>
                      {item.subtitle}
                    </div>
                  </div>
                  <p style={{ margin: 0, fontSize: '13px', lineHeight: 1.55, color: 'var(--text-secondary)' }}>
                    {item.detail}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* Minimal Footer */}
      <footer
        style={{
          borderTop: '1px solid var(--border-subtle)',
          backgroundColor: 'var(--bg-surface)',
        }}
      >
        <div
          style={{
            maxWidth: '1240px',
            margin: '0 auto',
            padding: '16px 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px',
            flexWrap: 'wrap',
            fontSize: '12px',
            color: 'var(--text-muted)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <strong style={{ color: 'var(--text-secondary)' }}>Drs. Senses · Dr. Nose</strong>
            <span className="mono" style={{ padding: '2px 7px', borderRadius: '4px', backgroundColor: 'var(--bg-inset)', border: '1px solid var(--border-subtle)' }}>
              v0.9 Prototype
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
            <ShieldAlert size={14} />
            <span>
              Preliminary screening & research prototype only — not a certified medical diagnosis.
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
