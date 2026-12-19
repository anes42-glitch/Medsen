import React, { useMemo, useState } from 'react';
import { Download, GitCompare, Printer } from 'lucide-react';
import { SENSOR_DEFINITIONS } from '../data/mockScans';
import { FingerprintRadar } from '../components/dashboard/FingerprintRadar';
import { StatusBadge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';

export function HistoryPage({ stream }) {
  const { scanHistory, baselines } = stream;

  const [primaryId, setPrimaryId] = useState(scanHistory[0]?.id || '');
  const [compareId, setCompareId] = useState(scanHistory[1]?.id || scanHistory[0]?.id || '');

  const primaryScan = useMemo(
    () => scanHistory.find((s) => s.id === primaryId) || scanHistory[0],
    [primaryId, scanHistory]
  );

  const compareScan = useMemo(
    () => scanHistory.find((s) => s.id === compareId) || scanHistory[1] || scanHistory[0],
    [compareId, scanHistory]
  );

  const exportHistoryCsv = () => {
    const headers = [
      'scan_id',
      'timestamp',
      'sample_type',
      'pattern',
      'confidence_pct',
      'mq135_ppm',
      'mq3_ppm',
      'mq138_ppm',
      'mq2_ppm',
      'bme680_iaq',
      'temp_c',
      'humidity_pct',
    ];
    const rows = scanHistory.map((item) => [
      item.id,
      item.timestamp,
      item.sampleType,
      `"${item.pattern}"`,
      item.confidence,
      item.vector.mq135,
      item.vector.mq3,
      item.vector.mq138,
      item.vector.mq2,
      item.vector.bme680,
      item.env?.tempC ?? '',
      item.env?.humidity ?? '',
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dr-nose-session-history-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      {/* Header Row */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          flexWrap: 'wrap',
        }}
      >
        <div>
          <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 600 }}>
            Session History & Side-by-Side Comparison
          </h2>
          <p style={{ margin: '3px 0 0', fontSize: '12.5px', color: 'var(--text-muted)' }}>
            Compare recorded VOC vectors across sample matrices and export datasets for ML training.
          </p>
        </div>

        <div className="no-print" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Button variant="secondary" size="sm" icon={<Download size={14} />} onClick={exportHistoryCsv}>
            Export All CSV
          </Button>
          <Button variant="primary" size="sm" icon={<Printer size={14} />} onClick={() => window.print()}>
            Print Report (PDF)
          </Button>
        </div>
      </div>

      {/* Side-by-Side Comparison Section */}
      {primaryScan && (
        <div className="primary-viz-split">
          {/* Left: Comparison Delta Table */}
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
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '10px',
                flexWrap: 'wrap',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <GitCompare size={17} color="var(--status-active)" />
                <h3 style={{ margin: 0, fontSize: '14.5px', fontWeight: 600 }}>
                  Sample Vector Comparison
                </h3>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <label style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  <span>Primary (A):</span>
                  <select
                    value={primaryScan.id}
                    onChange={(e) => setPrimaryId(e.target.value)}
                    className="mono"
                    style={{
                      backgroundColor: 'var(--bg-inset)',
                      color: 'var(--status-active)',
                      border: '1px solid var(--status-active-border)',
                      borderRadius: 'var(--radius-sm)',
                      padding: '4px 8px',
                      fontSize: '12px',
                    }}
                  >
                    {scanHistory.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.id} ({s.sampleType})
                      </option>
                    ))}
                  </select>
                </label>

                <label style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  <span>Overlay (B):</span>
                  <select
                    value={compareScan?.id || ''}
                    onChange={(e) => setCompareId(e.target.value)}
                    className="mono"
                    style={{
                      backgroundColor: 'var(--bg-inset)',
                      color: 'var(--status-warning)',
                      border: '1px solid var(--status-warning-border)',
                      borderRadius: 'var(--radius-sm)',
                      padding: '4px 8px',
                      fontSize: '12px',
                    }}
                  >
                    {scanHistory.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.id} ({s.sampleType})
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>

            {/* Summary cards for A vs B */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px' }}>
              <div
                style={{
                  padding: '12px',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'var(--bg-inset)',
                  border: '1px solid var(--status-active-border)',
                }}
              >
                <div className="mono" style={{ fontSize: '11px', color: 'var(--status-active)' }}>
                  SCAN A · {primaryScan.id}
                </div>
                <div style={{ fontSize: '14px', fontWeight: 600, marginTop: '4px' }}>
                  {primaryScan.pattern}
                </div>
                <div className="tabular-nums" style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>
                  {primaryScan.sampleType} · {primaryScan.confidence}% conf.
                </div>
              </div>

              {compareScan && (
                <div
                  style={{
                    padding: '12px',
                    borderRadius: 'var(--radius-md)',
                    backgroundColor: 'var(--bg-inset)',
                    border: '1px solid var(--status-warning-border)',
                  }}
                >
                  <div className="mono" style={{ fontSize: '11px', color: 'var(--status-warning)' }}>
                    SCAN B · {compareScan.id}
                  </div>
                  <div style={{ fontSize: '14px', fontWeight: 600, marginTop: '4px' }}>
                    {compareScan.pattern}
                  </div>
                  <div className="tabular-nums" style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>
                    {compareScan.sampleType} · {compareScan.confidence}% conf.
                  </div>
                </div>
              )}
            </div>

            {/* Channel-by-Channel Comparison Table */}
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-subtle)', color: 'var(--text-muted)', textAlign: 'left' }}>
                    <th style={{ padding: '8px 10px' }}>Sensor</th>
                    <th style={{ padding: '8px 10px' }}>Baseline</th>
                    <th style={{ padding: '8px 10px' }}>Scan A</th>
                    <th style={{ padding: '8px 10px' }}>Scan B</th>
                    <th style={{ padding: '8px 10px' }}>Delta (A − B)</th>
                  </tr>
                </thead>
                <tbody>
                  {SENSOR_DEFINITIONS.map((s) => {
                    const base = primaryScan.baseline?.[s.id] ?? baselines[s.id];
                    const vA = primaryScan.vector[s.id] ?? base;
                    const vB = compareScan?.vector?.[s.id] ?? base;
                    const diff = vA - vB;
                    return (
                      <tr key={s.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                        <td style={{ padding: '9px 10px', fontWeight: 600 }}>{s.name}</td>
                        <td className="tabular-nums" style={{ padding: '9px 10px', color: 'var(--text-muted)' }}>
                          {base} {s.unit}
                        </td>
                        <td className="tabular-nums" style={{ padding: '9px 10px', color: 'var(--status-active)' }}>
                          {vA} {s.unit}
                        </td>
                        <td className="tabular-nums" style={{ padding: '9px 10px', color: 'var(--status-warning)' }}>
                          {vB} {s.unit}
                        </td>
                        <td
                          className="tabular-nums"
                          style={{
                            padding: '9px 10px',
                            fontWeight: 600,
                            color: Math.abs(diff) > 2 ? 'var(--status-alert)' : 'var(--text-secondary)',
                          }}
                        >
                          {diff >= 0 ? '+' : ''}
                          {diff.toFixed(2)} {s.unit}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Right: Overlaid Radar Polygon */}
          <FingerprintRadar
            vector={primaryScan.vector}
            baselines={primaryScan.baseline || baselines}
            compareVector={compareScan?.vector}
            primaryLabel={`${primaryScan.id} (A)`}
            compareLabel={compareScan ? `${compareScan.id} (B)` : undefined}
            severity={primaryScan.severity}
            title="Overlay Radar Fingerprint"
            subtitle="Visual deviation between Scan A, Scan B, and baseline"
          />
        </div>
      )}

      {/* Recorded Session History Table */}
      <div className="clinical-panel" style={{ padding: '18px 20px' }}>
        <h3 style={{ margin: '0 0 12px', fontSize: '14.5px', fontWeight: 600 }}>
          Recorded Diagnostic Scans ({scanHistory.length})
        </h3>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-subtle)', color: 'var(--text-muted)', textAlign: 'left' }}>
                <th style={{ padding: '9px 10px' }}>Scan ID</th>
                <th style={{ padding: '9px 10px' }}>Timestamp</th>
                <th style={{ padding: '9px 10px' }}>Sample</th>
                <th style={{ padding: '9px 10px' }}>Pattern Match</th>
                <th style={{ padding: '9px 10px' }}>Confidence</th>
                <th style={{ padding: '9px 10px' }}>Sensor Vector (MQ135 / MQ3 / MQ138 / MQ2 / BME680)</th>
                <th style={{ padding: '9px 10px' }} className="no-print">Compare</th>
              </tr>
            </thead>
            <tbody>
              {scanHistory.map((item) => (
                <tr key={item.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                  <td className="mono" style={{ padding: '10px', fontWeight: 600 }}>
                    {item.id}
                  </td>
                  <td className="tabular-nums" style={{ padding: '10px', color: 'var(--text-secondary)' }}>
                    {new Date(item.timestamp).toLocaleString([], {
                      month: 'short',
                      day: '2-digit',
                      hour: '2-digit',
                      minute: '2-digit',
                      hour12: false,
                    })}
                  </td>
                  <td style={{ padding: '10px' }}>{item.sampleType}</td>
                  <td style={{ padding: '10px' }}>
                    <StatusBadge tone={item.severity}>{item.pattern}</StatusBadge>
                  </td>
                  <td className="tabular-nums" style={{ padding: '10px', fontWeight: 600 }}>
                    {item.confidence.toFixed(1)}%
                  </td>
                  <td className="tabular-nums" style={{ padding: '10px', color: 'var(--text-secondary)' }}>
                    {item.vector.mq135} / {item.vector.mq3} / {item.vector.mq138} / {item.vector.mq2} /{' '}
                    {item.vector.bme680}
                  </td>
                  <td style={{ padding: '10px' }} className="no-print">
                    <div style={{ display: 'flex', gap: '5px' }}>
                      <button
                        type="button"
                        onClick={() => setPrimaryId(item.id)}
                        style={{
                          padding: '3px 7px',
                          fontSize: '11px',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          border: '1px solid var(--status-active-border)',
                          backgroundColor:
                            primaryScan?.id === item.id ? 'var(--status-active-bg)' : 'transparent',
                          color: 'var(--status-active)',
                        }}
                      >
                        Set A
                      </button>
                      <button
                        type="button"
                        onClick={() => setCompareId(item.id)}
                        style={{
                          padding: '3px 7px',
                          fontSize: '11px',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          border: '1px solid var(--status-warning-border)',
                          backgroundColor:
                            compareScan?.id === item.id ? 'var(--status-warning-bg)' : 'transparent',
                          color: 'var(--status-warning)',
                        }}
                      >
                        Set B
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
