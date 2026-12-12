import { useEffect, useMemo, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate, Navigate } from 'react-router-dom'
import {
  LayoutDashboard, User, UserCheck, Users, Activity, BellRing, AlertTriangle,
  FileWarning, ClipboardList, Settings, LogOut, Menu, X, ChevronRight,
  HeartHandshake, BookOpen, GraduationCap, Landmark, Database, ShieldCheck,
  History, LockKeyhole, ChevronDown, CheckCheck,
} from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { Logo, DemoBadge, Dropdown, DropdownItem, ConfirmDialog, NotifItem, ToastStack } from '../common'

// ============================================================
// KONFIGURASI MENU SIDEBAR PER ROLE
// ============================================================
export const MENUS = {
  mahasiswa: [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, path: '/app' },
    { id: 'profil', label: 'Profil', icon: User, path: '/app/profil' },
    { id: 'monitoring', label: 'Monitoring Akademik', icon: Activity, path: '/app/monitoring' },
    { id: 'laporan', label: 'Laporan Kendala', icon: FileWarning, path: '/app/laporan' },
    { id: 'pendampingan', label: 'Pendampingan', icon: HeartHandshake, path: '/app/pendampingan' },
    { id: 'notifikasi', label: 'Notifikasi', icon: BellRing, path: '/app/notifikasi' },
    { id: 'persetujuan', label: 'Persetujuan Akses', icon: LockKeyhole, path: '/app/persetujuan' },
    { id: 'pengaturan', label: 'Pengaturan', icon: Settings, path: '/app/pengaturan' },
  ],
  dosen: [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, path: '/app' },
    { id: 'bimbingan', label: 'Mahasiswa Bimbingan', icon: Users, path: '/app/mahasiswa-bimbingan' },
    { id: 'monitoring', label: 'Monitoring Akademik', icon: Activity, path: '/app/monitoring' },
    { id: 'early', label: 'Early Warning', icon: AlertTriangle, path: '/app/early-warning' },
    { id: 'pendampingan', label: 'Pendampingan', icon: HeartHandshake, path: '/app/pendampingan' },
    { id: 'laporan', label: 'Laporan Kendala', icon: FileWarning, path: '/app/laporan' },
    { id: 'notifikasi', label: 'Notifikasi', icon: BellRing, path: '/app/notifikasi' },
    { id: 'pengaturan', label: 'Pengaturan', icon: Settings, path: '/app/pengaturan' },
  ],
  orangtua: [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, path: '/app' },
    { id: 'riwayat', label: 'Riwayat Akademik', icon: History, path: '/app/riwayat' },
    { id: 'notifikasi', label: 'Notifikasi', icon: BellRing, path: '/app/notifikasi' },
    { id: 'pengaturan', label: 'Pengaturan', icon: Settings, path: '/app/pengaturan' },
  ],
  admin: [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, path: '/app' },
    {
      id: 'kelola', label: 'Kelola Data', icon: Database,
      children: [
        { id: 'kelola-mhs', label: 'Mahasiswa', path: '/app/kelola/mahasiswa', icon: GraduationCap },
        { id: 'kelola-dsn', label: 'Dosen Wali', path: '/app/kelola/dosen', icon: UserCheck },
        { id: 'kelola-ortu', label: 'Orang Tua', path: '/app/kelola/orangtua', icon: Users },
        { id: 'kelola-sem', label: 'Semester', path: '/app/kelola/semester', icon: Landmark },
        { id: 'kelola-mk', label: 'Mata Kuliah', path: '/app/kelola/matakuliah', icon: BookOpen },
      ],
    },
    { id: 'monitoring', label: 'Monitoring Akademik', icon: Activity, path: '/app/monitoring' },
    { id: 'early', label: 'Early Warning', icon: AlertTriangle, path: '/app/early-warning' },
    { id: 'laporan', label: 'Laporan Kendala', icon: FileWarning, path: '/app/laporan' },
    { id: 'pendampingan', label: 'Pendampingan', icon: HeartHandshake, path: '/app/pendampingan' },
    { id: 'notifikasi', label: 'Notifikasi', icon: BellRing, path: '/app/notifikasi' },
    { id: 'pengaturan', label: 'Pengaturan', icon: Settings, path: '/app/pengaturan' },
  ],
}

// Judul halaman untuk topbar
function findTitle(menu, path) {
  for (const item of menu) {
    if (item.path === path) return item.label
    if (item.children) {
      const sub = item.children.find((c) => c.path === path)
      if (sub) return `${item.label} · ${sub.label}`
    }
  }
  return 'SIAGA Akademik'
}

