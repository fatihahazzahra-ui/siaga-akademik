import { useEffect, useMemo, useState } from 'react'
import {
  FileWarning, Send, CheckCircle2, Clock, XCircle, Eye, AlertTriangle, Paperclip,
} from 'lucide-react'
import { useApp } from '../../context/AppContext'
import {
  Badge, UploadZone, PillTabs, EmptyState, Modal, Avatar, statusVariant,
} from '../../components/common'
import {
  createStudentLaporan,
  getIncomingLaporan,
  getLaporanCategories,
  getStudentLaporan,
  isApiMode,
  updateLaporanStatus,
} from '../../services/dataService'
import { StudyIllustration } from '../../components/illustrations'

const lapVariant = {
  'Menunggu': 'warning',
  'Diproses': 'info',
  'Selesai': 'success',
  'Ditolak': 'danger',
}

// ============================================================
// VIEW MAHASISWA — form + riwayat
// ============================================================
function StudentLaporan() {
  const { user, toast, addNotif } = useApp()
  const [kategori, setKategori] = useState('')
  const [judul, setJudul] = useState('')
  const [deskripsi, setDeskripsi] = useState('')
  const [file, setFile] = useState(null)
  const [errors, setErrors] = useState({})
  const [sending, setSending] = useState(false)
  const [riwayat, setRiwayat] = useState([])
  const [categories, setCategories] = useState([])
  const [detail, setDetail] = useState(null)

  useEffect(() => {
    let active = true
    Promise.all([getStudentLaporan(), getLaporanCategories()]).then(([rows, cats]) => {
      if (!active) return
      setRiwayat(rows || [])
      setCategories(cats || [])
    })
    return () => { active = false }
  }, [])

  const submit = async (e) => {
    e.preventDefault()
    const err = {}
    if (!kategori) err.kategori = 'Pilih kategori kendala.'
    if (!judul.trim()) err.judul = 'Judul wajib diisi.'
    if (!deskripsi.trim() || deskripsi.trim().length < 20) err.deskripsi = 'Deskripsi minimal 20 karakter agar mudah ditindaklanjuti.'
    setErrors(err)
    if (Object.keys(err).length) return

    setSending(true)
    try {
      if (!isApiMode()) {
        await new Promise((resolve) => setTimeout(resolve, 900))
      }
      const newLaporan = await createStudentLaporan({
        judul: judul.trim(),
        kategori,
        deskripsi: deskripsi.trim(),
        file,
        existingCount: riwayat.length,
      })
      setRiwayat((prev) => [newLaporan, ...prev])
      addNotif('mahasiswa', {
        kategori: 'Laporan', icon: 'doc', color: 'gold',
        title: 'Laporan terkirim',
        desc: `Laporan kendala "${newLaporan.judul}" berhasil dikirim dan menunggu tindak lanjut.`,
        time: 'Baru saja',
      })
      addNotif('dosen', {
        kategori: 'Laporan', icon: 'doc', color: 'gold',
        title: 'Laporan kendala baru',
        desc: `${user.name} mengirim laporan kendala kategori ${kategori}.`,
        time: 'Baru saja',
      })
      toast('success', 'Laporan terkirim', `Kendala Anda telah dicatat dengan nomor ${newLaporan.id}.`)
      setKategori('')
      setJudul('')
      setDeskripsi('')
      setFile(null)
      setErrors({})
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Laporan Kendala</h1>
          <p className="page-sub">Sampaikan kendala yang Anda alami selama perkuliahan.</p>
        </div>
        <Badge variant="gold">DEMO</Badge>
      </div>

      <div className="grid grid-5-7">
        {/* Ilustrasi + info */}
        <div>
          <div className="card" style={{ textAlign: 'center', padding: 18 }}>
            <StudyIllustration style={{ width: '100%', maxWidth: 300, margin: '0 auto' }} />
          </div>
          <div className="callout info mt-2">
            <CheckCircle2 size={19} className="c-icon" />
            <div className="text-small">
              Laporan akan diteruskan ke <b>{user.dosenWali}</b> dan ditindaklanjuti maksimal 3 hari kerja. Anda dapat memantau statusnya di riwayat.
            </div>
          </div>
        </div>

        {/* Form */}
        <div className="card">
          <div className="card-head">
            <div>
              <div className="card-title"><FileWarning size={18} /> Ajukan Laporan Baru</div>
              <div className="card-sub">Semua kolom bertanda * wajib diisi</div>
            </div>
          </div>

          <form onSubmit={submit} noValidate>
            <div className="form-group">
              <label className="form-label">Kategori Kendala <span className="req">*</span></label>
              <select
                className={`input select ${errors.kategori ? 'error' : ''}`}
                value={kategori}
                onChange={(e) => setKategori(e.target.value)}
              >
                <option value="">Pilih kategori kendala</option>
                {categories.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              {errors.kategori && <div className="form-error"><AlertTriangle size={13} /> {errors.kategori}</div>}
            </div>

            <div className="form-group">
              <label className="form-label">Judul Singkat <span className="req">*</span></label>
              <input
                className={`input ${errors.judul ? 'error' : ''}`}
                placeholder="cth. Kesulitan materi praktikum"
                value={judul}
                onChange={(e) => setJudul(e.target.value)}
              />
              {errors.judul && <div className="form-error"><AlertTriangle size={13} /> {errors.judul}</div>}
            </div>

            <div className="form-group">
              <label className="form-label">Deskripsi Kendala <span className="req">*</span></label>
              <textarea
                className={`input ${errors.deskripsi ? 'error' : ''}`}
                placeholder="Ceritakan kendala Anda secara rinci..."
                value={deskripsi}
                onChange={(e) => setDeskripsi(e.target.value)}
              />
              <div className={`form-help ${errors.deskripsi ? '' : ''}`}>{deskripsi.trim().length}/20 karakter minimum</div>
              {errors.deskripsi && <div className="form-error"><AlertTriangle size={13} /> {errors.deskripsi}</div>}
            </div>

            <div className="form-group">
              <label className="form-label">Unggah Lampiran <span className="text-muted" style={{ fontWeight: 400 }}>(opsional)</span></label>
              <UploadZone file={file} onPick={setFile} onClear={() => setFile(null)} />
            </div>

            <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={sending}>
              {sending ? 'Mengirim...' : <><Send size={16} /> Kirim Laporan</>}
            </button>
          </form>
        </div>
      </div>

      {/* Riwayat */}
      <div className="card mt-2">
        <div className="card-head">
          <div>
            <div className="card-title">Riwayat Laporan</div>
            <div className="card-sub">{riwayat.length} laporan tercatat</div>
          </div>
        </div>
        <div className="table-wrap">
          <table className="table" style={{ minWidth: 640 }}>
            <thead>
              <tr><th>No. Laporan</th><th>Judul</th><th>Kategori</th><th>Tanggal</th><th>Status</th><th></th></tr>
            </thead>
            <tbody>
              {riwayat.map((r) => (
                <tr key={r.id}>
                  <td className="cell-strong">{r.id}</td>
                  <td>{r.judul}</td>
                  <td><Badge variant="neutral">{r.kategori}</Badge></td>
                  <td>{r.tanggal}</td>
                  <td><Badge variant={lapVariant[r.status]}>{r.status}</Badge></td>
                  <td><button className="btn btn-secondary btn-xs" onClick={() => setDetail(r)}><Eye size={13} /> Detail</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={!!detail} onClose={() => setDetail(null)} title={`Detail ${detail?.id || ''}`}
        footer={<button className="btn btn-outline" onClick={() => setDetail(null)}>Tutup</button>}
      >
        {detail && (
          <div>
            <div className="flex mb-2" style={{ gap: 9, flexWrap: 'wrap' }}>
              <Badge variant={lapVariant[detail.status]}>{detail.status}</Badge>
              <Badge variant="neutral">{detail.kategori}</Badge>
              <Badge variant="info">{detail.tanggal}</Badge>
            </div>
            <h4 style={{ fontSize: 15, marginBottom: 8 }}>{detail.judul}</h4>
            <p style={{ fontSize: 13.5, color: 'var(--text-body)', lineHeight: 1.75 }}>{detail.deskripsi}</p>
            {detail.lampiran && (
              <div className="upload-file" style={{ marginTop: 6 }}>
                <div className="uf-icon"><Paperclip size={18} /></div>
                <div className="flex-1"><div className="uf-name">{detail.lampiran}</div><div className="uf-size">lampiran</div></div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  )
}

// ============================================================
// VIEW DOSEN / ADMIN — laporan masuk
// ============================================================
function LecturerLaporan() {
  const { toast } = useApp()
  const [items, setItems] = useState([])
  const [tab, setTab] = useState('semua')
  const [detail, setDetail] = useState(null)

  useEffect(() => {
    let active = true
    getIncomingLaporan().then((rows) => {
      if (active) setItems(rows || [])
    })
    return () => { active = false }
  }, [])

  const filtered = useMemo(
    () => items.filter((i) => (tab === 'semua' ? true : i.status.toLowerCase() === tab)),
    [items, tab]
  )

  const setStatus = async (id, status, label) => {
    await updateLaporanStatus(id, status)
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, status } : i)))
    setDetail((d) => (d && d.id === id ? { ...d, status } : d))
    toast('success', 'Status diperbarui', `Laporan ${id} kini berstatus ${label}.`)
  }

  const counts = {
    semua: items.length,
    menunggu: items.filter((i) => i.status === 'Menunggu').length,
    diproses: items.filter((i) => i.status === 'Diproses').length,
    selesai: items.filter((i) => i.status === 'Selesai').length,
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Laporan Kendala</h1>
          <p className="page-sub">Tindak lanjuti laporan kendala yang diajukan mahasiswa.</p>
        </div>
        <Badge variant="warning">{counts.menunggu} menunggu</Badge>
      </div>

      <div className="flex mb-2">
        <PillTabs
          active={tab}
          onChange={setTab}
          tabs={[
            { id: 'semua', label: 'Semua', count: counts.semua },
            { id: 'menunggu', label: 'Menunggu', count: counts.menunggu, icon: Clock },
            { id: 'diproses', label: 'Diproses', count: counts.diproses },
            { id: 'selesai', label: 'Selesai', count: counts.selesai, icon: CheckCircle2 },
          ]}
        />
      </div>

      <div className="card">
        {filtered.length === 0 ? (
          <EmptyState icon={CheckCircle2} title="Tidak ada laporan" desc="Tidak ada laporan pada kategori ini." />
        ) : (
          <div className="table-wrap">
            <table className="table" style={{ minWidth: 720 }}>
              <thead>
                <tr><th>Mahasiswa</th><th>Kategori</th><th>Tanggal</th><th>Status</th><th>Aksi</th></tr>
              </thead>
              <tbody>
                {filtered.map((r) => (
                  <tr key={r.id}>
                    <td>
                      <div className="cell-user">
                        <Avatar name={r.mahasiswa} size="sm" />
                        <div>
                          <div className="u-name">{r.mahasiswa}</div>
                          <div className="u-sub">{r.id} · NIM {r.nim}</div>
                        </div>
                      </div>
                    </td>
                    <td><Badge variant="neutral">{r.kategori}</Badge></td>
                    <td>{r.tanggal}</td>
                    <td><Badge variant={lapVariant[r.status]}>{r.status}</Badge></td>
                    <td>
                      <div className="flex" style={{ gap: 6 }}>
                        <button className="btn btn-outline btn-xs" onClick={() => setDetail(r)}><Eye size={13} /> Detail</button>
                        {r.status === 'Menunggu' && (
                          <button className="btn btn-secondary btn-xs" onClick={() => setStatus(r.id, 'Diproses', 'Diproses')}>Proses</button>
                        )}
                        {r.status === 'Diproses' && (
                          <button className="btn btn-accent btn-xs" onClick={() => setStatus(r.id, 'Selesai', 'Selesai')}><CheckCircle2 size={13} /> Selesai</button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal open={!!detail} onClose={() => setDetail(null)} title={`Laporan ${detail?.id || ''}`}
        footer={
          <>
            <button className="btn btn-outline" onClick={() => setDetail(null)}>Tutup</button>
            {detail?.status === 'Menunggu' && <button className="btn btn-primary" onClick={() => setStatus(detail.id, 'Diproses', 'Diproses')}>Tandai Diproses</button>}
            {detail?.status === 'Diproses' && <button className="btn btn-accent" onClick={() => setStatus(detail.id, 'Selesai', 'Selesai')}><CheckCircle2 size={15} /> Tandai Selesai</button>}
          </>
        }
      >
        {detail && (
          <div>
            <div className="flex mb-2" style={{ gap: 13 }}>
              <Avatar name={detail.mahasiswa} size="md" />
              <div>
                <b style={{ color: 'var(--navy-800)' }}>{detail.mahasiswa}</b>
                <div className="text-small text-muted">NIM {detail.nim} · {detail.tanggal}</div>
              </div>
              <span style={{ marginLeft: 'auto' }}><Badge variant={lapVariant[detail.status]}>{detail.status}</Badge></span>
            </div>
            <div className="detail-list card" style={{ padding: '4px 16px', marginBottom: 12 }}>
              <div className="detail-row"><span className="d-label">Kategori</span><span className="d-value">{detail.kategori}</span></div>
            </div>
            <p style={{ fontSize: 13.5, color: 'var(--text-body)', lineHeight: 1.75 }}>“{detail.deskripsi}”</p>
          </div>
        )}
      </Modal>
    </div>
  )
}

export default function LaporanKendalaPage() {
  const { user } = useApp()
  return user.role === 'mahasiswa' ? <StudentLaporan /> : <LecturerLaporan />
}
