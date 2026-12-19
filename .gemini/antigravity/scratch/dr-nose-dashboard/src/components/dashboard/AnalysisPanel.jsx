import React, { useState } from 'react';
import {
  BookmarkPlus,
  Check,
  Cpu,
  Droplets,
  Gauge,
  Printer,
  ShieldCheck,
  Thermometer,
} from 'lucide-react';
import { Button } from '../ui/Button';
import { StatusBadge } from '../ui/Badge';

export function AnalysisPanel({ analysis, env, onSaveScan, hardwareState }) {
  const [savedBanner, setSavedBanner] = useState(null);

  const handleSave = () => {
    const rec = onSaveScan?.();
    if (rec) {
      setSavedBanner(rec.id);
      setTimeout(() => setSavedBanner(null), 3200);
    }
  };

  const severityColor =
    analysis.severity === 'alert'
      ? 'var(--status-alert)'
      : analysis.severity === 'warning'
      ? 'var(--status-warning)'
      : 'var(--status-healthy)';

  return (
    <div className="analysis-split">
      {/* Left: Classification Output Panel */}
      <div
        className="clinical-panel"
        style={{
          padding: '18px 20px',
          display: 'flex',
          flexDirection: 'column',
          gap: '14px',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: '12px',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: '8px',
                backgroundColor: 'var(--bg-elevated)',
                border: '1px solid var(--border-subtle)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--status-active)',
              }}
            >
              <Cpu size={16} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '14.5px', fontWeight: 600 }}>
                Analytical Inference Output
              </h3>
              <div style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
                {hardwareState === 'Complete'
                  ? 'Evaluated on peak exposure vector'
                  : 'Real-time rolling VOC pattern classifier'}
              </div>
            </div>
          </div>

          <StatusBadge tone={analysis.severity}>
            {analysis.severity === 'healthy'
              ? 'Normal Profile'
              : analysis.severity === 'warning'
              ? 'Borderline Drift'
              : 'Elevated Marker'}
          </StatusBadge>
        </div>

        {/* Pattern Headline & Confidence Score Bar */}
        <div
          style={{
            padding: '14px 16px',
            borderRadius: 'var(--radius-md)',
            backgroundColor: 'var(--bg-inset)',
            border: '1px solid var(--border-subtle)',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'baseline',
              justifyContent: 'space-between',
              gap: '12px',
              flexWrap: 'wrap',
            }}
          >
            <span style={{ fontSize: '17px', fontWeight: 700, color: 'var(--text-primary)' }}>
              {analysis.pattern}
            </span>
            <span className="tabular-nums" style={{ fontSize: '14px', fontWeight: 600, color: severityColor }}>
              {analysis.confidence.toFixed(1)}% confidence
            </span>
          </div>

          {/* Confidence Bar */}
          <div
            style={{
              height: 7,
              borderRadius: '999px',
              backgroundColor: '#1E293B',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${Math.min(100, analysis.confidence)}%`,
                height: '100%',
                backgroundColor: severityColor,
                transition: 'width 0.35s ease',
              }}
            />
          </div>

          <p style={{ margin: 0, fontSize: '13px', lineHeight: 1.55, color: 'var(--text-secondary)' }}>
            {analysis.explanation}
          </p>
        </div>

        {/* Sensor Feature Contributions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
          <div style={{ fontSize: '11.5px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Top Channel Contributions
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: '8px' }}>
            {analysis.contributions.map((item) => (
              <div
                key={item.sensor}
                style={{
                  padding: '8px 10px',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: 'var(--bg-elevated)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <div style={{ fontSize: '11.5px', color: 'var(--text-secondary)', fontWeight: 600 }}>
                  {item.sensor}
                </div>
                <div className="tabular-nums" style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>
                  {item.weight}%
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Action Strip */}
        <div
          className="no-print"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
            flexWrap: 'wrap',
            paddingTop: '4px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Button
              variant={savedBanner ? 'healthy' : 'primary'}
              size="sm"
              icon={savedBanner ? <Check size={14} /> : <BookmarkPlus size={14} />}
              onClick={handleSave}
            >
              {savedBanner ? `Saved (${savedBanner})` : 'Save Scan to History'}
            </Button>
            <Button
              variant="secondary"
              size="sm"
              icon={<Printer size={14} />}
              onClick={() => window.print()}
            >
              Print Report (PDF)
            </Button>
          </div>
          <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
            Research screening output only
          </span>
        </div>
      </div>

      {/* Right: Environmental Compensation Strip */}
      <div
        className="clinical-panel"
        style={{
          padding: '18px 20px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          gap: '14px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap' }}>
          <div>
            <h3 style={{ margin: 0, fontSize: '14.5px', fontWeight: 600 }}>
              Environmental Compensation
            </h3>
            <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '2px' }}>
              Chamber BME680 + Ambient DHT22 normalization
            </div>
          </div>

          <StatusBadge tone="healthy" icon={<ShieldCheck size={13} />}>
            Drift Correction: {env.driftCorrection ? 'Active' : 'Paused'}
          </StatusBadge>
        </div>

        {/* Metrics Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
            gap: '10px',
          }}
        >
          <div
            style={{
              padding: '12px 14px',
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'var(--bg-inset)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11.5px', color: 'var(--text-secondary)' }}>
              <Thermometer size={14} color="var(--status-active)" />
              <span>Chamber Temp</span>
            </div>
            <div className="tabular-nums" style={{ fontSize: '21px', fontWeight: 600, marginTop: '4px' }}>
              {env.tempC.toFixed(1)} <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>°C</span>
            </div>
            <div className="tabular-nums" style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
              Ambient DHT22: {env.dht22TempC.toFixed(1)} °C
            </div>
          </div>

          <div
            style={{
              padding: '12px 14px',
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'var(--bg-inset)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11.5px', color: 'var(--text-secondary)' }}>
              <Droplets size={14} color="var(--status-active)" />
              <span>Chamber Humidity</span>
            </div>
            <div className="tabular-nums" style={{ fontSize: '21px', fontWeight: 600, marginTop: '4px' }}>
              {env.humidity.toFixed(1)} <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>% RH</span>
            </div>
            <div className="tabular-nums" style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
              Ambient DHT22: {env.dht22Humidity.toFixed(1)} %
            </div>
          </div>

          <div
            style={{
              padding: '12px 14px',
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'var(--bg-inset)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11.5px', color: 'var(--text-secondary)' }}>
              <Gauge size={14} color="var(--status-healthy)" />
              <span>Chamber Pressure</span>
            </div>
            <div className="tabular-nums" style={{ fontSize: '19px', fontWeight: 600, marginTop: '4px' }}>
              {env.pressureHpa.toFixed(1)} <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>hPa</span>
            </div>
          </div>

          <div
            style={{
              padding: '12px 14px',
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'var(--bg-inset)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <div style={{ fontSize: '11.5px', color: 'var(--text-secondary)' }}>
              Humidity Compensation k
            </div>
            <div className="tabular-nums" style={{ fontSize: '19px', fontWeight: 600, marginTop: '4px', color: 'var(--status-healthy)' }}>
              {env.compensationFactor.toFixed(3)}×
            </div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
              MOX thermal stabilization OK
            </div>
          </div>
        </div>

        <div
          style={{
            padding: '10px 12px',
            borderRadius: 'var(--radius-sm)',
            backgroundColor: 'rgba(16, 185, 129, 0.06)',
            border: '1px solid var(--status-healthy-border)',
            fontSize: '11.5px',
            color: 'var(--text-secondary)',
            lineHeight: 1.45,
          }}
        >
          Dynamic RH/Temp regression adjusts MOX baseline resistance (R₀) continuously to prevent false breath moisture spikes.
        </div>
      </div>
    </div>
  );
}
