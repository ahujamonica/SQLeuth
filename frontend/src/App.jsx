import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { startLoading } from './db/client.js';
import { initAnalytics } from './lib/analytics.js';
import { ProgressProvider } from './lib/progress.jsx';
import { Layout } from './components/Layout.jsx';
import Landing from './pages/Landing.jsx';
import CaseRoom from './pages/CaseRoom.jsx';
import Board from './pages/Board.jsx';
import SelfTest from './pages/SelfTest.jsx';
import BehindTheBuild from './pages/BehindTheBuild.jsx';

export default function App() {
  useEffect(() => {
    initAnalytics();
    startLoading();
  }, []);
  return (
    <ProgressProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/cases" element={<Navigate to="/cases/1" replace />} />
            <Route path="/cases/:id" element={<CaseRoom />} />
            <Route path="/board" element={<Board />} />
            <Route path="/selftest" element={<SelfTest />} />
            <Route path="/behind-the-build" element={<BehindTheBuild />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </ProgressProvider>
  );
}
