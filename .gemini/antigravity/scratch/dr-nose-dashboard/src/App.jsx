import React, { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Sidebar } from './components/layout/Sidebar';
import { TopBar } from './components/layout/TopBar';
import { useSensorStream } from './hooks/useSensorStream';
import { LandingPage } from './pages/LandingPage';
import { DashboardPage } from './pages/DashboardPage';
import { HistoryPage } from './pages/HistoryPage';
import { CalibrationPage } from './pages/CalibrationPage';

function WorkspaceShell({ stream, children }) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="app-shell">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        hardwareState={stream.hardwareState}
        esp32Connected={stream.esp32Connected}
        simulationMode={stream.simulationMode}
      />

      <div className="app-main">
        <TopBar
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          esp32Connected={stream.esp32Connected}
          packetAgeSec={stream.packetAgeSec}
          simulationMode={stream.simulationMode}
          onToggleSimulation={() => stream.setSimulationMode((m) => !m)}
          hardwareState={stream.hardwareState}
          onStartScan={stream.startScan}
          onPurgeChamber={stream.purgeChamber}
          onExportCsv={stream.exportCsv}
        />

        <main className="app-content">
          {children}

          <footer
            style={{
              marginTop: '8px',
              paddingTop: '12px',
              borderTop: '1px solid var(--border-subtle)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
              flexWrap: 'wrap',
              fontSize: '11.5px',
              color: 'var(--text-muted)',
            }}
          >
            <span>Drs. Senses · Dr. Nose Telemetry Suite (v0.9 Prototype)</span>
            <span>
              Disclaimer: Experimental VOC screening & research tool — not a certified medical diagnosis.
            </span>
          </footer>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  const stream = useSensorStream();

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route
          path="/dashboard"
          element={
            <WorkspaceShell stream={stream}>
              <DashboardPage stream={stream} />
            </WorkspaceShell>
          }
        />
        <Route
          path="/history"
          element={
            <WorkspaceShell stream={stream}>
              <HistoryPage stream={stream} />
            </WorkspaceShell>
          }
        />
        <Route
          path="/calibration"
          element={
            <WorkspaceShell stream={stream}>
              <CalibrationPage stream={stream} />
            </WorkspaceShell>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
