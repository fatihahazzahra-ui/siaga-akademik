import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle, CheckCircle2, CalendarPlus, ArrowRight, ShieldCheck, Info,
} from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { Badge, PillTabs, Avatar, Modal, ConfirmDialog, EmptyState } from '../../components/common'
import {
  getEarlyWarnings,
  getStudentEarlyWarnings,
  scheduleKonsultasi,
  updateEarlyWarningStatus,
} from '../../services/dataService'
import { WarningIllustration } from '../../components/illustrations'

const prioVariant = { Tinggi: 'danger', Sedang: 'warning', Rendah: 'info' }
const statusVariantMap = {
  'Belum Ditindaklanjuti': 'danger',
  'Diproses': 'warning',
  'Selesai': 'success',
  'Dipantau': 'info',
}

// ============================================================
// VIEW MAHASISWA — peringatan personal
// ============================================================
function StudentEarlyWarning() {
  const [warnings, setWarnings] = useState([])

  useEffect(() => {
    let active = true
    getStudentEarlyWarnings().then((rows) => {
      if (active) setWarnings(rows || [])
    })
    return () => { active = false }
  }, [])

  const w = warnings[0]
  if (!w) return null
  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Early Warning System</h1>
          <p className="page-sub">Peringatan dini untuk mendeteksi potensi kendala akademik Anda.</p>
        </div>
        <Badge variant="success" icon={<ShieldCheck size={12} />}>Status keseluruhan: Aman</Badge>
      </div>

      <div className="grid grid-7-5">
        <div className="card" style={{ display: 'flex', gap: 22, alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: 260 }}>
            <div className="flex mb-1" style={{ gap: 12 }}>
              <span className="stat-icon red" style={{ width: 48, height: 48, borderRadius: 15 }}>
                <AlertTriangle size={24} />
              </span>
              <div>
                <div style={{ fontWeight: 800, fontSize: 16, color: 'var(--danger)' }}>Perhatian!</div>
                <div className="text-small text-muted">Kategori {w.kategori} · Prioritas {w.prioritas} · {w.tanggal}</div>
              </div>
            </div>
            <p style={{ fontSize: 13.5, color: 'var(--text-body)', lineHeight: 1.75, margin: '6px 0 12px' }}>{w.alasan}</p>
            <div className="flex" style={{ gap: 10, flexWrap: 'wrap' }}>
              <Badge variant="info">Mata Kuliah: {w.mataKuliah}</Badge>
              <Badge variant={prioVariant[w.prioritas]}>Prioritas {w.prioritas}</Badge>
              <Badge variant={statusVariantMap[w.status]}>{w.status}</Badge>
            </div>
          </div>
          <WarningIllustration style={{ width: 240, flex: 'none' }} />
        </div>

        <div className="card">
          <div className="card-head">
            <div className="card-title">Rekomendasi Kami</div>
          </div>
          <div className="reco-list">
            {w.rekomendasi.map((r) => (
              <div className="reco-item" key={r}>
                <span className="r-check"><CheckCircle2 size={13} /></span>
                <span>{r}</span>
              </div>
            ))}
          </div>
          <div className="flex mt-2" style={{ gap: 10, flexWrap: 'wrap' }}>
            <Link to="/app/pendampingan" className="btn btn-primary btn-sm">Ajukan Konsultasi <ArrowRight size={14} /></Link>
            <Link to="/app/laporan" className="btn btn-outline btn-sm">Laporkan Kendala</Link>
          </div>
        </div>
      </div>

      <div className="card mt-2">
        <div className="card-head">
          <div>
            <div className="card-title">Indikator Lainnya</div>
            <div className="card-sub">Pemantauan otomatis sistem pada periode berjalan</div>
          </div>
        </div>
        <div className="table-wrap">
          <table className="table" style={{ minWidth: 520 }}>
            <thead>
              <tr><th>Indikator</th><th>Kondisi</th><th>Peringatan</th></tr>
            </thead>
            <tbody>
              <tr>
                <td className="cell-strong">IPK & IPS</td>
                <td>IPK 3.79 · IPS 3.82 (stabil meningkat)</td>
                <td><Badge variant="success">Tidak ada</Badge></td>
              </tr>
              <tr>
                <td className="cell-strong">Nilai Mata Kuliah</td>
                <td>Semua mata kuliah lulus (terendah B+)</td>
                <td><Badge variant="success">Tidak ada</Badge></td>
              </tr>
              <tr>
                <td className="cell-strong">Kehadiran</td>
                <td>Rata-rata 96% · Sistem Operasi 78%</td>
                <td><Badge variant="warning">1 peringatan rendah</Badge></td>
              </tr>
              <tr>
                <td className="cell-strong">Tugas & Deadline</td>
                <td>2 tugas belum dikerjakan (deadline ≥ 12 Des)</td>
                <td><Badge variant="success">Tidak ada</Badge></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

// ============================================================
// VIEW DOSEN / ADMIN — daftar mahasiswa perlu perhatian
// ============================================================
function LecturerEarlyWarning() {
  const { user, toast } = useApp()
  const [tab, setTab] = useState('aktif')
  const [items, setItems] = useState([])
  const [detail, setDetail] = useState(null)
  const [confirmSelesai, setConfirmSelesai] = useState(null)
  const [ajukanOpen, setAjukanOpen] = useState(false)

  useEffect(() => {
    let active = true
    getEarlyWarnings().then((rows) => {
      if (active) setItems(rows || [])
    })
    return () => { active = false }
  }, [])

  const aktif = items.filter((i) => i.status !== 'Selesai')
  const selesai = items.filter((i) => i.status === 'Selesai')
  const shown = tab === 'aktif' ? aktif : selesai

  const tandaiDiproses = async (id) => {
    await updateEarlyWarningStatus(id, 'Diproses')
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, status: 'Diproses' } : i)))
    toast('success', 'Status diperbarui', 'Laporan peringatan ditandai sedang diproses.')
  }

  const tandaiSelesai = async () => {
    const id = confirmSelesai
    await updateEarlyWarningStatus(id, 'Selesai')
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, status: 'Selesai' } : i)))
    setConfirmSelesai(null)
    setDetail(null)
    toast('success', 'Tindak lanjut selesai', 'Peringatan ditutup dan tercatat di riwayat pemantauan.')
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Early Warning System</h1>
          <p className="page-sub">
            {user.role === 'dosen' ? 'Deteksi dini mahasiswa bimbingan yang memerlukan perhatian.' : 'Pemantauan peringatan akademik lintas program studi.'}
          </p>
        </div>
        <div className="page-header-actions">
          <Badge variant="danger">{aktif.length} belum ditindaklanjuti</Badge>
          <Badge variant="gold">DEMO</Badge>
        </div>
      </div>

      <div className="grid grid-4 mb-2">
        <div className="stat-card"><div><div className="stat-label">Peringatan Aktif</div><div className="stat-value">{aktif.length}</div></div><div className="stat-icon red"><AlertTriangle size={25} /></div></div>
        <div className="stat-card"><div><div className="stat-label">Prioritas Tinggi</div><div className="stat-value">{aktif.filter((i) => i.prioritas === 'Tinggi').length}</div></div><div className="stat-icon gold"><AlertTriangle size={25} /></div></div>
        <div className="stat-card"><div><div className="stat-label">Sedang Diproses</div><div className="stat-value">{aktif.filter((i) => i.status === 'Diproses').length}</div></div><div className="stat-icon blue"><Info size={25} /></div></div>
        <div className="stat-card"><div><div className="stat-label">Selesai Ditangani</div><div className="stat-value">{selesai.length}</div></div><div className="stat-icon green"><CheckCircle2 size={25} /></div></div>
      </div>

      <div className="flex mb-2">
        <PillTabs
          active={tab}
          onChange={setTab}
          tabs={[
            { id: 'aktif', label: 'Aktif', count: aktif.length, icon: AlertTriangle },
            { id: 'selesai', label: 'Selesai', count: selesai.length, icon: CheckCircle2 },
          ]}
        />
      </div>

      {shown.length === 0 ? (
        <div className="card">
          <EmptyState icon={CheckCircle2} title="Tidak ada peringatan" desc="Semua peringatan pada kategori ini telah ditangani." />
        </div>
      ) : (
        <div className="notif-list">
          {shown.map((w) => (
            <div key={w.id} className="card" style={{ padding: '18px 20px' }}>
              <div className="flex-between" style={{ alignItems: 'flex-start', flexWrap: 'wrap', gap: 14 }}>
                <div className="flex" style={{ alignItems: 'flex-start', gap: 13, minWidth: 260, flex: 1 }}>
                  <span className={`stat-icon ${w.prioritas === 'Tinggi' ? 'red' : w.prioritas === 'Sedang' ? 'gold' : 'blue'}`} style={{ width: 46, height: 46, borderRadius: 14 }}>
                    <AlertTriangle size={22} />
                  </span>
                  <div style={{ minWidth: 0 }}>
                    <div className="flex" style={{ gap: 9, flexWrap: 'wrap' }}>
                      <b style={{ fontSize: 14, color: 'var(--navy-800)' }}>{w.nama}</b>
                      <Badge variant={prioVariant[w.prioritas]}>Prioritas {w.prioritas}</Badge>
                      <Badge variant="neutral">{w.kategori}</Badge>
                      <Badge variant={statusVariantMap[w.status]}>{w.status}</Badge>
                    </div>
                    <div className="text-small mt-1" style={{ color: 'var(--text-body)', lineHeight: 1.65 }}>{w.alasan}</div>
                    <div className="text-small text-muted mt-1">NIM {w.nim} · Peringatan: {w.tanggal}</div>
                  </div>
                </div>
                <div className="flex" style={{ gap: 8, flexWrap: 'wrap' }}>
                  <button className="btn btn-outline btn-xs" onClick={() => setDetail(w)}>Lihat Detail</button>
                  {w.status === 'Belum Ditindaklanjuti' && (
                    <button className="btn btn-secondary btn-xs" onClick={() => tandaiDiproses(w.id)}>Tandai Diproses</button>
                  )}
                  {w.status === 'Diproses' && (
                    <button className="btn btn-accent btn-xs" onClick={() => setConfirmSelesai(w.id)}>Tandai Selesai</button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ---------- Modal detail ---------- */}
      <Modal open={!!detail} onClose={() => setDetail(null)} title={`Detail Peringatan — ${detail?.nama || ''}`} size="lg"
        footer={
          <>
            <button className="btn btn-outline" onClick={() => setDetail(null)}>Tutup</button>
            {detail?.status !== 'Selesai' && (
              <>
                <button className="btn btn-secondary" onClick={() => { setAjukanOpen(true) }}>
                  <CalendarPlus size={15} /> Jadwalkan Konsultasi
                </button>
                <button className="btn btn-primary" onClick={() => setConfirmSelesai(detail.id)}>Tandai Selesai</button>
              </>
            )}
          </>
        }
      >
        {detail && (
          <div>
            <div className="flex mb-2" style={{ gap: 13 }}>
              <Avatar name={detail.nama} size="md" />
              <div>
                <b style={{ color: 'var(--navy-800)' }}>{detail.nama}</b>
                <div className="text-small text-muted">NIM {detail.nim} · Teknik Informatika</div>
              </div>
              <div style={{ marginLeft: 'auto', textAlign: 'right' }}>
                <Badge variant={prioVariant[detail.prioritas]}>Prioritas {detail.prioritas}</Badge>
                <div className="text-small text-muted mt-1">{detail.tanggal}</div>
              </div>
            </div>
            <div className="detail-list card" style={{ padding: '6px 16px', marginBottom: 14 }}>
              <div className="detail-row"><span className="d-label">Kategori</span><span className="d-value">{detail.kategori}</span></div>
              <div className="detail-row"><span className="d-label">Alasan Peringatan</span><span className="d-value" style={{ maxWidth: 340, fontWeight: 500 }}>{detail.alasan}</span></div>
              <div className="detail-row"><span className="d-label">Status Tindak Lanjut</span><span className="d-value"><Badge variant={statusVariantMap[detail.status]}>{detail.status}</Badge></span></div>
            </div>
            <div className="callout info" style={{ marginBottom: 4 }}>
              <Info size={19} className="c-icon" />
              <div><b>Rekomendasi penanganan:</b> {detail.rekomendasi}</div>
            </div>
          </div>
        )}
      </Modal>

      {/* ---------- Modal ajukan konsultasi ---------- */}
      <AjukanKonsultasiModal open={ajukanOpen} onClose={() => setAjukanOpen(false)} nama={detail?.nama} />

      <ConfirmDialog
        open={!!confirmSelesai}
        onClose={() => setConfirmSelesai(null)}
        onConfirm={tandaiSelesai}
        title="Tandai Selesai?"
        message="Peringatan akan ditutup dan dipindahkan ke daftar Selesai. Riwayat tindak lanjut tetap tercatat."
        confirmLabel="Ya, Tandai Selesai"
      />
    </div>
  )
}

// Modal ajukan jadwal konsultasi (dipakai dosen)
export function AjukanKonsultasiModal({ open, onClose, nama }) {
  const { toast } = useApp()
  const [tanggal, setTanggal] = useState('')
  const [jam, setJam] = useState('10.00 – 11.00')
  const [topik, setTopik] = useState('')
  const [via, setVia] = useState('Tatap Muka')
  const [err, setErr] = useState({})

  const submit = async () => {
    const e = {}
    if (!tanggal) e.tanggal = 'Tanggal wajib dipilih.'
    if (!topik.trim()) e.topik = 'Topik konsultasi wajib diisi.'
    setErr(e)
    if (Object.keys(e).length) return
    await scheduleKonsultasi({ nama, tanggal, jam, topik: topik.trim(), via })
    toast('success', 'Konsultasi dijadwalkan', `Jadwal dengan ${nama || 'mahasiswa'} pada ${tanggal}, ${jam} (${via}) berhasil dibuat.`)
    onClose()
    setTanggal('')
    setTopik('')
  }

  return (
    <Modal open={open} onClose={onClose} title="Jadwalkan Konsultasi"
      footer={<><button className="btn btn-outline" onClick={onClose}>Batal</button><button className="btn btn-primary" onClick={submit}>Jadwalkan</button></>}
    >
      <div className="form-group">
        <label className="form-label">Mahasiswa</label>
        <input className="input" value={nama || ''} disabled />
      </div>
      <div className="grid grid-2" style={{ gap: 12 }}>
        <div className="form-group">
          <label className="form-label">Tanggal <span className="req">*</span></label>
          <input type="date" className={`input ${err.tanggal ? 'error' : ''}`} value={tanggal} onChange={(e) => setTanggal(e.target.value)} />
          {err.tanggal && <div className="form-error"><AlertTriangle size={13} /> {err.tanggal}</div>}
        </div>
        <div className="form-group">
          <label className="form-label">Jam</label>
          <select className="input select" value={jam} onChange={(e) => setJam(e.target.value)}>
            <option>09.00 – 10.00</option>
            <option>10.00 – 11.00</option>
            <option>13.00 – 14.00</option>
            <option>14.00 – 15.00</option>
          </select>
        </div>
      </div>
      <div className="form-group">
        <label className="form-label">Metode</label>
        <select className="input select" value={via} onChange={(e) => setVia(e.target.value)}>
          <option>Tatap Muka</option>
          <option>Daring</option>
        </select>
      </div>
      <div className="form-group">
        <label className="form-label">Topik Konsultasi <span className="req">*</span></label>
        <input className={`input ${err.topik ? 'error' : ''}`} placeholder="cth. Evaluasi IPK & rencana perbaikan" value={topik} onChange={(e) => setTopik(e.target.value)} />
        {err.topik && <div className="form-error"><AlertTriangle size={13} /> {err.topik}</div>}
      </div>
    </Modal>
  )
}

export default function EarlyWarningPage() {
  const { user } = useApp()
  return user.role === 'mahasiswa' ? <StudentEarlyWarning /> : <LecturerEarlyWarning />
}
