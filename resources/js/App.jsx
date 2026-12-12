import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { AppLayout } from './components/layout/AppLayout'
import { useApp } from './context/AppContext'
import { ToastStack } from './components/common'

import LandingPage from './pages/landing/LandingPage'
import LoginPage from './pages/auth/LoginPage'

import StudentDashboard from './pages/student/StudentDashboard'
import LecturerDashboard from './pages/lecturer/LecturerDashboard'
import ParentDashboard from './pages/parent/ParentDashboard'
import AdminDashboard from './pages/admin/AdminDashboard'

import MonitoringPage from './pages/shared/MonitoringPage'
import EarlyWarningPage from './pages/shared/EarlyWarningPage'
import LaporanKendalaPage from './pages/shared/LaporanKendalaPage'
import PendampinganPage from './pages/shared/PendampinganPage'
import NotifikasiPage from './pages/shared/NotifikasiPage'
import ProfilPage from './pages/shared/ProfilPage'
import PengaturanPage from './pages/shared/PengaturanPage'
import PersetujuanAksesPage from './pages/shared/PersetujuanAksesPage'
import RiwayatAkademikPage from './pages/shared/RiwayatAkademikPage'
import MahasiswaBimbinganPage from './pages/lecturer/MahasiswaBimbinganPage'

import KelolaMahasiswaPage from './pages/admin/KelolaMahasiswaPage'
import KelolaDosenPage from './pages/admin/KelolaDosenPage'
import KelolaOrangTuaPage from './pages/admin/KelolaOrangTuaPage'
import KelolaSemesterPage from './pages/admin/KelolaSemesterPage'
import KelolaMataKuliahPage from './pages/admin/KelolaMataKuliahPage'

// Dashboard sesuai role
function RoleDashboard() {
  const { user } = useApp()
  switch (user?.role) {
    case 'dosen': return <LecturerDashboard />
    case 'orangtua': return <ParentDashboard />
    case 'admin': return <AdminDashboard />
    default: return <StudentDashboard />
  }
}

// Guard halaman khusus role
function RoleGuard({ roles, children }) {
  const { user, authReady } = useApp()
  const loc = useLocation()
  if (!authReady) return null
  if (!user) return <Navigate to="/login" replace />
  if (!roles.includes(user.role)) return <Navigate to="/app" replace state={{ from: loc }} />
  return children
}

export default function App() {
  const { toasts, dismissToast } = useApp()
  return (
    <>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />

        <Route path="/app" element={<AppLayout />}>
          <Route index element={<RoleDashboard />} />
          <Route path="profil" element={<ProfilPage />} />
          <Route path="monitoring" element={<MonitoringPage />} />
          <Route path="early-warning" element={<EarlyWarningPage />} />
          <Route path="laporan" element={<LaporanKendalaPage />} />
          <Route path="pendampingan" element={<PendampinganPage />} />
          <Route path="notifikasi" element={<NotifikasiPage />} />
          <Route path="pengaturan" element={<PengaturanPage />} />
          <Route path="persetujuan" element={<RoleGuard roles={['mahasiswa']}><PersetujuanAksesPage /></RoleGuard>} />
          <Route path="riwayat" element={<RoleGuard roles={['orangtua']}><RiwayatAkademikPage /></RoleGuard>} />
          <Route path="mahasiswa-bimbingan" element={<RoleGuard roles={['dosen']}><MahasiswaBimbinganPage /></RoleGuard>} />

          <Route path="kelola/mahasiswa" element={<RoleGuard roles={['admin']}><KelolaMahasiswaPage /></RoleGuard>} />
          <Route path="kelola/dosen" element={<RoleGuard roles={['admin']}><KelolaDosenPage /></RoleGuard>} />
          <Route path="kelola/orangtua" element={<RoleGuard roles={['admin']}><KelolaOrangTuaPage /></RoleGuard>} />
          <Route path="kelola/semester" element={<RoleGuard roles={['admin']}><KelolaSemesterPage /></RoleGuard>} />
          <Route path="kelola/matakuliah" element={<RoleGuard roles={['admin']}><KelolaMataKuliahPage /></RoleGuard>} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </>
  )
}
