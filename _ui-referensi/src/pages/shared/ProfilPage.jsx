import { useState } from 'react'
import {
  Mail, Phone, IdCard, GraduationCap, UserRound, Building2, ShieldCheck,
  Camera, PencilLine, Save, AlertTriangle,
} from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { Badge, Avatar, DemoBadge, Modal } from '../../components/common'

export default function ProfilPage() {
  const { user, updateUser, toast } = useApp()
  const [editOpen, setEditOpen] = useState(false)
  const [form, setForm] = useState({ name: user.name, email: user.email, phone: user.phone })
  const [err, setErr] = useState({})

  const isMhs = user.role === 'mahasiswa'
  const isDosen = user.role === 'dosen'

  const openEdit = () => {
    setForm({ name: user.name, email: user.email, phone: user.phone })
    setErr({})
    setEditOpen(true)
  }

  const saveEdit = () => {
    const e = {}
    if (!form.name.trim()) e.name = 'Nama wajib diisi.'
    if (!form.email.trim()) e.email = 'Email wajib diisi.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Format email tidak valid.'
    if (form.phone && !/^[0-9+\-\s()]{8,17}$/.test(form.phone)) e.phone = 'Nomor telepon tidak valid.'
    setErr(e)
    if (Object.keys(e).length) return
    updateUser({ name: form.name.trim(), email: form.email.trim(), phone: form.phone })
    setEditOpen(false)
    toast('success', 'Profil diperbarui', 'Perubahan informasi akun telah disimpan.')
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Profil Saya</h1>
          <p className="page-sub">Kelola informasi akun Anda.</p>
        </div>
        <DemoBadge />
      </div>

      {/* Banner profil */}
      <div className="profile-banner mb-2">
        <div className="flex" style={{ gap: 20, alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative' }}>
            <Avatar name={user.name} size="xl" ring />
            <button
              className="btn btn-gold btn-xs"
              style={{ position: 'absolute', right: -6, bottom: -6, padding: 7, borderRadius: 12 }}
              onClick={() => toast('info', 'Ubah foto', 'Unggah foto profil hanya simulasi pada mode demo.')}
              aria-label="Ubah foto profil"
            >
              <Camera size={14} />
            </button>
          </div>
          <div className="pb-info">
            <div className="pb-name">{user.name}</div>
            <div className="pb-sub">
              {isMhs ? `NIM ${user.nim}` : isDosen ? `NIP ${user.nip}` : user.email} · {user.roleLabel}
            </div>
            <div className="flex mt-1" style={{ gap: 8 }}>
              <Badge variant="info">{user.roleLabel}</Badge>
              {user.prodi && <Badge variant="neutral">{user.prodi}</Badge>}
              {isMhs && <Badge variant="gold">Angkatan {user.angkatan}</Badge>}
            </div>
          </div>
        </div>
        <div className="pb-actions">
          <button className="btn btn-gold btn-sm" onClick={openEdit}>
            <PencilLine size={15} /> Ubah Profil
          </button>
        </div>
      </div>

      <div className="grid grid-7-5">
        {/* Informasi akun */}
        <div className="card">
          <div className="card-head">
            <div className="card-title">Informasi Akun</div>
          </div>
          <div className="detail-list">
            <div className="detail-row">
              <span className="d-label"><IdCard size={16} /> Nama Lengkap</span>
              <span className="d-value">{user.name}</span>
            </div>
            <div className="detail-row">
              <span className="d-label"><UserRound size={16} /> {isMhs ? 'NIM' : isDosen ? 'NIP' : 'ID Pengguna'}</span>
              <span className="d-value">{isMhs ? user.nim : isDosen ? user.nip : user.id.toUpperCase()}</span>
            </div>
            <div className="detail-row">
              <span className="d-label"><Mail size={16} /> Email</span>
              <span className="d-value">{user.email}</span>
            </div>
            <div className="detail-row">
              <span className="d-label"><Phone size={16} /> Telepon</span>
              <span className="d-value">{user.phone}</span>
            </div>
            <div className="detail-row">
              <span className="d-label"><ShieldCheck size={16} /> Peran</span>
              <span className="d-value">{user.roleLabel}</span>
            </div>
            {user.prodi && (
              <div className="detail-row">
                <span className="d-label"><Building2 size={16} /> Program Studi</span>
                <span className="d-value">{user.prodi}</span>
              </div>
            )}
            {user.jabatan && (
              <div className="detail-row">
                <span className="d-label"><GraduationCap size={16} /> Jabatan</span>
                <span className="d-value">{user.jabatan}</span>
              </div>
            )}
            {isMhs && (
              <>
                <div className="detail-row">
                  <span className="d-label"><GraduationCap size={16} /> Angkatan</span>
                  <span className="d-value">{user.angkatan}</span>
                </div>
                <div className="detail-row">
                  <span className="d-label"><UserRound size={16} /> Dosen Wali</span>
                  <span className="d-value">{user.dosenWali}</span>
                </div>
              </>
            )}
            {isDosen && (
              <>
                <div className="detail-row">
                  <span className="d-label"><Building2 size={16} /> Ruang Kerja</span>
                  <span className="d-value">{user.office}</span>
                </div>
                <div className="detail-row">
                  <span className="d-label"><GraduationCap size={16} /> Jam Konsultasi</span>
                  <span className="d-value">{user.jamKonsultasi}</span>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Ringkasan akademik (mahasiswa) / statistik */}
        <div className="card">
          {isMhs ? (
            <>
              <div className="card-head"><div className="card-title">Ringkasan Akademik</div></div>
              <div className="detail-list">
                <div className="detail-row"><span className="d-label">IPK</span><span className="d-value">{user.ipk.toFixed(2)}</span></div>
                <div className="detail-row"><span className="d-label">IPS</span><span className="d-value">{user.ips.toFixed(2)}</span></div>
                <div className="detail-row"><span className="d-label">SKS Ditempuh</span><span className="d-value">{user.sksTempuh} / {user.sksTotal}</span></div>
                <div className="detail-row"><span className="d-label">Kehadiran</span><span className="d-value">{user.kehadiran}%</span></div>
                <div className="detail-row"><span className="d-label">Status</span><span className="d-value" style={{ color: 'var(--success)' }}>{user.status}</span></div>
              </div>
              <div className="callout success mt-2">
                <ShieldCheck size={18} className="c-icon" />
                <div className="text-small">Status akademik <b>Aman</b> — pertahankan konsistensi belajar Anda.</div>
              </div>
            </>
          ) : isDosen ? (
            <>
              <div className="card-head"><div className="card-title">Statistik Bimbingan</div></div>
              <div className="detail-list">
                <div className="detail-row"><span className="d-label">Total Mahasiswa</span><span className="d-value">{user.totalMahasiswa}</span></div>
                <div className="detail-row"><span className="d-label">Dalam Perhatian</span><span className="d-value" style={{ color: 'var(--warning)' }}>{user.dalamPerhatian}</span></div>
                <div className="detail-row"><span className="d-label">Laporan Kendala</span><span className="d-value">{user.laporanKendala}</span></div>
              </div>
            </>
          ) : user.role === 'orangtua' ? (
            <>
              <div className="card-head"><div className="card-title">Mahasiswa Terhubung</div></div>
              <div className="flex" style={{ gap: 13, alignItems: 'center' }}>
                <Avatar name={user.anak.name} size="lg" />
                <div>
                  <b style={{ color: 'var(--navy-800)' }}>{user.anak.name}</b>
                  <div className="text-small text-muted">NIM {user.anak.nim} · {user.anak.prodi}</div>
                </div>
              </div>
              <div className="detail-list mt-1">
                <div className="detail-row"><span className="d-label">IPK</span><span className="d-value">{user.anak.ipk.toFixed(2)}</span></div>
                <div className="detail-row"><span className="d-label">Kehadiran</span><span className="d-value">{user.anak.kehadiran}%</span></div>
                <div className="detail-row"><span className="d-label">Status</span><span className="d-value" style={{ color: 'var(--success)' }}>{user.anak.status}</span></div>
              </div>
            </>
          ) : (
            <>
              <div className="card-head"><div className="card-title">Statistik Sistem</div></div>
              <div className="detail-list">
                <div className="detail-row"><span className="d-label">Total Mahasiswa</span><span className="d-value">{user.totalMahasiswa.toLocaleString('id-ID')}</span></div>
                <div className="detail-row"><span className="d-label">Total Dosen</span><span className="d-value">{user.totalDosen}</span></div>
                <div className="detail-row"><span className="d-label">Total Orang Tua</span><span className="d-value">{user.totalOrangTua.toLocaleString('id-ID')}</span></div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Modal edit profil */}
      <Modal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Ubah Profil"
        footer={
          <>
            <button className="btn btn-outline" onClick={() => setEditOpen(false)}>Batal</button>
            <button className="btn btn-primary" onClick={saveEdit}><Save size={15} /> Simpan Perubahan</button>
          </>
        }
      >
        <div className="form-group">
          <label className="form-label">Nama Lengkap <span className="req">*</span></label>
          <input className={`input ${err.name ? 'error' : ''}`} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          {err.name && <div className="form-error"><AlertTriangle size={13} /> {err.name}</div>}
        </div>
        <div className="form-group">
          <label className="form-label">Email <span className="req">*</span></label>
          <input className={`input ${err.email ? 'error' : ''}`} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          {err.email && <div className="form-error"><AlertTriangle size={13} /> {err.email}</div>}
        </div>
        <div className="form-group">
          <label className="form-label">Nomor Telepon</label>
          <input className={`input ${err.phone ? 'error' : ''}`} placeholder="08xx-xxxx-xxxx" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          {err.phone && <div className="form-error"><AlertTriangle size={13} /> {err.phone}</div>}
          <div className="form-help">Contoh: 0812-3456-7890</div>
        </div>
        <div className="callout info">
          <ShieldCheck size={18} className="c-icon" />
          <div className="text-small">Perubahan nama akan langsung tampil di seluruh halaman (data simulasi).</div>
        </div>
      </Modal>
    </div>
  )
}
