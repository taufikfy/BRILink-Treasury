import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import {
  GuestOnlyRoute,
  ProtectedRoute,
  RoleRoute,
} from './components/auth/ProtectedRoute';
import { AppLayout } from './components/layout/AppLayout';
import { ToastContainer } from './components/layout/ToastContainer';
import { AuthProvider } from './context/AuthContext';
import { AiCenterPage } from './pages/AiCenterPage';
import { BrilinkPage } from './pages/BrilinkPage';
import { ClosingPage } from './pages/ClosingPage';
import { DashboardPage } from './pages/DashboardPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { KelolaPage } from './pages/KelolaPage';
import { LaporanPage } from './pages/LaporanPage';
import { LoginPage } from './pages/LoginPage';
import { MutasiPage } from './pages/MutasiPage';
import { PulsaPage } from './pages/PulsaPage';
import { UpdatePasswordPage } from './pages/UpdatePasswordPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <ToastContainer />
        <Routes>
          {/* Public / Guest-only Auth routes */}
          <Route element={<GuestOnlyRoute />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          </Route>

          {/* Protected routes (membutuhkan sesi Supabase Auth aktif) */}
          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/brilink" element={<BrilinkPage />} />
              <Route path="/pulsa" element={<PulsaPage />} />
              <Route path="/mutasi" element={<MutasiPage />} />
              <Route path="/update-password" element={<UpdatePasswordPage />} />

              {/* Protected routes khusus Owner */}
              <Route element={<RoleRoute allowedRoles={['owner']} />}>
                <Route path="/ai-center" element={<AiCenterPage />} />
                <Route path="/saldo-awal" element={<ClosingPage />} />
                <Route path="/laporan" element={<LaporanPage />} />
                <Route path="/kelola" element={<KelolaPage />} />
              </Route>
            </Route>
          </Route>

          {/* Default & fallback */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