// ============================================================
// SIDEBAR
// ============================================================
function Sidebar({ open, onClose }) {
  const { user, unreadCount, logout, toast } = useApp()
  const nav = useNavigate()
  const loc = useLocation()
  const [kelolaOpen, setKelolaOpen] = useState(() => loc.pathname.startsWith('/app/kelola'))
  const [confirmLogout, setConfirmLogout] = useState(false)

  if (!user) return null
  const menu = MENUS[user.role] || []

  const doLogout = () => {
    setConfirmLogout(false)
    logout()
    toast('info', 'Berhasil keluar', 'Anda telah keluar dari SIAGA Akademik.')
    nav('/')
  }

  return (
    <>
      <div className={`sidebar-overlay ${open ? 'show' : ''}`} onClick={onClose} />
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <Logo size={36} />
          <div className="brand-text">
            <span className="t1">SIAGA</span>
            <span className="t2">AKADEMIK</span>
          </div>
          <button className="modal-close" style={{ marginLeft: 'auto', background: 'rgba(255,255,255,0.1)', color: '#A9C4EE' }} onClick={onClose} aria-label="Tutup menu">
            <X size={16} />
          </button>
        </div>

        <div className="sidebar-section">Menu Utama</div>
        <nav className="sidebar-nav">
          {menu.map((item) => {
            if (item.children) {
              const isChildActive = item.children.some((c) => loc.pathname === c.path)
              return (
                <div key={item.id}>
                  <button
                    className={`nav-item ${kelolaOpen || isChildActive ? 'open' : ''}`}
                    onClick={() => setKelolaOpen((o) => !o)}
                  >
                    <item.icon size={19} />
                    {item.label}
                    <ChevronDown size={15} className="caret" />
                  </button>
                  <div className={`sidebar-subnav ${kelolaOpen || isChildActive ? 'open' : ''}`}>
                    {item.children.map((sub) => (
                      <NavLink key={sub.id} to={sub.path} className={({ isActive }) => `sub-item ${isActive ? 'active' : ''}`} onClick={onClose}>
                        <span className="dot" />
                        {sub.label}
                      </NavLink>
                    ))}
                  </div>
                </div>
              )
            }
            return (
              <NavLink
                key={item.id}
                to={item.path}
                end={item.path === '/app'}
                className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                onClick={onClose}
              >
                <item.icon size={19} />
                {item.label}
                {item.id === 'notifikasi' && unreadCount > 0 ? (
                  <span className="nav-badge">{unreadCount}</span>
                ) : null}
              </NavLink>
            )
          })}
        </nav>

        <div className="sidebar-footer">
          <button className="sidebar-logout" onClick={() => setConfirmLogout(true)}>
            <LogOut size={19} />
            Keluar
          </button>
        </div>
      </aside>

      <ConfirmDialog
        open={confirmLogout}
        onClose={() => setConfirmLogout(false)}
        onConfirm={doLogout}
        title="Keluar dari SIAGA Akademik?"
        message="Anda akan keluar dari akun demo ini. Data simulasi Anda akan tetap tersimpan."
        confirmLabel="Ya, Keluar"
      />
    </>
  )
}

// ============================================================
// TOPBAR
// ============================================================
function Topbar({ onBurger }) {
  const { user, myNotifs, unreadCount, markAllNotifsRead, markNotifRead, logout, toast } = useApp()
  const nav = useNavigate()
  const loc = useLocation()
  const menu = MENUS[user?.role] || []
  const title = useMemo(() => findTitle(menu, loc.pathname), [menu, loc.pathname])

  if (!user) return null

  return (
    <header className="topbar">
      <button className="icon-btn tb-hamburger" onClick={onBurger} aria-label="Buka menu">
        <Menu size={20} />
      </button>

      <div className="tb-title">
        <span className="tb-breadcrumb">
          SIAGA Akademik <ChevronRight size={11} /> {user.roleLabel}
        </span>
        <span className="tb-page">{title}</span>
      </div>

      <div className="tb-right">
        <DemoBadge />

        {/* Lonceng notifikasi */}
        <div className="tb-bell">
          <Dropdown
            width={340}
            trigger={
              <button className="icon-btn" aria-label="Notifikasi">
                <BellRing size={19} />
                {unreadCount > 0 && <span className="tb-bell-count">{unreadCount}</span>}
              </button>
            }
          >
            <div className="dd-notif">
              <div className="dd-notif-head">
                <span className="t">Notifikasi</span>
                <button className="link" onClick={(e) => { e.stopPropagation(); markAllNotifsRead(); toast('success', 'Notifikasi ditandai dibaca') }}>
                  <CheckCheck size={14} /> Tandai dibaca
                </button>
              </div>
              <div className="dd-notif-list">
                {myNotifs.slice(0, 4).map((n) => (
                  <NotifItem key={n.id} notif={n} compact onClick={() => { markNotifRead(n.id); nav('/app/notifikasi') }} />
                ))}
              </div>
              <div className="dd-notif-foot">
                <button className="link" onClick={() => nav('/app/notifikasi')}>Lihat Semua Notifikasi</button>
              </div>
            </div>
          </Dropdown>
        </div>

        {/* Menu pengguna */}
        <Dropdown
          trigger={
            <div className="tb-user">
              <span className="avatar avatar-sm">{user.shortName?.split(' ').map((w) => w[0]).slice(0, 2).join('')}</span>
              <span className="tb-user-info">
                <span className="n">{user.shortName}</span>
                <span className="r">{user.roleLabel}</span>
              </span>
              <ChevronDown size={14} color="#8A93A6" />
            </div>
          }
        >
          <div className="dd-header">
            {user.shortName} · {user.roleLabel}
          </div>
          <DropdownItem icon={User} onClick={() => nav('/app/profil')}>Profil Saya</DropdownItem>
          <DropdownItem icon={ShieldCheck} onClick={() => nav('/app/pengaturan')}>Pengaturan</DropdownItem>
          <div className="dd-divider" />
          <DropdownItem icon={LogOut} danger onClick={() => { logout(); toast('info', 'Berhasil keluar', 'Sampai jumpa lagi!'); nav('/') }}>
            Keluar
          </DropdownItem>
        </Dropdown>
      </div>
    </header>
  )
}

// ============================================================
// APP LAYOUT
// ============================================================
export function AppLayout() {
  const { user, authReady, toasts, dismissToast } = useApp()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const loc = useLocation()

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [loc.pathname])

  useEffect(() => {
    const onResize = () => window.innerWidth > 1024 && setSidebarOpen(false)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  if (!authReady) {
    return null
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  return (
    <div className="app-shell">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="app-main">
        <Topbar onBurger={() => setSidebarOpen(true)} />
        <main className="app-content">
          <Outlet />
        </main>
      </div>
      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </div>
  )
}
