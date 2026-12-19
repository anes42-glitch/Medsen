# Dr. Nose — Clinical VOC Telemetry Dashboard (Drs. Senses Suite)

A clinical dark-mode React dashboard for **Dr. Nose**, designed for real-time ESP32 + Flask VOC sensor array telemetry (`MQ-135`, `MQ-3`, `MQ-138`, `MQ-2`, `BME680` / `DHT22`) with a built-in realistic **Demo / Simulation Mode** for reliable presentations.

## Quick Start (GitHub Codespaces or Local Node.js)

```bash
npm install
npm run dev
```

Open the local Vite dev server URL (typically `http://localhost:5173`).

## Folder Structure

```text
src/
├── styles/
│   ├── variables.css          # Clinical dark mode tokens, semantic colors, tabular-nums
│   └── global.css             # App shell, responsive grids, print PDF stylesheet
├── components/
│   ├── dashboard/
│   │   ├── AnalysisPanel.jsx      # ML inference output + environmental compensation strip
│   │   ├── FingerprintRadar.jsx   # Olfactory fingerprint polygon + overlay comparison
│   │   ├── ProtocolStepper.jsx    # 4-step guided scan protocol synced with pod cues
│   │   ├── SensorCard.jsx         # Live KPI card with sparkline & semantic status dot
│   │   └── TimeSeriesChart.jsx    # 60–120s multi-channel chart with phase bands
│   ├── landing/
│   │   └── PodIllustration.jsx    # Technical schematic SVG of the Dr. Nose pod
│   ├── layout/
│   │   ├── Sidebar.jsx            # Collapsible navigation (Overview, Live Scan, History, Calibration)
│   │   └── TopBar.jsx             # ESP32 status, RGB LED badge, Demo Sim toggle, Suite switcher
│   └── ui/
│       ├── Badge.jsx
│       ├── Button.jsx
│       └── Modal.jsx
├── data/
│   └── mockScans.js               # Sensor definitions, simulation profiles, ML heuristic classifier
├── hooks/
│   └── useSensorStream.js         # Polls Flask /api/latest + synthetic VOC simulation fallback
├── pages/
│   ├── LandingPage.jsx
│   ├── DashboardPage.jsx
│   ├── HistoryPage.jsx
│   └── CalibrationPage.jsx
├── App.jsx
└── main.jsx
```

## Connecting a Flask + ESP32 Backend

`vite.config.js` proxies `/api/*` requests to `http://127.0.0.1:5000`. Turn **Demo Sim** off in the top status bar to poll `GET /api/latest` at 1 Hz:

```json
{
  "timestamp": "2026-12-18T11:52:45Z",
  "hardwareState": "Sampling",
  "sensors": {
    "mq135": 2.45,
    "mq3": 1.82,
    "mq138": 1.64,
    "mq2": 2.12,
    "bme680": 51.0
  },
  "env": {
    "tempC": 31.4,
    "humidity": 46.8,
    "pressureHpa": 1013.2
  }
}
```
