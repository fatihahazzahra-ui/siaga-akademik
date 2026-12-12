import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  TrendingUp, BookOpenCheck, ShieldCheck, UserCheck, ChevronDown, ArrowRight,
  ClipboardList, Clock, AlertTriangle, CalendarClock, CheckCircle2, Loader2,
} from 'lucide-react'
import { Line } from 'react-chartjs-2'
import { useApp } from '../../context/AppContext'
import { StatCard, Badge, statusVariant, NotifItem } from '../../components/common'
import { getRiwayatSemester, getTugas } from '../../services/dataService'
import { chartColors, lineOptions } from '../../charts/setup'

const tugasVariant = {
  'Belum Dikerjakan': 'danger',
  'Dikerjakan': 'warning',
  'Selesai': 'success',
}

export default function StudentDashboard() {
  const { user, myNotifs, markNotifRead, toast } = useApp()
  const nav = useNavigate()
  const [semester, setSemester] = useState('Genap 2025/2026')
  const semesters = ['Genap 2025/2026', 'Ganjil 2025/2026', 'Genap 2024/2025']
  const [riwayatSemester, setRiwayatSemester] = useState([])
  const [tugasList, setTugasList] = useState([])

  useEffect(() => {
    let active = true
    Promise.all([getRiwayatSemester(), getTugas()]).then(([riw, tgs]) => {
      if (!active) return
      setRiwayatSemester(riw || [])
      setTugasList(tgs || [])
    })
    return () => { active = false }
  }, [])

  const chartData = useMemo(() => {
    const labels = riwayatSemester.map((r) => r.semester.replace('20', "'").replace('20', "'"))
    return {
      labels,
      datasets: [
        {
          label: 'IPS',
          data: riwayatSemester.map((r) => r.ips),
          borderColor: chartColors.blue,
          backgroundColor: 'rgba(91,141,239,0.12)',
          fill: true,
          tension: 0.42,
          borderWidth: 2.6,
          pointRadius: 3.6,
          pointBackgroundColor: '#fff',
          pointBorderColor: chartColors.blue,
          pointBorderWidth: 2.2,
        },
        {
          label: 'IPK',
          data: riwayatSemester.map((r) => r.ipk),
          borderColor: chartColors.gold,
          backgroundColor: 'transparent',
          borderDash: [6, 5],
          tension: 0.42,
          borderWidth: 2.4,
          pointRadius: 3.2,
          pointBackgroundColor: '#fff',
          pointBorderColor: chartColors.gold,
          pointBorderWidth: 2.2,
        },
      ],
    }
  }, [riwayatSemester])

  const openTugas = tugasList.filter((t) => t.status !== 'Selesai')
  const semuaTugas = tugasList
  const selesai = semuaTugas.filter((t) => t.status === 'Selesai').length

  return (
    <div className="page">
      {/* Sapaan + pilihan semester */}
      <div className="greet-row">
        <div>
          <div className="flex" style={{ gap: 10, flexWrap: 'wrap' }}>
            <h1>Halo, {user.shortName}!</h1>
            <Badge variant="gold">DEMO</Badge>
          </div>
          <p className="greet-sub">Berikut ringkasan perjalanan akademikmu semester ini.</p>
        </div>
        <div className="flex" style={{ gap: 10 }}>
          <div style={{ position: 'relative' }}>
            <select className="input select" style={{ borderRadius: 999, paddingRight: 16, paddingLeft: 40, width: 208, maxWidth: '100%' }} value={semester} onChange={(e) => { setSemester(e.target.value); toast('success', 'Semester diganti', `Menampilkan data ${e.target.value}.`) }}>
              {semesters.map((s) => <option key={s} value={s}>Semester {s}</option>)}
            </select>
            <CalendarClock size={16} style={{ position: 'absolute', left: 14, top: 12, color: 'var(--text-muted)' }} />
          </div>
        </div>
      </div>

      {/* Kartu ringkasan */}
      <div className="grid grid-4 mb-2">
        <StatCard icon={TrendingUp} color="blue" label="IPK Saat Ini" value={user.ipk.toFixed(2)} foot="Naik 0.04 dari semester lalu" footIcon={ArrowRight} />
        <StatCard icon={BookOpenCheck} color="gold" label="SKS Ditempuh" value={`${user.sksTempuh} / ${user.sksTotal}`} foot="dari rencana studi semester ini" />
        <StatCard icon={ShieldCheck} color="green" label="Status Akademik" value={user.status} foot="Tidak ada indikasi kendala" />
        <StatCard icon={UserCheck} color="purple" label="Kehadiran" value={`${user.kehadiran}%`} foot="Rata-rata seluruh mata kuliah" />
      </div>

      {/* Grafik + notifikasi */}
      <div className="grid grid-7-5 mb-2">
        <div className="card">
          <div className="card-head">
            <div>
              <div className="card-title">Perkembangan Akademik</div>
              <div className="card-sub">Tren IPS dan IPK per semester</div>
            </div>
            <Badge variant="info">6 Semester</Badge>
          </div>
          <div className="chart-box" style={{ height: 262 }}>
            <Line data={chartData} options={lineOptions} />
          </div>
        </div>

        <div className="card">
          <div className="card-head">
            <div className="card-title">Notifikasi Terbaru</div>
            <Link to="/app/notifikasi" className="link">Lihat Semua <ArrowRight size={13} /></Link>
          </div>
          <div className="notif-list">
            {myNotifs.slice(0, 3).map((n) => (
              <NotifItem key={n.id} notif={n} compact onClick={() => markNotifRead(n.id)} />
            ))}
          </div>
        </div>
      </div>

      {/* Tugas + kehadiran */}
      <div className="grid grid-7-5">
        <div className="card">
          <div className="card-head">
            <div>
              <div className="card-title"><ClipboardList size={18} /> Daftar Tugas</div>
              <div className="card-sub">{selesai} dari {semuaTugas.length} tugas selesai</div>
            </div>
            <Link to="/app/monitoring" className="link">Monitoring <ArrowRight size={13} /></Link>
          </div>

          <div className="table-wrap">
            <table className="table" style={{ minWidth: 620 }}>
              <thead>
                <tr>
                  <th>Tugas</th>
                  <th>Mata Kuliah</th>
                  <th>Deadline</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {semuaTugas.slice(0, 5).map((t) => (
                  <tr key={t.id}>
                    <td className="cell-strong">{t.judul}</td>
                    <td>{t.mk}</td>
                    <td>
                      <span className="flex" style={{ gap: 6 }}>
                        <Clock size={14} color="var(--text-faint)" />
                        {t.deadline}
                      </span>
                    </td>
                    <td>
                      <Badge variant={tugasVariant[t.status]}>{t.status}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="card-head">
            <div className="card-title"><AlertTriangle size={18} /> Perlu Perhatian</div>
          </div>
          <div className="callout warning" style={{ marginBottom: 14 }}>
            <AlertTriangle size={19} className="c-icon" />
            <div>
              <b>Kehadiran Sistem Operasi 78%</b>
              <div className="text-small" style={{ marginTop: 2 }}>
                Mendekati batas minimal 75%. Hadiri pertemuan tersisa agar tetap dapat mengikuti ujian akhir.
              </div>
            </div>
          </div>
          <div className="callout info">
            <CalendarClock size={19} className="c-icon" />
            <div>
              <b>Konsultasi dosen wali</b>
              <div className="text-small" style={{ marginTop: 2 }}>
                Selasa, 15 Des 2026 · 10.00–11.00 bersama {user.dosenWali}.
              </div>
            </div>
          </div>
          <div className="flex mt-2" style={{ gap: 10 }}>
            <button className="btn btn-secondary btn-sm" onClick={() => nav('/app/early-warning')}>Lihat Detail Peringatan</button>
            <button className="btn btn-accent btn-sm" onClick={() => nav('/app/pendampingan')}>
              {openTugas.length > 0 ? `${openTugas.length} tugas aktif` : 'Lihat Pendampingan'} <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
