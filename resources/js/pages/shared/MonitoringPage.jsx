import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  BarChart3, GraduationCap, Search, ClipboardList, History, TrendingUp, CheckCircle2,
} from 'lucide-react'
import { Doughnut, Line } from 'react-chartjs-2'
import { useApp } from '../../context/AppContext'
import {
  Badge, statusVariant, PillTabs, Pagination, SearchInput, EmptyState, Avatar,
  LoadingState, ErrorState,
} from '../../components/common'
import {
  getMataKuliah,
  getRiwayatSemester,
  getTugas,
  getMahasiswaBimbingan,
  isApiMode,
} from '../../services/dataService'
import { chartColors, doughnutOptions, lineOptions } from '../../charts/setup'

const tugasVariant = {
  'Belum Dikerjakan': 'danger',
  'Dikerjakan': 'warning',
  'Selesai': 'success',
}

// ============================================================
// RINGKASAN DONUT (IPK / kehadiran)
// ============================================================
function RingCard({ value, max, label, sub, colors }) {
  const data = {
    labels: ['Terisi', 'Sisa'],
    datasets: [{
      data: [value, max - value],
      backgroundColor: colors,
      borderWidth: 0,
      hoverOffset: 0,
    }],
  }
  return (
    <div style={{ textAlign: 'center' }}>
      <div style={{ position: 'relative', width: 128, height: 128, margin: '0 auto' }}>
        <Doughnut data={data} options={doughnutOptions} />
        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--navy-800)' }}>{value}</div>
          <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>{label}</div>
        </div>
      </div>
      <div className="text-small text-muted mt-1">{sub}</div>
    </div>
  )
}

