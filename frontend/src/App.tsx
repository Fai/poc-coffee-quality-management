import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './services/auth';
import { DEMO_MODE } from './demo/mode';
import { DEMO_LOT_ID } from './demo/lot';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Plots from './pages/Plots';
import Lots from './pages/Lots';
import Quality from './pages/Quality';
import Inventory from './pages/Inventory';
import DefectDetection from './pages/DefectDetection';
import StagePreview from './pages/StagePreview';

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  // Demo mode: nobody is asked to log in.
  return DEMO_MODE || isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={DEMO_MODE ? <Navigate to="/" replace /> : <Login />} />
      <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
        {/* Demo mode opens on the demo lot's passport; otherwise on the farm dashboard. */}
        <Route index element={<Navigate to={DEMO_MODE ? `/lot/${DEMO_LOT_ID}` : '/dashboard'} replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="plots" element={<Plots />} />
        <Route path="lots" element={<Lots />} />
        <Route path="quality" element={<Quality />} />
        <Route path="inventory" element={<Inventory />} />
        <Route path="defect" element={<DefectDetection />} />
        {/* Seed to Cup screens: stand-ins until their own changes replace them. */}
        <Route path="lot/:id" element={<StagePreview title="nav.lotPassport" />} />
        <Route path="chain" element={<StagePreview title="nav.askChain" />} />
        <Route path="roast" element={<StagePreview title="nav.roastStudio" />} />
        <Route path="roast/library" element={<StagePreview title="nav.roastLibrary" />} />
        <Route path="brew" element={<StagePreview title="nav.brewCoach" />} />
        <Route path="brew/taste" element={<StagePreview title="nav.tastingNotes" />} />
      </Route>
    </Routes>
  );
}
