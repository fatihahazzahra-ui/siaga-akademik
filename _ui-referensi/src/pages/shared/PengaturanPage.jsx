import { useState } from 'react'
import {
  ShieldCheck, BellRing, KeyRound, Save, Lock, Eye, EyeOff, CheckCircle2,
  AlertTriangle, Palette, Globe,
} from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { Badge, PillTabs } from '../../components/common'

function strengthOf(pw) {
  let s = 0
  if (pw.length >= 6) s++
  if (/[A-Z]/.test(pw)) s++
  if (/[0-9]/.test(pw)) s++
  if (/[^A-Za-z0-9]/.test(pw)) s++
  return s
}

export default function PengaturanPage() {
  const { user, toast } = useApp()
  const [tab, setTab] = useState('keamanan')

  // ---- ganti password ----
  const [cur, setCur] = useState('')
  const [nw, setNw] = useState('')
  const [conf, setConf] = useState('')
  const [showCur, setShowCur] = useState(false)
  const [showNw, setShowNw] = useState(false)
  const [perr, setPerr] = useState({})

  const strength = strengthOf(nw)
  const strengthLabel = ['Sangat Lemah', 'Lemah', 'Sedang', 'Kuat', 'Sangat Kuat'][strength]
  const strengthColor = ['#E5484D', '#E5484D', '#F5A623', '#22A55B', '#22A55B'][strength]

  const savePassword = () => {
    const e = {}
    if (!cur) e.cur = 'Password saat ini wajib diisi.'
    if (!nw) e.nw = 'Password baru wajib diisi.'
    else if (nw.length < 8) e.nw = 'Password baru minimal 8 karakter.'
    else if (strength < 2) e.nw = 'Gunakan kombinasi huruf besar, kecil, dan angka.'
    if (conf !== nw) e.conf = 'Konfirmasi password tidak sama.'
    setPerr(e)
    if (Object.keys(e).length) return
    toast('success', 'Password diperbarui', 'Password akun Anda berhasil diganti (simulasi).')
    setCur(''); setNw(''); setConf('')
  }

  // ---- preferensi notifikasi ----
  const [prefs, setPrefs] = useState({
    nilai: true, tugas: true, warning: true, pendampingan: true, email: false, wa: false, ringkasan: true,
  })

  const prefRows = [
    { key: 'nilai', label: 'Nilai & Akademik', desc: 'Notifikasi saat nilai diumumkan atau data akademik diperbarui.' },
    { key: 'tugas', label: 'Tugas & Deadline', desc: 'Pengingat H-3 sebelum tenggat pengumpulan tugas.' },
    { key: 'warning', label: 'Early Warning', desc: 'Peringatan dini terkait IPK, kehadiran, atau nilai.' },
    { key: 'pendampingan', label: 'Pendampingan', desc: 'Konfirmasi jadwal konsultasi dan catatan dosen wali.' },
    { key: 'ringkasan', label: 'Ringkasan Mingguan', desc: 'Ringkasan perkembangan akademik setiap Senin pagi.' },
  ]

  const channelRows = [
    { key: 'email', label: 'Notifikasi Email', desc: 'Kirim salinan notifikasi penting ke email terdaftar.' },
    { key: 'wa', label: 'Notifikasi WhatsApp', desc: 'Kirim peringatan penting melalui WhatsApp (simulasi).' },
  ]

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Pengaturan</h1>
          <p className="page-sub">Kelola keamanan akun dan preferensi notifikasi Anda.</p>
        </div>
        <Badge variant="gold">DEMO</Badge>
      </div>

      <div className="flex mb-2">
        <PillTabs
          active={tab}
          onChange={setTab}
          tabs={[
            { id: 'keamanan', label: 'Keamanan', icon: KeyRound },
            { id: 'notifikasi', label: 'Notifikasi', icon: BellRing },
            { id: 'tampilan', label: 'Tampilan', icon: Palette },
          ]}
        />
      </div>

      {tab === 'keamanan' && (
        <div className="grid grid-5-7">
          <div className="card" style={{ textAlign: 'center' }}>
            <div style={{ width: 84, height: 84, margin: '6px auto 14px', borderRadius: 26, background: 'var(--info-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--blue-600)' }}>
              <ShieldCheck size={40} />
            </div>
            <h3 style={{ fontSize: 15.5 }}>Keamanan Akun</h3>
            <p className="text-small text-muted mt-1" style={{ lineHeight: 1.7 }}>
              Ganti password secara berkala dan pastikan kombinasi kata sandi yang kuat.
            </p>
            <div className="callout success mt-2" style={{ textAlign: 'left' }}>
              <CheckCircle2 size={18} className="c-icon" />
              <div className="text-small">Terakhir masuk: <b>10 Des 2026, 08.32 WIB</b></div>
            </div>
            <div className="callout info mt-1" style={{ textAlign: 'left' }}>
              <Globe size={18} className="c-icon" />
              <div className="text-small">Perangkat aktif: <b>Chrome · Windows</b></div>
            </div>
          </div>

          <div className="card">
            <div className="card-head">
              <div>
                <div className="card-title">Ganti Password</div>
                <div className="card-sub">Minimal 8 karakter dengan kombinasi huruf dan angka</div>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Password Saat Ini</label>
              <div className="input-wrap">
                <span className="input-icon"><Lock size={16} /></span>
                <input type={showCur ? 'text' : 'password'} className={`input with-icon ${perr.cur ? 'error' : ''}`} placeholder="Masukkan password saat ini" value={cur} onChange={(e) => setCur(e.target.value)} />
                <button type="button" className="input-eye" onClick={() => setShowCur((s) => !s)} aria-label="Tampilkan password">
                  {showCur ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {perr.cur && <div className="form-error"><AlertTriangle size={13} /> {perr.cur}</div>}
            </div>

            <div className="form-group">
              <label className="form-label">Password Baru</label>
              <div className="input-wrap">
                <span className="input-icon"><KeyRound size={16} /></span>
                <input type={showNw ? 'text' : 'password'} className={`input with-icon ${perr.nw ? 'error' : ''}`} placeholder="Masukkan password baru" value={nw} onChange={(e) => setNw(e.target.value)} />
                <button type="button" className="input-eye" onClick={() => setShowNw((s) => !s)} aria-label="Tampilkan password">
                  {showNw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {nw && (
                <div style={{ display: 'flex', gap: 6, marginTop: 8, alignItems: 'center' }}>
                  {[1, 2, 3, 4].map((i) => (
                    <span key={i} style={{ flex: 1, height: 5, borderRadius: 5, background: strength >= i ? strengthColor : '#E5EAF2' }} />
                  ))}
                  <span className="text-small" style={{ color: strengthColor, fontWeight: 600, minWidth: 82 }}>{strengthLabel}</span>
                </div>
              )}
              {perr.nw && <div className="form-error"><AlertTriangle size={13} /> {perr.nw}</div>}
            </div>

            <div className="form-group">
              <label className="form-label">Konfirmasi Password Baru</label>
              <div className="input-wrap">
                <span className="input-icon"><Lock size={16} /></span>
                <input type="password" className={`input with-icon ${perr.conf ? 'error' : ''}`} placeholder="Ulangi password baru" value={conf} onChange={(e) => setConf(e.target.value)} />
              </div>
              {perr.conf && <div className="form-error"><AlertTriangle size={13} /> {perr.conf}</div>}
            </div>

            <button className="btn btn-primary" onClick={savePassword}><Save size={15} /> Simpan Password</button>
          </div>
        </div>
      )}

      {tab === 'notifikasi' && (
        <div className="grid grid-2">
          <div className="card">
            <div className="card-head">
              <div>
                <div className="card-title">Jenis Notifikasi</div>
                <div className="card-sub">Pilih notifikasi yang ingin Anda terima</div>
              </div>
            </div>
            {prefRows.map((p) => (
              <div className="settings-row" key={p.key}>
                <div>
                  <div className="s-label">{p.label}</div>
                  <div className="s-desc">{p.desc}</div>
                </div>
                <label className="toggle">
                  <input type="checkbox" checked={prefs[p.key]} onChange={(e) => setPrefs({ ...prefs, [p.key]: e.target.checked })} />
                  <span className="toggle-track" />
                </label>
              </div>
            ))}
          </div>

          <div className="card">
            <div className="card-head">
              <div>
                <div className="card-title">Saluran Pengiriman</div>
                <div className="card-sub">Ke mana notifikasi dikirim</div>
              </div>
            </div>
            {channelRows.map((p) => (
              <div className="settings-row" key={p.key}>
                <div>
                  <div className="s-label">{p.label}</div>
                  <div className="s-desc">{p.desc}</div>
                </div>
                <label className="toggle">
                  <input type="checkbox" checked={prefs[p.key]} onChange={(e) => setPrefs({ ...prefs, [p.key]: e.target.checked })} />
                  <span className="toggle-track" />
                </label>
              </div>
            ))}
            <div className="callout info mt-2">
              <BellRing size={18} className="c-icon" />
              <div className="text-small">Preferensi tersimpan otomatis pada sesi demo ini.</div>
            </div>
          </div>
        </div>
      )}

      {tab === 'tampilan' && (
        <div className="card" style={{ maxWidth: 720 }}>
          <div className="card-head">
            <div>
              <div className="card-title">Preferensi Tampilan</div>
              <div className="card-sub">Sesuaikan pengalaman penggunaan sesuai kebutuhan</div>
            </div>
          </div>
          <div className="settings-row">
            <div>
              <div className="s-label">Mode Terang</div>
              <div className="s-desc">SIAGA Akademik dirancang optimal dalam mode terang yang bersih dan akademis.</div>
            </div>
            <label className="toggle"><input type="checkbox" checked disabled /><span className="toggle-track" /></label>
          </div>
          <div className="settings-row">
            <div>
              <div className="s-label">Sidebar Ringkas</div>
              <div className="s-desc">Sembunyikan label menu sidebar untuk tampilan yang lebih luas.</div>
            </div>
            <label className="toggle"><input type="checkbox" checked disabled /><span className="toggle-track" /></label>
          </div>
          <div className="settings-row">
            <div>
              <div className="s-label">Animasi Transisi</div>
              <div className="s-desc">Aktifkan animasi halus saat berpindah halaman.</div>
            </div>
            <label className="toggle"><input type="checkbox" defaultChecked disabled /><span className="toggle-track" /></label>
          </div>
          <div className="callout warning mt-2">
            <AlertTriangle size={18} className="c-icon" />
            <div className="text-small">Pengaturan tampilan lain akan tersedia pada versi berikutnya.</div>
          </div>
        </div>
      )}
    </div>
  )
}
