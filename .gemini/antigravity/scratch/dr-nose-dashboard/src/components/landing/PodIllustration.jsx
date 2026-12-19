import React from 'react';

export function PodIllustration() {
  return (
    <div
      className="clinical-panel"
      style={{
        padding: '20px',
        backgroundColor: '#0A1020',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '10px',
        }}
      >
        <span
          className="mono"
          style={{
            fontSize: '11px',
            color: 'var(--status-active)',
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
          }}
        >
          FIG 1.0 // DR. NOSE HARDWARE ARCHITECTURE
        </span>
        <span
          className="mono tabular-nums"
          style={{
            fontSize: '11px',
            color: 'var(--text-muted)',
          }}
        >
          REV 0.9 · ESP32-S3 + 5-CH MOX
        </span>
      </div>

      <svg
        viewBox="0 0 540 340"
        width="100%"
        height="auto"
        role="img"
        aria-label="Technical schematic illustration of the Dr. Nose VOC sensing pod"
        style={{ display: 'block' }}
      >
        <defs>
          <pattern id="techGrid" width="24" height="24" patternUnits="userSpaceOnUse">
            <path
              d="M 24 0 L 0 0 0 24"
              fill="none"
              stroke="#1E293B"
              strokeWidth="0.6"
              opacity="0.55"
            />
          </pattern>
          <linearGradient id="chamberGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#162033" />
            <stop offset="100%" stopColor="#090E1B" />
          </linearGradient>
          <linearGradient id="airflowGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.1" />
            <stop offset="50%" stopColor="#38BDF8" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#10B981" stopOpacity="0.2" />
          </linearGradient>
        </defs>

        {/* Technical Blueprint Grid */}
        <rect x="0" y="0" width="540" height="340" rx="10" fill="url(#techGrid)" />

        {/* Pod Outer Chassis */}
        <rect
          x="130"
          y="58"
          width="280"
          height="224"
          rx="24"
          fill="url(#chamberGrad)"
          stroke="#2B3B54"
          strokeWidth="2"
        />
        <rect
          x="140"
          y="68"
          width="260"
          height="204"
          rx="18"
          fill="none"
          stroke="#1E293B"
          strokeWidth="1"
          strokeDasharray="4 4"
        />

        {/* Top Sample Intake Nozzle */}
        <path
          d="M 242 28 L 298 28 L 292 58 L 248 58 Z"
          fill="#162033"
          stroke="#38BDF8"
          strokeWidth="1.5"
        />
        <rect x="234" y="20" width="72" height="10" rx="4" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.4" />

        {/* Intake Airflow Arrows */}
        <path d="M 270 34 L 270 94" stroke="#38BDF8" strokeWidth="1.8" strokeDasharray="4 3" />
        <polygon points="270,101 265,91 275,91" fill="#38BDF8" />

        {/* RGB Status LED Ring */}
        <ellipse
          cx="270"
          cy="68"
          rx="52"
          ry="6"
          fill="none"
          stroke="#10B981"
          strokeWidth="2.5"
          opacity="0.85"
        />

        {/* Sealed PTFE VOC Sensing Chamber */}
        <rect
          x="170"
          y="102"
          width="200"
          height="92"
          rx="12"
          fill="#060913"
          stroke="#334155"
          strokeWidth="1.5"
        />
        <path
          d="M 185 148 Q 225 128 270 148 T 355 148"
          fill="none"
          stroke="url(#airflowGrad)"
          strokeWidth="2.2"
        />

        {/* 5-Sensor MOX + BME680 Array Nodes */}
        {[
          { x: 194, label: 'MQ-135', color: '#38BDF8' },
          { x: 232, label: 'MQ-3', color: '#10B981' },
          { x: 270, label: 'MQ-138', color: '#F59E0B' },
          { x: 308, label: 'MQ-2', color: '#A78BFA' },
          { x: 346, label: 'BME680', color: '#F472B6' },
        ].map((node) => (
          <g key={node.label}>
            <circle
              cx={node.x}
              cy="148"
              r="13"
              fill="#0F172A"
              stroke={node.color}
              strokeWidth="1.8"
            />
            <circle cx={node.x} cy="148" r="4" fill={node.color} />
            <text
              x={node.x}
              y="177"
              textAnchor="middle"
              fill="#94A3B8"
              fontSize="8.5"
              fontFamily="IBM Plex Mono, monospace"
            >
              {node.label}
            </text>
          </g>
        ))}

        {/* ESP32 Telemetry PCB & Purge Exhaust */}
        <rect
          x="170"
          y="208"
          width="132"
          height="46"
          rx="6"
          fill="#0F172A"
          stroke="#38BDF8"
          strokeOpacity="0.45"
          strokeWidth="1.2"
        />
        <text
          x="236"
          y="228"
          textAnchor="middle"
          fill="#F1F5F9"
          fontSize="10"
          fontWeight="600"
          fontFamily="IBM Plex Mono, monospace"
        >
          ESP32-S3 CORE
        </text>
        <text
          x="236"
          y="243"
          textAnchor="middle"
          fill="#64748B"
          fontSize="8.5"
          fontFamily="IBM Plex Mono, monospace"
        >
          1Hz HTTP/JSON · ADC 12-bit
        </text>

        {/* Purge Fan Module */}
        <rect
          x="314"
          y="208"
          width="56"
          height="46"
          rx="6"
          fill="#0F172A"
          stroke="#475569"
          strokeWidth="1.2"
        />
        <circle cx="342" cy="231" r="14" fill="none" stroke="#64748B" strokeWidth="1.2" strokeDasharray="3 2" />
        <circle cx="342" cy="231" r="3" fill="#94A3B8" />

        {/* Exhaust arrow */}
        <path d="M 374 231 L 432 231" stroke="#64748B" strokeWidth="1.4" strokeDasharray="3 3" />
        <polygon points="438,231 429,227 429,235" fill="#64748B" />

        {/* Technical Callout Lines & Labels */}
        {/* Left Callouts */}
        <line x1="170" y1="130" x2="104" y2="112" stroke="#334155" strokeWidth="1" />
        <circle cx="170" cy="130" r="2.5" fill="#38BDF8" />
        <text x="16" y="108" fill="#F1F5F9" fontSize="10" fontWeight="600">
          PTFE Chamber
        </text>
        <text x="16" y="122" fill="#64748B" fontSize="9" fontFamily="IBM Plex Mono, monospace">
          Heated · 31.4°C
        </text>

        <line x1="170" y1="231" x2="104" y2="231" stroke="#334155" strokeWidth="1" />
        <circle cx="170" cy="231" r="2.5" fill="#38BDF8" />
        <text x="16" y="227" fill="#F1F5F9" fontSize="10" fontWeight="600">
          Telemetry Bus
        </text>
        <text x="16" y="241" fill="#64748B" fontSize="9" fontFamily="IBM Plex Mono, monospace">
          Wi-Fi / Flask API
        </text>

        {/* Right Callouts */}
        <line x1="302" y1="28" x2="416" y2="34" stroke="#334155" strokeWidth="1" />
        <circle cx="302" cy="28" r="2.5" fill="#38BDF8" />
        <text x="422" y="32" fill="#F1F5F9" fontSize="10" fontWeight="600">
          Sample Inlet
        </text>
        <text x="422" y="45" fill="#64748B" fontSize="9" fontFamily="IBM Plex Mono, monospace">
          Breath / Vial Port
        </text>

        <line x1="322" y1="68" x2="416" y2="86" stroke="#334155" strokeWidth="1" />
        <circle cx="322" cy="68" r="2.5" fill="#10B981" />
        <text x="422" y="84" fill="#F1F5F9" fontSize="10" fontWeight="600">
          RGB State Ring
        </text>
        <text x="422" y="97" fill="#10B981" fontSize="9" fontFamily="IBM Plex Mono, monospace">
          Synced w/ Buzzer
        </text>

        <line x1="370" y1="148" x2="416" y2="148" stroke="#334155" strokeWidth="1" />
        <circle cx="370" cy="148" r="2.5" fill="#F59E0B" />
        <text x="422" y="144" fill="#F1F5F9" fontSize="10" fontWeight="600">
          MOX + Env Array
        </text>
        <text x="422" y="157" fill="#64748B" fontSize="9" fontFamily="IBM Plex Mono, monospace">
          Drift Compensated
        </text>

        <text x="444" y="227" fill="#94A3B8" fontSize="10" fontWeight="600">
          Purge Exhaust
        </text>
        <text x="444" y="241" fill="#64748B" fontSize="9" fontFamily="IBM Plex Mono, monospace">
          Active Baseline Reset
        </text>
      </svg>
    </div>
  );
}
