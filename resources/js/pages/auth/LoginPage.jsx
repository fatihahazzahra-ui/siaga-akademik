import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Eye, EyeOff, Lock, Mail, GraduationCap, UserCheck, Users, ShieldCheck,
  Loader2, Info, HelpCircle, CheckCircle2,
} from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { Logo, Modal, DemoBadge } from '../../components/common'
import { getDemoAccounts, isApiMode } from '../../services/dataService'
import { LoginIllustration } from '../../components/illustrations'

const roleMeta = {
  mahasiswa: { label: 'Mahasiswa', icon: GraduationCap },
  dosen: { label: 'Dosen Wali', icon: UserCheck },
  orangtua: { label: 'Orang Tua', icon: Users },
  admin: { label: 'Admin', icon: ShieldCheck },
}

export default function LoginPage() {
  const { login, toast } = useApp()
  const nav = useNavigate()

  const [role, setRole] = useState('mahasiswa')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [remember, setRemember] = useState(true)
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [forgotOpen, setForgotOpen] = useState(false)
  const [forgotEmail, setForgotEmail] = useState('')
  const [forgotSent, setForgotSent] = useState(false)
  const [demoAccounts, setDemoAccounts] = useState([])

  useEffect(() => {
    let active = true
    getDemoAccounts().then((rows) => {
      if (active) setDemoAccounts(rows)
    })
    return () => { active = false }
  }, [])

  const validate = () => {
    const e = {}
    if (!email.trim()) e.email = 'Email / NIM wajib diisi.'
    else if (email.includes('@') && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = 'Format email tidak valid.'
    if (!password) e.password = 'Password wajib diisi.'
    else if (password.length < 4) e.password = 'Password minimal 4 karakter.'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const submit = async (ev) => {
    ev.preventDefault()
    if (!validate()) return
    setLoading(true)
    try {
      if (!isApiMode()) {
        await new Promise((resolve) => setTimeout(resolve, 850))
      }
      const u = await login({ role, email, password, remember })
      toast('success', `Selamat datang, ${u.shortName}!`, `Anda masuk sebagai ${u.roleLabel}${isApiMode() ? '.' : ' (mode demo).'}`)
      nav('/app')
    } catch (err) {
      const msg = err?.response?.data?.message || 'Periksa kembali email/NIM dan password Anda.'
      toast('error', 'Gagal masuk', msg)
    } finally {
      setLoading(false)
    }
  }

  const googleLogin = () => {
    toast('info', 'Masuk dengan Google', 'Fitur ini hanya simulasi tampilan pada mode demo.')
  }

  const fillDemo = (acc) => {
    setRole(acc.role)
    setEmail(acc.email)
    setPassword('demo1234')
    setErrors({})
    toast('info', 'Akun demo terisi', `Data akun ${acc.hint} siap dipakai. Klik Masuk.`)
  }

  const sendForgot = () => {
    if (!forgotEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(forgotEmail)) {
      toast('error', 'Email tidak valid', 'Masukkan email yang terdaftar untuk reset password.')
      return
    }
    setForgotSent(true)
  }

  return (
    <div className="auth-page">
      {/* ---------- PANEL KIRI: ILUSTRASI ---------- */}
      <div className="auth-left">
        <div className="auth-brand">
          <Logo size={64} />
          <div>
            <div style={{ fontWeight: 800, fontSize: 22, letterSpacing: '1px', color: 'var(--navy-800)' }}>SIAGA</div>
            <div style={{ fontSize: 11, letterSpacing: '2.6px', color: 'var(--blue-600)', fontWeight: 700, marginTop: -2 }}>AKADEMIK</div>
          </div>
        </div>

        <p className="auth-tagline">
          Akses mudah untuk mendukung perjalanan akademikmu.
        </p>

        <LoginIllustration style={{ width: '100%', maxWidth: 440, margin: '10px auto 0', position: 'relative', zIndex: 2 }} />

        <div className="auth-features">
          <span className="auth-chip"><CheckCircle2 size={14} /> Monitoring Real-time</span>
          <span className="auth-chip"><CheckCircle2 size={14} /> Early Warning</span>
          <span className="auth-chip"><CheckCircle2 size={14} /> Pendampingan Dosen Wali</span>
        </div>
      </div>

      {/* ---------- PANEL KANAN: FORM ---------- */}
      <div className="auth-right">
        <div className="auth-card">
          <h2>Masuk ke Akun</h2>
          <p className="auth-sub">Silakan login untuk melanjutkan ke dashboard Anda</p>

          {/* Pemilihan role */}
          <div className="role-pills">
            {Object.entries(roleMeta).map(([key, meta]) => (
              <button
                key={key}
                type="button"
                className={`role-pill ${role === key ? 'active' : ''}`}
                onClick={() => setRole(key)}
              >
                <meta.icon size={18} />
                {meta.label}
              </button>
            ))}
          </div>

          <form onSubmit={submit} noValidate>
            <div className="form-group">
              <label className="form-label" htmlFor="email">Email / NIM</label>
              <div className="input-wrap">
                <span className="input-icon"><Mail size={17} /></span>
                <input
                  id="email"
                  className={`input with-icon ${errors.email ? 'error' : ''}`}
                  placeholder={role === 'mahasiswa' ? 'Masukkan email atau NIM' : 'Masukkan email'}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="username"
                />
              </div>
              {errors.email && <div className="form-error"><Info size={13} /> {errors.email}</div>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="password">Password</label>
              <div className="input-wrap">
                <span className="input-icon"><Lock size={17} /></span>
                <input
                  id="password"
                  type={showPass ? 'text' : 'password'}
                  className={`input with-icon ${errors.password ? 'error' : ''}`}
                  placeholder="Masukkan password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="input-eye"
                  onClick={() => setShowPass((s) => !s)}
                  aria-label={showPass ? 'Sembunyikan password' : 'Tampilkan password'}
                >
                  {showPass ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {errors.password && <div className="form-error"><Info size={13} /> {errors.password}</div>}
            </div>

            <div className="auth-row-between">
              <label className="checkbox">
                <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
                Ingat saya
              </label>
              <button type="button" className="link" onClick={() => setForgotOpen(true)}>
                Lupa password?
              </button>
            </div>

            <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={loading}>
              {loading ? (
                <><Loader2 size={17} className="spin" /> Memproses...</>
              ) : (
                'Masuk'
              )}
            </button>
          </form>

          <div className="auth-divider">atau</div>

          <button className="btn btn-outline btn-lg btn-block" onClick={googleLogin}>
            <svg width="17" height="17" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15A11 11 0 0 0 2.18 7.06L5.84 9.9C6.71 7.3 9.14 5.38 12 5.38z" />
            </svg>
            Masuk dengan Google
          </button>

          <p className="auth-footer">
            Belum punya akun? <Link to="#" onClick={(e) => { e.preventDefault(); toast('info', 'Pendaftaran', 'Pendaftaran akun dibuka melalui admin institusi.') }}>Daftar di sini</Link>
          </p>

          {/* Hint akun demo */}
          <div className="demo-hint">
            <HelpCircle size={16} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 7, flexWrap: 'wrap' }}>
                <b>Mode demo</b> <DemoBadge />
              </div>
              <div style={{ marginTop: 3 }}>
                Klik salah satu akun di bawah untuk mengisi form otomatis, lalu tekan <b>Masuk</b>.
                <div className="demo-accounts">
                  {demoAccounts.map((acc) => (
                    <button type="button" key={acc.role} className="demo-acc" onClick={() => fillDemo(acc)}>
                      {acc.hint}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ---------- MODAL LUPA PASSWORD ---------- */}
      <Modal
        open={forgotOpen}
        onClose={() => { setForgotOpen(false); setForgotSent(false); setForgotEmail('') }}
        title="Lupa Password"
        footer={
          forgotSent ? (
            <button className="btn btn-primary" onClick={() => { setForgotOpen(false); setForgotSent(false); setForgotEmail('') }}>Mengerti</button>
          ) : (
            <>
              <button className="btn btn-outline" onClick={() => setForgotOpen(false)}>Batal</button>
              <button className="btn btn-primary" onClick={sendForgot}>Kirim Tautan Reset</button>
            </>
          )
        }
      >
        {forgotSent ? (
          <div style={{ paddingBottom: 10, textAlign: 'center' }}>
            <div className="confirm-icon success"><CheckCircle2 size={30} /></div>
            <p style={{ fontSize: 13.5, color: 'var(--text-body)', lineHeight: 1.7 }}>
              Tautan reset password (simulasi) telah dikirim ke <b>{forgotEmail}</b>.
              Silakan periksa kotak masuk email Anda.
            </p>
          </div>
        ) : (
          <div style={{ paddingBottom: 10 }}>
            <p style={{ fontSize: 13.5, color: 'var(--text-body)', marginBottom: 16, lineHeight: 1.7 }}>
              Masukkan email akun Anda. Kami akan mengirimkan tautan untuk mengatur ulang password.
            </p>
            <div className="form-group" style={{ marginBottom: 4 }}>
              <label className="form-label">Email Terdaftar</label>
              <div className="input-wrap">
                <span className="input-icon"><Mail size={17} /></span>
                <input
                  className="input with-icon"
                  placeholder="nama@email.com"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                />
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
