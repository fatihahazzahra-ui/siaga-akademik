import { useEffect, useMemo, useState } from 'react'
import { Users, Search, TrendingUp, UserCheck, CalendarPlus, AlertTriangle } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { Avatar, Badge, statusVariant, SearchInput, Pagination, EmptyState, Modal } from '../../components/common'
import { getMahasiswaBimbingan } from '../../services/dataService'
import { AjukanKonsultasiModal } from '../shared/EarlyWarningPage'

export default function MahasiswaBimbinganPage() {
  const { user, toast } = useApp()
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('semua')
  const [angkatan, setAngkatan] = useState('semua')
  const [page, setPage] = useState(1)
  const [detail, setDetail] = useState(null)
  const [konsultasi, setKonsultasi] = useState(null)
  const [mahasiswaBimbingan, setMahasiswaBimbingan] = useState([])

  useEffect(() => {
    let active = true
    getMahasiswaBimbingan().then((rows) => {
      if (active) setMahasiswaBimbingan(rows || [])
    })
    return () => { active = false }
  }, [])

  const filtered = useMemo(() => {
    const q2 = q.trim().toLowerCase()
    return mahasiswaBimbingan.filter((m) => {
      const okQ = !q2 || m.nama.toLowerCase().includes(q2) || m.nim.includes(q2)
      const okS = status === 'semua' || m.status === status
      const okA = angkatan === 'semua' || m.angkatan === angkatan
      return okQ && okS && okA
    })
  }, [mahasiswaBimbingan, q, status, angkatan])

  const PAGE = 8
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE))
  const pageClamped = Math.min(page, totalPages)
  const rows = filtered.slice((pageClamped - 1) * PAGE, pageClamped * PAGE)

  const aman = mahasiswaBimbingan.filter((m) => m.status === 'Aman').length
  const perhatian = mahasiswaBimbingan.filter((m) => m.status === 'Perlu Perhatian').length
  const kritis = mahasiswaBimbingan.filter((m) => m.status === 'Kritis').length

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Mahasiswa Bimbingan</h1>
          <p className="page-sub">Kelola dan pantau seluruh mahasiswa bimbingan Anda ({user.totalMahasiswa} mahasiswa).</p>
        </div>
        <Badge variant="gold">DEMO</Badge>
      </div>

      <div className="grid grid-4 mb-2">
        <div className="stat-card"><div><div className="stat-label">Total Bimbingan</div><div className="stat-value">{mahasiswaBimbingan.length}</div></div><div className="stat-icon blue"><Users size={25} /></div></div>
        <div className="stat-card"><div><div className="stat-label">Aman</div><div className="stat-value">{aman}</div></div><div className="stat-icon green"><UserCheck size={25} /></div></div>
        <div className="stat-card"><div><div className="stat-label">Perlu Perhatian</div><div className="stat-value">{perhatian}</div></div><div className="stat-icon gold"><AlertTriangle size={25} /></div></div>
        <div className="stat-card"><div><div className="stat-label">Kritis</div><div className="stat-value">{kritis}</div></div><div className="stat-icon red"><AlertTriangle size={25} /></div></div>
      </div>

      <div className="card">
        <div className="table-toolbar">
          <div className="tb-left">
            <SearchInput value={q} onChange={(v) => { setQ(v); setPage(1) }} placeholder="Cari nama / NIM..." />
          </div>
          <div className="tb-right">
            <select className="input select filter-select" value={angkatan} onChange={(e) => { setAngkatan(e.target.value); setPage(1) }}>
              <option value="semua">Semua Angkatan</option>
              <option value="2023">2023</option>
              <option value="2024">2024</option>
            </select>
            <select className="input select filter-select" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1) }}>
              <option value="semua">Semua Status</option>
              <option value="Aman">Aman</option>
              <option value="Perlu Perhatian">Perlu Perhatian</option>
              <option value="Kritis">Kritis</option>
            </select>
          </div>
        </div>

        <div className="table-wrap">
          <table className="table" style={{ minWidth: 780 }}>
            <thead>
              <tr>
                <th>Nama Mahasiswa</th>
                <th>IPK</th>
                <th>SKS</th>
                <th>Kehadiran</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((m) => (
                <tr key={m.nim}>
                  <td>
                    <div className="cell-user">
                      <Avatar name={m.nama} size="sm" />
                      <div>
                        <div className="u-name">{m.nama}</div>
                        <div className="u-sub">NIM {m.nim} · {m.angkatan}</div>
                      </div>
                    </div>
                  </td>
                  <td className="cell-strong">{m.ipk.toFixed(2)}</td>
                  <td>{m.sks}</td>
                  <td>
                    <div className="flex" style={{ gap: 8, minWidth: 120 }}>
                      <div className="progress" style={{ flex: 1 }}>
                        <div className="progress-bar" style={{ width: `${m.kehadiran}%`, background: m.kehadiran < 80 ? 'var(--warning)' : undefined }} />
                      </div>
                      <span style={{ fontSize: 12.5, minWidth: 34 }}>{m.kehadiran}%</span>
                    </div>
                  </td>
                  <td><Badge variant={statusVariant(m.status)}>{m.status}</Badge></td>
                  <td>
                    <button className="btn btn-secondary btn-xs" onClick={() => setDetail(m)}>Lihat</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {rows.length === 0 && <EmptyState icon={Search} title="Mahasiswa tidak ditemukan" desc={`Tidak ada hasil untuk "${q}". Coba ubah filter.`} />}
        </div>
        {filtered.length > 0 && <Pagination page={pageClamped} pageSize={PAGE} total={filtered.length} onPage={setPage} />}
      </div>

      {/* ---------- Modal detail mahasiswa ---------- */}
      <Modal
        open={!!detail}
        onClose={() => setDetail(null)}
        title="Detail Mahasiswa"
        size="lg"
        footer={
          <>
            <button className="btn btn-outline" onClick={() => setDetail(null)}>Tutup</button>
            <button className="btn btn-secondary" onClick={() => { setKonsultasi(detail?.nama); setDetail(null) }}>
              <CalendarPlus size={15} /> Jadwalkan Konsultasi
            </button>
            <button className="btn btn-primary" onClick={() => { toast('info', 'Pesan terkirim', `Pesan motivasi terkirim ke ${detail?.nama}.`); setDetail(null) }}>
              Kirim Pesan Motivasi
            </button>
          </>
        }
      >
        {detail && (
          <div>
            <div className="flex mb-2" style={{ gap: 15 }}>
              <Avatar name={detail.nama} size="lg" />
              <div>
                <b style={{ fontSize: 15, color: 'var(--navy-800)' }}>{detail.nama}</b>
                <div className="text-small text-muted">NIM {detail.nim} · Teknik Informatika · Angkatan {detail.angkatan}</div>
                <div className="flex mt-1" style={{ gap: 8 }}>
                  <Badge variant={statusVariant(detail.status)}>{detail.status}</Badge>
                  <Badge variant="neutral">Dosen Wali: {user.shortName}</Badge>
                </div>
              </div>
            </div>

            <div className="grid grid-3" style={{ gap: 12, marginBottom: 16 }}>
              <div className="card" style={{ padding: '14px 16px', display: 'flex', gap: 12, alignItems: 'center' }}>
                <span className="stat-icon blue" style={{ width: 42, height: 42, borderRadius: 12 }}><TrendingUp size={20} /></span>
                <div><div className="stat-label" style={{ fontSize: 11 }}>IPK</div><div className="cell-strong" style={{ fontSize: 19 }}>{detail.ipk.toFixed(2)}</div></div>
              </div>
              <div className="card" style={{ padding: '14px 16px', display: 'flex', gap: 12, alignItems: 'center' }}>
                <span className="stat-icon gold" style={{ width: 42, height: 42, borderRadius: 12 }}><UserCheck size={20} /></span>
                <div><div className="stat-label" style={{ fontSize: 11 }}>Kehadiran</div><div className="cell-strong" style={{ fontSize: 19 }}>{detail.kehadiran}%</div></div>
              </div>
              <div className="card" style={{ padding: '14px 16px', display: 'flex', gap: 12, alignItems: 'center' }}>
                <span className="stat-icon purple" style={{ width: 42, height: 42, borderRadius: 12 }}><Users size={20} /></span>
                <div><div className="stat-label" style={{ fontSize: 11 }}>SKS</div><div className="cell-strong" style={{ fontSize: 19 }}>{detail.sks}</div></div>
              </div>
            </div>

            <div className="callout info">
              <TrendingUp size={18} className="c-icon" />
              <div className="text-small">
                Perkembangan terakhir: {detail.status === 'Aman'
                  ? 'konsisten dalam rentang aman. Pertahankan komunikasi berkala setiap bulan.'
                  : 'terdeteksi indikasi kendala. Segera jadwalkan konsultasi dan pantau melalui Early Warning.'}
              </div>
            </div>
          </div>
        )}
      </Modal>

      <AjukanKonsultasiModal open={!!konsultasi} onClose={() => setKonsultasi(null)} nama={konsultasi} />
    </div>
  )
}