// ============================================================
// VIEW MAHASISWA
// ============================================================
function StudentMonitoring() {
  const { user, toast } = useApp()
  const [tab, setTab] = useState('nilai')
  const [semester, setSemester] = useState(() => (isApiMode() ? '' : '2025/2026 Genap'))
  const [q, setQ] = useState('')
  const [page, setPage] = useState(1)
  const [tugasPage, setTugasPage] = useState(1)
  const [mataKuliah, setMataKuliah] = useState([])
  const [riwayatSemester, setRiwayatSemester] = useState([])
  const [tugasList, setTugasList] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const activeRef = useRef(true)

  const loadData = useCallback(async (targetSemester = '') => {
    setLoading(true)
    setError(null)
    try {
      const [mk, riw, tgs] = await Promise.all([
        getMataKuliah(isApiMode() ? targetSemester : ''),
        getRiwayatSemester(),
        getTugas(isApiMode() ? targetSemester : ''),
      ])
      if (!activeRef.current) return
      const nextRiw = riw || []
      setMataKuliah(mk || [])
      setRiwayatSemester(nextRiw)
      setTugasList(tgs || [])

      if (isApiMode() && !targetSemester && nextRiw.length > 0) {
        const activeSem = nextRiw.find((r) => r.status === 'Berjalan') || nextRiw[nextRiw.length - 1]
        setSemester(activeSem.semester)
      }
    } catch (err) {
      if (!activeRef.current) return
      setError(err?.response?.data?.message || 'Terjadi kesalahan saat mengambil data monitoring akademik.')
    } finally {
      if (activeRef.current) setLoading(false)
    }
  }, [])

  useEffect(() => {
    activeRef.current = true
    loadData('')
    return () => { activeRef.current = false }
  }, [loadData])

  const handleSemesterChange = async (nextSemester) => {
    setSemester(nextSemester)
    setPage(1)
    setTugasPage(1)
    toast('success', 'Filter semester', `Menampilkan data ${nextSemester}.`)
    if (!isApiMode()) return

    setLoading(true)
    setError(null)
    try {
      const [mk, tgs] = await Promise.all([
        getMataKuliah(nextSemester),
        getTugas(nextSemester),
      ])
      if (!activeRef.current) return
      setMataKuliah(mk || [])
      setTugasList(tgs || [])
    } catch (err) {
      if (activeRef.current) {
        setError(err?.response?.data?.message || 'Gagal memuat data untuk semester yang dipilih.')
      }
    } finally {
      if (activeRef.current) setLoading(false)
    }
  }

  const semesters = riwayatSemester.map((r) => r.semester).reverse()

  const filteredMk = useMemo(() => {
    const q2 = q.trim().toLowerCase()
    return q2 ? mataKuliah.filter((m) => m.nama.toLowerCase().includes(q2) || m.kode.toLowerCase().includes(q2)) : mataKuliah
  }, [mataKuliah, q])

  const PAGE = 5
  const totalPages = Math.max(1, Math.ceil(filteredMk.length / PAGE))
  const pageClamped = Math.min(page, totalPages)
  const mkRows = filteredMk.slice((pageClamped - 1) * PAGE, pageClamped * PAGE)

  const tugasFiltered = useMemo(() => {
    const q2 = q.trim().toLowerCase()
    return q2 ? tugasList.filter((t) => t.judul.toLowerCase().includes(q2) || t.mk.toLowerCase().includes(q2)) : tugasList
  }, [tugasList, q])
  const TPAGE = 4
  const tugasTotal = Math.max(1, Math.ceil(tugasFiltered.length / TPAGE))
  const tugasPageClamped = Math.min(tugasPage, tugasTotal)
  const tugasRows = tugasFiltered.slice((tugasPageClamped - 1) * TPAGE, tugasPageClamped * TPAGE)

  const riwayatChart = useMemo(() => ({
    labels: riwayatSemester.map((r) => r.semester.replace('2023/', "'23/").replace('2024/', "'24/").replace('2025/', "'25/").replace('2026/', "'26/").replace('20', '')),
    datasets: [
      { label: 'IPS', data: riwayatSemester.map((r) => r.ips), borderColor: chartColors.blue, backgroundColor: 'rgba(91,141,239,0.1)', fill: true, tension: 0.4, borderWidth: 2.4, pointRadius: 3, pointBackgroundColor: '#fff', pointBorderColor: chartColors.blue, pointBorderWidth: 2 },
      { label: 'IPK', data: riwayatSemester.map((r) => r.ipk), borderColor: chartColors.gold, tension: 0.4, borderWidth: 2, borderDash: [6, 5], pointRadius: 2.6, pointBackgroundColor: '#fff', pointBorderColor: chartColors.gold, pointBorderWidth: 2 },
    ],
  }), [riwayatSemester])

  const lulusCount = mataKuliah.filter((m) => m.status === 'Lulus').length
  const mkSummaryText = mataKuliah.length > 0 && lulusCount === mataKuliah.length
    ? `${mataKuliah.length} · semua lulus`
    : `${mataKuliah.length} mata kuliah`

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Monitoring Akademik</h1>
          <p className="page-sub">Pantau nilai, IPK, kehadiran, dan tugas Anda secara menyeluruh.</p>
        </div>
        <div className="page-header-actions">
          <select className="input select filter-select" value={semester} disabled={semesters.length === 0} onChange={(e) => handleSemesterChange(e.target.value)}>
            {semesters.length === 0 ? (
              <option value="">Memuat semester...</option>
            ) : (
              semesters.map((s) => <option key={s} value={s}>{s}</option>)
            )}
          </select>
          <SearchInput value={q} onChange={(v) => { setQ(v); setPage(1); setTugasPage(1) }} placeholder="Cari mata kuliah / tugas..." />
        </div>
      </div>

      {loading && <LoadingState message="Memuat data monitoring akademik..." />}
      {error && <ErrorState message={error} onRetry={() => loadData(isApiMode() ? semester : '')} />}

      <div className="flex mb-2" style={{ flexWrap: 'wrap' }}>
        <PillTabs
          active={tab}
          onChange={(t) => { setTab(t); setPage(1); setTugasPage(1) }}
          tabs={[
            { id: 'nilai', label: 'Nilai', icon: BarChart3 },
            { id: 'ipk', label: 'IPK & Riwayat', icon: TrendingUp },
            { id: 'absensi', label: 'Absensi', icon: CheckCircle2 },
            { id: 'tugas', label: 'Tugas', icon: ClipboardList },
          ]}
        />
      </div>

      {tab === 'nilai' && (
        <div className="grid grid-8-4">
          <div className="card">
            <div className="card-head">
              <div>
                <div className="card-title">Nilai Mata Kuliah</div>
                <div className="card-sub">{semester || '-'} · {filteredMk.length} mata kuliah</div>
              </div>
            </div>
            <div className="table-wrap">
              <table className="table" style={{ minWidth: 560 }}>
                <thead>
                  <tr>
                    <th>Mata Kuliah</th>
                    <th>SKS</th>
                    <th>Nilai</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {mkRows.map((m) => (
                    <tr key={m.kode}>
                      <td>
                        <div className="cell-strong">{m.nama}</div>
                        <div className="text-small text-muted">{m.kode} · {m.dosen}</div>
                      </td>
                      <td>{m.sks}</td>
                      <td>
                        <span className="badge badge-info" style={{ fontSize: 13, padding: '5px 14px' }}>{m.nilai}</span>
                      </td>
                      <td><Badge variant={statusVariant(m.status)} icon={<CheckCircle2 size={12} />}>{m.status}</Badge></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!loading && mkRows.length === 0 && (
                <EmptyState
                  icon={Search}
                  title="Mata kuliah tidak ditemukan"
                  desc={q ? `Tidak ada hasil untuk "${q}".` : 'Belum ada data mata kuliah pada semester ini.'}
                />
              )}
            </div>
            {filteredMk.length > 0 && <Pagination page={pageClamped} pageSize={PAGE} total={filteredMk.length} onPage={setPage} />}
          </div>

          <div className="card">
            <div className="card-head">
              <div className="card-title">Ringkasan</div>
              {!isApiMode() && <Badge variant="gold">DEMO</Badge>}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <RingCard value={Number(user?.ipk ?? 0).toFixed(2)} max={4} label="IPK" sub={`IPS semester ini ${Number(user?.ips ?? 0).toFixed(2)}`} colors={[chartColors.blue, '#EAF0FB']} />
              <div className="detail-list">
                <div className="detail-row">
                  <span className="d-label">SKS Semester</span>
                  <span className="d-value">{user?.sksTempuh ?? 0} / {user?.sksTotal ?? 24}</span>
                </div>
                <div className="detail-row">
                  <span className="d-label">SKS Kumulatif</span>
                  <span className="d-value">{user?.sksKumulatif ?? 0} SKS</span>
                </div>
                <div className="detail-row">
                  <span className="d-label">Mata Kuliah</span>
                  <span className="d-value">{mkSummaryText}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'ipk' && (
        <div className="grid grid-7-5">
          <div className="card">
            <div className="card-head">
              <div>
                <div className="card-title">Perkembangan IPS & IPK</div>
                <div className="card-sub">Riwayat seluruh semester</div>
              </div>
            </div>
            <div className="chart-box" style={{ height: 262 }}>
              <Line data={riwayatChart} options={lineOptions} />
            </div>
          </div>
          <div className="card">
            <div className="card-head">
              <div className="card-title"><History size={18} /> Riwayat Semester</div>
            </div>
            <div className="table-wrap">
              <table className="table" style={{ minWidth: 380 }}>
                <thead>
                  <tr><th>Semester</th><th>IPS</th><th>IPK</th><th>SKS</th></tr>
                </thead>
                <tbody>
                  {riwayatSemester.map((r) => (
                    <tr key={r.semester}>
                      <td className="cell-strong">{r.semester}</td>
                      <td>{r.ips !== null && r.ips !== undefined ? Number(r.ips).toFixed(2) : '-'}</td>
                      <td>{r.ipk !== null && r.ipk !== undefined ? Number(r.ipk).toFixed(2) : '-'}</td>
                      <td>{r.sks}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === 'absensi' && (
        <div className="grid grid-8-4">
          <div className="card">
            <div className="card-head">
              <div>
                <div className="card-title">Kehadiran per Mata Kuliah</div>
                <div className="card-sub">Ambang batas minimal 75% untuk ujian akhir</div>
              </div>
            </div>
            <div className="table-wrap">
              <table className="table" style={{ minWidth: 520 }}>
                <thead>
                  <tr><th>Mata Kuliah</th><th>Kehadiran</th><th>Status</th></tr>
                </thead>
                <tbody>
                  {filteredMk.map((m) => {
                    const stat = m.kehadiran >= 90 ? 'Sangat Baik' : m.kehadiran >= 80 ? 'Baik' : m.kehadiran >= 75 ? 'Perlu Ditingkatkan' : 'Di Bawah Batas'
                    const varn = stat === 'Di Bawah Batas' ? 'danger' : stat === 'Perlu Ditingkatkan' ? 'warning' : 'success'
                    return (
                      <tr key={m.kode}>
                        <td>
                          <div className="cell-strong">{m.nama}</div>
                          <div className="text-small text-muted">{m.kode}</div>
                        </td>
                        <td style={{ minWidth: 160 }}>
                          <div className="flex" style={{ gap: 10 }}>
                            <div className="progress" style={{ flex: 1 }}>
                              <div className="progress-bar" style={{ width: `${m.kehadiran}%`, background: m.kehadiran < 80 ? 'var(--warning)' : undefined }} />
                            </div>
                            <b style={{ fontSize: 12.5, minWidth: 38 }}>{m.kehadiran}%</b>
                          </div>
                        </td>
                        <td><Badge variant={varn}>{stat}</Badge></td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
              {!loading && filteredMk.length === 0 && (
                <EmptyState
                  icon={Search}
                  title="Tidak ditemukan"
                  desc={q ? `Tidak ada hasil untuk "${q}".` : 'Belum ada data kehadiran pada semester ini.'}
                />
              )}
            </div>
          </div>
          <div className="card">
            <div className="card-head"><div className="card-title">Ringkasan Kehadiran</div></div>
            <RingCard value={user?.kehadiran ?? 0} max={100} label="Rata-rata" sub="Seluruh mata kuliah semester ini" colors={[chartColors.green, '#E3F2E9']} />
            <div className="callout warning mt-2">
              <CheckCircle2 size={18} className="c-icon" />
              <div className="text-small">Kehadiran <b>Sistem Operasi 78%</b> mendekati batas minimal 75%.</div>
            </div>
          </div>
        </div>
      )}

      {tab === 'tugas' && (
        <div className="card">
          <div className="card-head">
            <div>
              <div className="card-title">Daftar Tugas & Status</div>
              <div className="card-sub">{tugasFiltered.length} tugas pada {semester || '-'}</div>
            </div>
            <Badge variant="info">{tugasList.filter((t) => t.status !== 'Selesai').length} aktif</Badge>
          </div>
          <div className="table-wrap">
            <table className="table" style={{ minWidth: 560 }}>
              <thead>
                <tr><th>Tugas</th><th>Mata Kuliah</th><th>Deadline</th><th>Prioritas</th><th>Status</th></tr>
              </thead>
              <tbody>
                {tugasRows.map((t) => (
                  <tr key={t.id}>
                    <td className="cell-strong">{t.judul}</td>
                    <td>{t.mk}</td>
                    <td>{t.deadline}</td>
                    <td><Badge variant={t.prioritas === 'Tinggi' ? 'danger' : t.prioritas === 'Sedang' ? 'warning' : 'neutral'}>{t.prioritas}</Badge></td>
                    <td><Badge variant={tugasVariant[t.status]}>{t.status}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!loading && tugasRows.length === 0 && (
              <EmptyState
                icon={Search}
                title="Tugas tidak ditemukan"
                desc={q ? `Tidak ada hasil untuk "${q}".` : 'Belum ada tugas pada semester ini.'}
              />
            )}
          </div>
          {tugasFiltered.length > 0 && <Pagination page={tugasPageClamped} pageSize={TPAGE} total={tugasFiltered.length} onPage={setTugasPage} />}
        </div>
      )}
    </div>
  )
}

// ============================================================
// VIEW DOSEN / ADMIN
// ============================================================
function LecturerMonitoring() {
  const { user, toast } = useApp()
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('semua')
  const [page, setPage] = useState(1)
  const [mahasiswaBimbingan, setMahasiswaBimbingan] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const activeRef = useRef(true)

  const loadData = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const rows = await getMahasiswaBimbingan()
      if (activeRef.current) setMahasiswaBimbingan(rows || [])
    } catch (err) {
      if (activeRef.current) {
        setError(err?.response?.data?.message || 'Terjadi kesalahan saat mengambil data mahasiswa bimbingan.')
      }
    } finally {
      if (activeRef.current) setLoading(false)
    }
  }, [])

  useEffect(() => {
    activeRef.current = true
    loadData()
    return () => { activeRef.current = false }
  }, [loadData])

  const filtered = useMemo(() => {
    const q2 = q.trim().toLowerCase()
    return mahasiswaBimbingan.filter((m) => {
      const okQ = !q2 || m.nama.toLowerCase().includes(q2) || m.nim.includes(q2)
      const okS = status === 'semua' || m.status === status
      return okQ && okS
    })
  }, [mahasiswaBimbingan, q, status])

  const PAGE = 8
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE))
  const pageClamped = Math.min(page, totalPages)
  const rows = filtered.slice((pageClamped - 1) * PAGE, pageClamped * PAGE)

  const avgIpk = mahasiswaBimbingan.length
    ? (mahasiswaBimbingan.reduce((s, m) => s + Number(m.ipk || 0), 0) / mahasiswaBimbingan.length).toFixed(2)
    : '0.00'
  const avgKehadiran = mahasiswaBimbingan.length
    ? Math.round(mahasiswaBimbingan.reduce((s, m) => s + Number(m.kehadiran || 0), 0) / mahasiswaBimbingan.length)
    : 0

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Monitoring Akademik</h1>
          <p className="page-sub">
            {user.role === 'dosen' ? `Pantau nilai, IPK, dan perkembangan ${user.totalMahasiswa} mahasiswa bimbingan Anda.` : 'Pantau perkembangan akademik seluruh mahasiswa.'}
          </p>
        </div>
        <div className="page-header-actions">
          <select className="input select filter-select" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); toast('success', 'Filter diterapkan', `Status: ${e.target.value === 'semua' ? 'Semua status' : e.target.value}`) }}>
            <option value="semua">Semua Status</option>
            <option value="Aman">Aman</option>
            <option value="Perlu Perhatian">Perlu Perhatian</option>
            <option value="Kritis">Kritis</option>
          </select>
          <SearchInput value={q} onChange={(v) => { setQ(v); setPage(1) }} placeholder="Cari nama / NIM mahasiswa..." />
        </div>
      </div>

      {loading && <LoadingState message="Memuat data mahasiswa bimbingan..." />}
      {error && <ErrorState message={error} onRetry={loadData} />}

      <div className="grid grid-4 mb-2">
        <div className="stat-card"><div><div className="stat-label">Mahasiswa</div><div className="stat-value">{filtered.length}</div></div><div className="stat-icon blue"><GraduationCap size={25} /></div></div>
        <div className="stat-card"><div><div className="stat-label">Rata-rata IPK</div><div className="stat-value">{avgIpk}</div></div><div className="stat-icon gold"><TrendingUp size={25} /></div></div>
        <div className="stat-card"><div><div className="stat-label">Rata-rata Kehadiran</div><div className="stat-value">{avgKehadiran}%</div></div><div className="stat-icon green"><CheckCircle2 size={25} /></div></div>
        <div className="stat-card"><div><div className="stat-label">Perlu Perhatian</div><div className="stat-value">{mahasiswaBimbingan.filter((m) => m.status !== 'Aman').length}</div></div><div className="stat-icon red"><Search size={25} /></div></div>
      </div>

      <div className="card">
        <div className="card-head">
          <div>
            <div className="card-title">Daftar Mahasiswa</div>
            <div className="card-sub">IPK, SKS, kehadiran, dan status akademik terkini</div>
          </div>
          {!isApiMode() && <Badge variant="gold">DEMO</Badge>}
        </div>
        <div className="table-wrap">
          <table className="table" style={{ minWidth: 760 }}>
            <thead>
              <tr><th>Nama Mahasiswa</th><th>IPK</th><th>SKS</th><th>Kehadiran</th><th>Status</th></tr>
            </thead>
            <tbody>
              {rows.map((m) => (
                <tr key={m.nim}>
                  <td>
                    <div className="cell-user">
                      <Avatar name={m.nama} size="sm" />
                      <div>
                        <div className="u-name">{m.nama}</div>
                        <div className="u-sub">NIM {m.nim} · Angkatan {m.angkatan}</div>
                      </div>
                    </div>
                  </td>
                  <td className="cell-strong">{Number(m.ipk || 0).toFixed(2)}</td>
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
                </tr>
              ))}
            </tbody>
          </table>
          {!loading && rows.length === 0 && (
            <EmptyState
              icon={Search}
              title="Mahasiswa tidak ditemukan"
              desc={q ? `Tidak ada hasil untuk "${q}".` : 'Belum ada data mahasiswa.'}
            />
          )}
        </div>
        {filtered.length > 0 && <Pagination page={pageClamped} pageSize={PAGE} total={filtered.length} onPage={setPage} />}
      </div>
    </div>
  )
}

export default function MonitoringPage() {
  const { user } = useApp()
  return user.role === 'mahasiswa' ? <StudentMonitoring /> : <LecturerMonitoring />
}
