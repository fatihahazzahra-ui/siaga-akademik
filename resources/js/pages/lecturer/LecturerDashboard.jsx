import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Users, AlertTriangle, FileWarning, ChevronRight, ArrowRight,
  CalendarClock, TrendingUp, Eye,
} from 'lucide-react'
import { Line, Bar } from 'react-chartjs-2'
import { useApp } from '../../context/AppContext'
import { StatCard, Badge, statusVariant, Avatar, NotifItem } from '../../components/common'
import { getMahasiswaBimbingan, getPerkembanganBimbingan, getJadwalDosen } from '../../services/dataService'
import { chartColors, lineOptions } from '../../charts/setup'

export default function LecturerDashboard() {
  const { user, myNotifs, markNotifRead } = useApp()
  const [chartMode, setChartMode] = useState('ipk') // ipk | status
  const [mahasiswaBimbingan, setMahasiswaBimbingan] = useState([])
  const [perkembangan, setPerkembangan] = useState({ labels: [], rataIPK: [], aman: [], perhatian: [] })
  const [jadwalDosen, setJadwalDosen] = useState([])

  useEffect(() => {
    let active = true
    Promise.all([getMahasiswaBimbingan(), getPerkembanganBimbingan(), getJadwalDosen()]).then(([mhs, prog, jdw]) => {
      if (!active) return
      setMahasiswaBimbingan(mhs || [])
      if (prog) setPerkembangan(prog)
      setJadwalDosen(jdw || [])
    })
    return () => { active = false }
  }, [])

  const ipkChart = useMemo(() => ({
    labels: perkembangan.labels,
    datasets: [{
      label: 'Rata-rata IPK Bimbingan',
      data: perkembangan.rataIPK,
      borderColor: chartColors.blue,
      backgroundColor: 'rgba(91,141,239,0.12)',
      fill: true,
      tension: 0.4,
      borderWidth: 2.6,
      pointRadius: 3.6,
      pointBackgroundColor: '#fff',
      pointBorderColor: chartColors.blue,
      pointBorderWidth: 2.2,
    }],
  }), [perkembangan])

  const statusChart = useMemo(() => ({
    labels: perkembangan.labels,
    datasets: [
      { label: 'Aman', data: perkembangan.aman, backgroundColor: chartColors.blue, borderRadius: 6, barPercentage: 0.6, categoryPercentage: 0.7 },
      { label: 'Perlu Perhatian', data: perkembangan.perhatian, backgroundColor: chartColors.gold, borderRadius: 6, barPercentage: 0.6, categoryPercentage: 0.7 },
    ],
  }), [perkembangan])

  const barOpts = {
    ...lineOptions,
    scales: {
      x: { stacked: true, grid: { display: false }, border: { display: false } },
      y: { stacked: true, min: 0, grid: { color: '#EEF2F9' }, border: { display: false } },
    },
  }

  const perhatian = mahasiswaBimbingan.filter((m) => m.status !== 'Aman')

  return (
    <div className="page">
      <div className="greet-row">
        <div>
          <div className="flex" style={{ gap: 10, flexWrap: 'wrap' }}>
            <h1>Halo, {user.shortName}!</h1>
            <Badge variant="gold">DEMO</Badge>
          </div>
          <p className="greet-sub">Pantau perkembangan {user.totalMahasiswa} mahasiswa bimbingan Anda.</p>
        </div>
        <Badge variant="info">Semester Genap 2025/2026</Badge>
      </div>

      <div className="grid grid-3 mb-2">
        <StatCard icon={Users} color="blue" label="Total Mahasiswa" value={user.totalMahasiswa} foot="Teknik Informatika · 2 angkatan" />
        <StatCard icon={AlertTriangle} color="gold" label="Dalam Perhatian" value={user.dalamPerhatian} foot="Perlu tindak lanjut segera" />
        <StatCard icon={FileWarning} color="red" label="Laporan Kendala" value={user.laporanKendala} foot="Menunggu & sedang diproses" />
      </div>

      <div className="grid grid-7-5 mb-2">
        <div className="card">
          <div className="card-head">
            <div>
              <div className="card-title"><TrendingUp size={18} /> Grafik Perkembangan Mahasiswa</div>
              <div className="card-sub">Rata-rata IPK & distribusi status bimbingan</div>
            </div>
            <div className="pill-tabs">
              <button className={`pill-tab ${chartMode === 'ipk' ? 'active' : ''}`} onClick={() => setChartMode('ipk')}>IPK</button>
              <button className={`pill-tab ${chartMode === 'status' ? 'active' : ''}`} onClick={() => setChartMode('status')}>Status</button>
            </div>
          </div>
          <div className="chart-box" style={{ height: 250 }}>
            {chartMode === 'ipk' ? <Line data={ipkChart} options={lineOptions} /> : <Bar data={statusChart} options={barOpts} />}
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

      <div className="grid grid-7-5">
        <div className="card">
          <div className="card-head">
            <div>
              <div className="card-title">Daftar Mahasiswa Bimbingan</div>
              <div className="card-sub">Termasuk yang paling memerlukan perhatian</div>
            </div>
            <Link to="/app/mahasiswa-bimbingan" className="link">Lihat Semua <ArrowRight size={13} /></Link>
          </div>
          <div className="table-wrap">
            <table className="table" style={{ minWidth: 560 }}>
              <thead>
                <tr>
                  <th>Nama Mahasiswa</th>
                  <th>IPK</th>
                  <th>Status</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {[...perhatian, ...mahasiswaBimbingan.filter((m) => m.status === 'Aman').slice(0, 4)].slice(0, 7).map((m) => (
                  <tr key={m.nim}>
                    <td>
                      <div className="cell-user">
                        <Avatar name={m.nama} size="sm" />
                        <div>
                          <div className="u-name">{m.nama}</div>
                          <div className="u-sub">NIM {m.nim}</div>
                        </div>
                      </div>
                    </td>
                    <td className="cell-strong">{m.ipk.toFixed(2)}</td>
                    <td><Badge variant={statusVariant(m.status)}>{m.status}</Badge></td>
                    <td>
                      <Link to="/app/mahasiswa-bimbingan" className="btn btn-secondary btn-xs">Lihat</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="card-head">
            <div>
              <div className="card-title"><CalendarClock size={18} /> Jadwal Pendampingan</div>
              <div className="card-sub">Konsultasi terdekat</div>
            </div>
            <Link to="/app/pendampingan" className="link">Kelola <ArrowRight size={13} /></Link>
          </div>
          <div className="notif-list">
            {jadwalDosen.slice(0, 4).map((j) => (
              <div key={j.id} className="notif-item" style={{ cursor: 'default' }}>
                <div className="n-icon purple"><CalendarClock size={19} /></div>
                <div className="n-content">
                  <div className="n-title">{j.mahasiswa}</div>
                  <div className="n-desc">{j.topik}</div>
                  <div className="n-time">
                    <CalendarClock size={11} /> {j.tanggal} · {j.jam}
                    <ChevronRight size={11} /> <Badge variant={statusVariant(j.status)}>{j.status}</Badge>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
