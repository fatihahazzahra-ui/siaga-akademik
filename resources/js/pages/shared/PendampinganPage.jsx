import { useEffect, useState } from 'react'
import {
  CalendarClock, CalendarPlus, UserCheck, Mail, MapPin, Clock, CheckCircle2,
  Video, MessageSquareText, ArrowRight, FileCheck2, Loader2,
} from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { Badge, statusVariant, Modal, Avatar, PillTabs, EmptyState, ConfirmDialog } from '../../components/common'
import {
  cancelStudentKonsultasi,
  completeDosenJadwal,
  confirmDosenJadwal,
  createStudentKonsultasi,
  getDosenWaliInfo,
  getJadwalDosen,
  getRiwayatPendampingan,
  getStudentKonsultasi,
  saveDosenCatatan,
} from '../../services/dataService'
import { ConsultIllustration } from '../../components/illustrations'
import { AjukanKonsultasiModal } from './EarlyWarningPage'

// ============================================================
// VIEW MAHASISWA
// ============================================================
function StudentPendampingan() {
  const { user, toast, addNotif } = useApp()
  const [dosenWaliInfo, setDosenWaliInfo] = useState({ nama: '', nip: '', email: '', office: '', jam: '' })
  const [jadwal, setJadwal] = useState([])
  const [riwayat, setRiwayat] = useState([])
  const [ajukanOpen, setAjukanOpen] = useState(false)
  const [batalkan, setBatalkan] = useState(null)
  const [tab, setTab] = useState('jadwal')

  useEffect(() => {
    let active = true
    Promise.all([getDosenWaliInfo(), getStudentKonsultasi(), getRiwayatPendampingan()]).then(([info, jdw, riw]) => {
      if (!active) return
      if (info) setDosenWaliInfo(info)
      setJadwal(jdw || [])
      setRiwayat(riw || [])
    })
    return () => { active = false }
  }, [])

  const batalkanJadwal = async () => {
    await cancelStudentKonsultasi(batalkan)
    setJadwal((prev) => prev.filter((j) => j.id !== batalkan))
    setBatalkan(null)
    toast('success', 'Jadwal dibatalkan', 'Konsultasi dibatalkan. Anda dapat mengajukan jadwal baru.')
  }

  const ajukanBaru = async ({ tanggal, jam, topik, via }) => {
    const baru = await createStudentKonsultasi({ tanggal, jam, topik, via })
    setJadwal((prev) => [...prev, baru])
    addNotif('dosen', {
      kategori: 'Pendampingan', icon: 'calendar', color: 'purple',
      title: 'Pengajuan jadwal konsultasi',
      desc: `${user.name} mengajukan konsultasi pada ${baru.tanggal}, ${jam}.`,
      time: 'Baru saja',
    })
    toast('success', 'Jadwal diajukan', `Konsultasi "${topik}" menunggu konfirmasi dosen wali.`)
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Pendampingan Akademik</h1>
          <p className="page-sub">Jadwalkan konsultasi dan pantau catatan pendampingan dari dosen wali.</p>
        </div>
        <button className="btn btn-primary btn-sm" onClick={() => setAjukanOpen(true)}>
          <CalendarPlus size={15} /> Ajukan Jadwal
        </button>
      </div>

      <div className="grid grid-5-7 mb-2">
        {/* Info dosen wali */}
        <div className="card" style={{ background: 'linear-gradient(150deg, var(--navy-900), var(--navy-700))', color: '#fff' }}>
          <div style={{ display: 'flex', gap: 14, alignItems: 'center', marginBottom: 4 }}>
            <span className="avatar avatar-lg" style={{ background: 'linear-gradient(135deg, #5B8DEF, #A9C4EE)' }}>AW</span>
            <div>
              <b style={{ fontSize: 15 }}>{user.dosenWali}</b>
              <div style={{ fontSize: 12, color: 'var(--baby-blue)', marginTop: 2 }}>Dosen Wali · NIP {dosenWaliInfo.nip}</div>
            </div>
          </div>
          <div className="detail-list" style={{ marginTop: 8 }}>
            <div className="detail-row" style={{ borderColor: 'rgba(255,255,255,0.12)' }}>
              <span className="d-label" style={{ color: '#A9C4EE' }}><Mail size={15} /> Email</span>
              <span className="d-value" style={{ color: '#fff' }}>{dosenWaliInfo.email}</span>
            </div>
            <div className="detail-row" style={{ borderColor: 'rgba(255,255,255,0.12)' }}>
              <span className="d-label" style={{ color: '#A9C4EE' }}><MapPin size={15} /> Ruang</span>
              <span className="d-value" style={{ color: '#fff' }}>{dosenWaliInfo.office}</span>
            </div>
            <div className="detail-row" style={{ borderBottom: 'none' }}>
              <span className="d-label" style={{ color: '#A9C4EE' }}><Clock size={15} /> Jam</span>
              <span className="d-value" style={{ color: '#fff' }}>{dosenWaliInfo.jam}</span>
            </div>
          </div>
          <ConsultIllustration style={{ width: '100%', maxWidth: 240, margin: '4px auto 0', opacity: 0.96 }} />
        </div>

        {/* Jadwal konsultasi */}
        <div className="card">
          <div className="card-head">
            <div>
              <div className="card-title"><CalendarClock size={18} /> Jadwal Konsultasi</div>
              <div className="card-sub">{jadwal.length} jadwal akan datang</div>
            </div>
            <PillTabs
              active={tab}
              onChange={setTab}
              tabs={[
                { id: 'jadwal', label: 'Jadwal' },
                { id: 'riwayat', label: 'Riwayat' },
              ]}
            />
          </div>

          {tab === 'jadwal' ? (
            jadwal.length === 0 ? (
              <EmptyState icon={CalendarClock} title="Belum ada jadwal" desc="Ajukan jadwal konsultasi dengan dosen wali Anda." >
                <button className="btn btn-primary btn-sm mt-2" onClick={() => setAjukanOpen(true)}>Ajukan Jadwal</button>
              </EmptyState>
            ) : (
              <div className="notif-list">
                {jadwal.map((j) => (
                  <div key={j.id} className="notif-item" style={{ cursor: 'default' }}>
                    <div className="n-icon purple"><CalendarClock size={19} /></div>
                    <div className="n-content">
                      <div className="n-title">{j.topik}</div>
                      <div className="n-desc">{j.hari}, {j.tanggal} · {j.jam}</div>
                      <div className="n-time">
                        {j.via === 'Tatap Muka' ? <UserCheck size={11} /> : <Video size={11} />} {j.via}
                        <span style={{ margin: '0 4px' }}>·</span>
                        <Badge variant={statusVariant(j.status)}>{j.status}</Badge>
                      </div>
                    </div>
                    <button className="btn btn-danger-soft btn-xs" onClick={() => setBatalkan(j.id)}>Batalkan</button>
                  </div>
                ))}
              </div>
            )
          ) : (
            <div className="timeline">
              {riwayat.map((r) => (
                <div className="tl-item" key={r.id}>
                  <span className="tl-dot green" />
                  <div className="flex-between" style={{ flexWrap: 'wrap' }}>
                    <b style={{ fontSize: 13.5, color: 'var(--navy-800)' }}>{r.topik}</b>
                    <span className="text-small text-muted">{r.tanggal}</span>
                  </div>
                  <div className="text-small mt-1" style={{ color: 'var(--text-body)' }}><MessageSquareText size={13} style={{ display: 'inline', marginRight: 5, color: 'var(--baby-blue)' }} />{r.catatan}</div>
                  <div className="callout info mt-1" style={{ padding: '9px 13px' }}>
                    <b className="text-small">Arahan dosen wali:</b>
                    <span className="text-small"> {r.arahan}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Tindak lanjut terakhir */}
      <div className="card">
        <div className="card-head">
          <div>
            <div className="card-title"><FileCheck2 size={18} /> Status Tindak Lanjut Terakhir</div>
            <div className="card-sub">Hasil konsultasi 3 Nov 2026</div>
          </div>
          <Badge variant="success" icon={<CheckCircle2 size={12} />}>Selesai</Badge>
        </div>
        <div className="reco-list" style={{ gridTemplateColumns: '1fr 1fr', display: 'grid' }}>
          {[
            'Perbaiki kehadiran Sistem Operasi → minimal 90%',
            'Manfaatkan jam konsultasi bila ada kendala materi',
            'Pertahankan ritme belajar saat ini',
            'Ajukan review nilai bila ada ketidaksesuaian',
          ].map((r) => (
            <div className="reco-item" key={r}>
              <span className="r-check"><CheckCircle2 size={13} /></span>
              <span>{r}</span>
            </div>
          ))}
        </div>
      </div>

      <AjukanJadwalMahasiswaModal open={ajukanOpen} onClose={() => setAjukanOpen(false)} onSubmit={ajukanBaru} />
      <ConfirmDialog
        open={!!batalkan}
        onClose={() => setBatalkan(null)}
        onConfirm={batalkanJadwal}
        title="Batalkan jadwal?"
        message="Jadwal konsultasi ini akan dihapus. Anda dapat mengajukan jadwal baru kapan saja."
        confirmLabel="Ya, Batalkan"
      />
    </div>
  )
}

// Modal ajukan jadwal (versi mahasiswa)
function AjukanJadwalMahasiswaModal({ open, onClose, onSubmit }) {
  const [tanggal, setTanggal] = useState('')
  const [jam, setJam] = useState('10.00 – 11.00')
  const [topik, setTopik] = useState('')
  const [via, setVia] = useState('Tatap Muka')
  const [err, setErr] = useState({})

  const submit = () => {
    const e = {}
    if (!tanggal) e.tanggal = 'Tanggal wajib dipilih.'
    if (!topik.trim()) e.topik = 'Topik wajib diisi.'
    setErr(e)
    if (Object.keys(e).length) return
    onSubmit({ tanggal, jam, topik: topik.trim(), via })
    onClose()
    setTanggal('')
    setTopik('')
  }

  return (
    <Modal open={open} onClose={onClose} title="Ajukan Jadwal Konsultasi"
      footer={<><button className="btn btn-outline" onClick={onClose}>Batal</button><button className="btn btn-primary" onClick={submit}>Kirim Pengajuan</button></>}
    >
      <div className="grid grid-2" style={{ gap: 12 }}>
        <div className="form-group">
          <label className="form-label">Tanggal <span className="req">*</span></label>
          <input type="date" className={`input ${err.tanggal ? 'error' : ''}`} value={tanggal} onChange={(e) => setTanggal(e.target.value)} />
          {err.tanggal && <div className="form-error">{err.tanggal}</div>}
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
        <div className="form-help">Jam konsultasi dosen wali: Selasa & Kamis, 09.00–11.30</div>
      </div>
      <div className="form-group">
        <label className="form-label">Topik Konsultasi <span className="req">*</span></label>
        <input className={`input ${err.topik ? 'error' : ''}`} placeholder="cth. Evaluasi nilai UTS" value={topik} onChange={(e) => setTopik(e.target.value)} />
        {err.topik && <div className="form-error">{err.topik}</div>}
      </div>
    </Modal>
  )
}

// ============================================================
// VIEW DOSEN / ADMIN
// ============================================================
function DosenPendampingan() {
  const { user, toast } = useApp()
  const [jadwal, setJadwal] = useState([])
  const [ajukanOpen, setAjukanOpen] = useState(false)
  const [selesaikan, setSelesaikan] = useState(null)
  const [catatanMap, setCatatanMap] = useState({})

  useEffect(() => {
    let active = true
    getJadwalDosen().then((rows) => {
      if (active) setJadwal(rows || [])
    })
    return () => { active = false }
  }, [])

  const selesaikanJadwal = async () => {
    await completeDosenJadwal(selesaikan)
    setJadwal((prev) => prev.filter((j) => j.id !== selesaikan))
    setSelesaikan(null)
    toast('success', 'Konsultasi selesai', 'Sesi ditandai selesai dan masuk riwayat pendampingan mahasiswa.')
  }

  const simpanCatatan = async (id) => {
    await saveDosenCatatan(id, catatanMap[id] || '')
    toast('success', 'Catatan tersimpan', 'Catatan konsultasi terkirim ke mahasiswa terkait.')
    setCatatanMap((m) => ({ ...m, [id]: '' }))
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Pendampingan</h1>
          <p className="page-sub">
            {user.role === 'dosen' ? `Kelola jadwal dan catatan konsultasi ${user.totalMahasiswa} mahasiswa bimbingan.` : 'Pantau seluruh aktivitas pendampingan dosen wali.'}
          </p>
        </div>
        {user.role === 'dosen' && (
          <button className="btn btn-primary btn-sm" onClick={() => setAjukanOpen(true)}>
            <CalendarPlus size={15} /> Buat Jadwal Konsultasi
          </button>
        )}
      </div>

      <div className="grid grid-4 mb-2">
        <div className="stat-card"><div><div className="stat-label">Jadwal Akan Datang</div><div className="stat-value">{jadwal.length}</div></div><div className="stat-icon purple"><CalendarClock size={25} /></div></div>
        <div className="stat-card"><div><div className="stat-label">Menunggu Konfirmasi</div><div className="stat-value">{jadwal.filter((j) => j.status === 'Menunggu Konfirmasi').length}</div></div><div className="stat-icon gold"><Clock size={25} /></div></div>
        <div className="stat-card"><div><div className="stat-label">Sesi Bulan Ini</div><div className="stat-value">12</div></div><div className="stat-icon blue"><UserCheck size={25} /></div></div>
        <div className="stat-card"><div><div className="stat-label">Total Catatan</div><div className="stat-value">38</div></div><div className="stat-icon green"><MessageSquareText size={25} /></div></div>
      </div>

      <div className="card">
        <div className="card-head">
          <div>
            <div className="card-title">Jadwal Konsultasi Terdekat</div>
            <div className="card-sub">Konfirmasi, lengkapi catatan, dan tandai selesai</div>
          </div>
          <Badge variant="gold">DEMO</Badge>
        </div>

        {jadwal.length === 0 ? (
          <EmptyState icon={CalendarClock} title="Tidak ada jadwal" desc="Buat jadwal konsultasi baru dengan mahasiswa bimbingan." />
        ) : (
          <div className="notif-list">
            {jadwal.map((j) => (
              <div key={j.id} className="card" style={{ padding: '16px 18px' }}>
                <div className="flex-between" style={{ flexWrap: 'wrap', gap: 12 }}>
                  <div className="flex" style={{ gap: 13, alignItems: 'flex-start', flex: 1, minWidth: 250 }}>
                    <Avatar name={j.mahasiswa} size="md" />
                    <div>
                      <div className="flex" style={{ gap: 8, flexWrap: 'wrap' }}>
                        <b style={{ fontSize: 13.5, color: 'var(--navy-800)' }}>{j.mahasiswa}</b>
                        <Badge variant={statusVariant(j.status)}>{j.status}</Badge>
                      </div>
                      <div className="text-small text-muted mt-1">NIM {j.nim} · {j.tanggal} · {j.jam}</div>
                      <div className="text-small mt-1" style={{ color: 'var(--text-body)' }}>{j.topik}</div>
                    </div>
                  </div>
                  <div className="flex" style={{ gap: 8, flexWrap: 'wrap' }}>
                    {j.status === 'Menunggu Konfirmasi' && (
                      <button
                        className="btn btn-secondary btn-xs"
                        onClick={async () => {
                          await confirmDosenJadwal(j.id)
                          setJadwal((prev) => prev.map((x) => (x.id === j.id ? { ...x, status: 'Dijadwalkan' } : x)))
                          toast('success', 'Jadwal dikonfirmasi', `Konsultasi dengan ${j.mahasiswa} dikonfirmasi.`)
                        }}
                      >
                        Konfirmasi
                      </button>
                    )}
                    <button className="btn btn-accent btn-xs" onClick={() => setSelesaikan(j.id)}>
                      <CheckCircle2 size={13} /> Tandai Selesai
                    </button>
                  </div>
                </div>

                <div style={{ marginTop: 12 }}>
                  <label className="form-label" style={{ marginBottom: 6 }}>Catatan konsultasi (terkirim ke mahasiswa)</label>
                  <div className="flex" style={{ gap: 8 }}>
                    <input
                      className="input"
                      placeholder="cth. Hasil diskusi, arahan, dan tindak lanjut..."
                      value={catatanMap[j.id] || ''}
                      onChange={(e) => setCatatanMap((m) => ({ ...m, [j.id]: e.target.value }))}
                    />
                    <button className="btn btn-primary btn-sm" onClick={() => simpanCatatan(j.id)} disabled={!(catatanMap[j.id] || '').trim()}>
                      <Loader2 size={0} /> Simpan
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <AjukanKonsultasiModal open={ajukanOpen} onClose={() => setAjukanOpen(false)} nama="" />
      <ConfirmDialog
        open={!!selesaikan}
        onClose={() => setSelesaikan(null)}
        onConfirm={selesaikanJadwal}
        title="Tandai konsultasi selesai?"
        message="Sesi konsultasi akan ditandai selesai dan otomatis tercatat pada riwayat pendampingan mahasiswa."
        confirmLabel="Ya, Selesai"
      />
    </div>
  )
}

export default function PendampinganPage() {
  const { user } = useApp()
  return user.role === 'mahasiswa' ? <StudentPendampingan /> : <DosenPendampingan />
}
