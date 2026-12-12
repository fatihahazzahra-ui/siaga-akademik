import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Users, UserCheck, HeartHandshake, Activity, ArrowRight, TrendingUp,
} from 'lucide-react'
import { Bar, Line } from 'react-chartjs-2'
import { useApp } from '../../context/AppContext'
import { StatCard, Badge, NotifItem } from '../../components/common'
import { getAdminDashboardData } from '../../services/dataService'
import { notifIconMap } from '../../components/common'
import { chartColors, barOptions, lineOptions } from '../../charts/setup'

export default function AdminDashboard() {
  const { user, myNotifs, markNotifRead } = useApp()
  const [dashData, setDashData] = useState({
    aktivitasSistem: [],
    aktivitasTerbaru: [],
    statistikPengguna: { labels: [], mahasiswa: [], orangTua: [], dosen: [] },
  })

  useEffect(() => {
    let active = true
    getAdminDashboardData().then((res) => {
      if (active && res) setDashData(res)
    })
    return () => { active = false }
  }, [])

  const { aktivitasSistem, aktivitasTerbaru, statistikPengguna } = dashData

  const aktivitasChart = useMemo(() => ({
    labels: ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'],
    datasets: [{
      label: 'Aktivitas',
      data: aktivitasSistem,
      backgroundColor: chartColors.blueSoft,
      hoverBackgroundColor: chartColors.blue,
      borderRadius: 7,
      barPercentage: 0.62,
      categoryPercentage: 0.68,
    }],
  }), [aktivitasSistem])

  const usersChart = useMemo(() => ({
    labels: statistikPengguna.labels,
    datasets: [
      {
        label: 'Mahasiswa',
        data: statistikPengguna.mahasiswa,
        borderColor: chartColors.blue,
        backgroundColor: 'rgba(91,141,239,0.12)',
        fill: true,
        tension: 0.4,
        borderWidth: 2.4,
        pointRadius: 3,
        pointBackgroundColor: '#fff',
        pointBorderColor: chartColors.blue,
        pointBorderWidth: 2,
      },
      {
        label: 'Orang Tua',
        data: statistikPengguna.orangTua,
        borderColor: chartColors.gold,
        backgroundColor: 'transparent',
        tension: 0.4,
        borderWidth: 2.2,
        pointRadius: 3,
        pointBackgroundColor: '#fff',
        pointBorderColor: chartColors.gold,
        pointBorderWidth: 2,
      },
      {
        label: 'Dosen',
        data: statistikPengguna.dosen,
        borderColor: chartColors.navy,
        backgroundColor: 'transparent',
        tension: 0.4,
        borderWidth: 2,
        borderDash: [5, 4],
        pointRadius: 2.6,
        pointBackgroundColor: '#fff',
        pointBorderColor: chartColors.navy,
        pointBorderWidth: 2,
      },
    ],
  }), [statistikPengguna])

  const growthOpts = {
    ...lineOptions,
    scales: {
      x: { grid: { display: false }, border: { display: false } },
      y: { grid: { color: '#EEF2F9' }, border: { display: false }, ticks: { callback: (v) => (v >= 1000 ? `${(v / 1000).toFixed(1)}rb` : v) } },
    },
  }

  return (
    <div className="page">
      <div className="greet-row">
        <div>
          <div className="flex" style={{ gap: 10, flexWrap: 'wrap' }}>
            <h1>Selamat datang, {user.shortName}!</h1>
            <Badge variant="gold">DEMO</Badge>
          </div>
          <p className="greet-sub">Kelola seluruh data dan pantau sistem dengan mudah.</p>
        </div>
        <Badge variant="info">Semester Genap 2025/2026</Badge>
      </div>

      <div className="grid grid-4 mb-2">
        <StatCard icon={Users} color="blue" label="Total Mahasiswa" value="1.245" foot="+55 bulan ini" />
        <StatCard icon={UserCheck} color="purple" label="Total Dosen" value="128" foot="+4 bulan ini" />
        <StatCard icon={HeartHandshake} color="green" label="Total Orang Tua" value="1.100" foot="+80 bulan ini" />
        <StatCard icon={Activity} color="gold" label="Aktivitas Mingguan" value="5.770" foot="Login & transaksi sistem" />
      </div>

      <div className="grid grid-7-5 mb-2">
        <div className="card">
          <div className="card-head">
            <div>
              <div className="card-title"><Activity size={18} /> Aktivitas Sistem</div>
              <div className="card-sub">Volume aktivitas per hari · 8–14 Des 2026</div>
            </div>
            <Badge variant="info">Minggu ini</Badge>
          </div>
          <div className="chart-box" style={{ height: 240 }}>
            <Bar data={aktivitasChart} options={barOptions} />
          </div>
        </div>

        <div className="card">
          <div className="card-head">
            <div className="card-title">Notifikasi</div>
            <Link to="/app/notifikasi" className="link">Lihat Semua <ArrowRight size={13} /></Link>
          </div>
          <div className="notif-list">
            {myNotifs.slice(0, 4).map((n) => (
              <NotifItem key={n.id} notif={n} compact onClick={() => markNotifRead(n.id)} />
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-7-5">
        <div className="card">
          <div className="card-head">
            <div>
              <div className="card-title"><TrendingUp size={18} /> Statistik Pengguna</div>
              <div className="card-sub">Pertumbuhan akun aktif 6 bulan terakhir</div>
            </div>
            <Link to="/app/kelola/mahasiswa" className="link">Kelola Data <ArrowRight size={13} /></Link>
          </div>
          <div className="chart-box" style={{ height: 250 }}>
            <Line data={usersChart} options={growthOpts} />
          </div>
        </div>

        <div className="card">
          <div className="card-head">
            <div className="card-title">Aktivitas Terbaru</div>
            <Badge variant="gold">Real-time</Badge>
          </div>
          <div className="notif-list">
            {aktivitasTerbaru.map((a) => {
              const Icon = notifIconMap[a.icon] || Activity
              return (
                <div key={a.id} className="notif-item" style={{ cursor: 'default' }}>
                  <div className={`n-icon ${a.color}`}><Icon size={19} /></div>
                  <div className="n-content">
                    <div className="n-title">{a.title}</div>
                    <div className="n-desc">{a.desc}</div>
                    <div className="n-time">{a.time}</div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
