import { useEffect, useMemo, useState } from 'react'
import { History, TrendingUp, BookOpenCheck, Award } from 'lucide-react'
import { Line } from 'react-chartjs-2'
import { useApp } from '../../context/AppContext'
import { StatCard, Badge } from '../../components/common'
import { getMataKuliah, getRiwayatSemester } from '../../services/dataService'
import { chartColors, lineOptions } from '../../charts/setup'

export default function RiwayatAkademikPage() {
  const { user } = useApp()
  const anak = user.anak
  const [riwayatSemester, setRiwayatSemester] = useState([])
  const [mataKuliah, setMataKuliah] = useState([])

  useEffect(() => {
    let active = true
    Promise.all([getRiwayatSemester(), getMataKuliah()]).then(([riw, mk]) => {
      if (!active) return
      setRiwayatSemester(riw || [])
      setMataKuliah(mk || [])
    })
    return () => { active = false }
  }, [])

  const chart = useMemo(() => ({
    labels: riwayatSemester.map((r) => r.semester.replace('2023/', "'23/").replace('2024/', "'24/").replace('2025/', "'25/").replace('20', '')),
    datasets: [
      {
        label: 'IPS', data: riwayatSemester.map((r) => r.ips),
        borderColor: chartColors.blue, backgroundColor: 'rgba(91,141,239,0.1)', fill: true,
        tension: 0.4, borderWidth: 2.4, pointRadius: 3, pointBackgroundColor: '#fff', pointBorderColor: chartColors.blue, pointBorderWidth: 2,
      },
      {
        label: 'IPK', data: riwayatSemester.map((r) => r.ipk),
        borderColor: chartColors.gold, tension: 0.4, borderWidth: 2, borderDash: [6, 5],
        pointRadius: 2.6, pointBackgroundColor: '#fff', pointBorderColor: chartColors.gold, pointBorderWidth: 2,
      },
    ],
  }), [riwayatSemester])

  const totalSks = riwayatSemester.reduce((s, r) => s + r.sks, 0)

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Riwayat Akademik</h1>
          <p className="page-sub">Perjalanan studi {anak.name} dari semester ke semester.</p>
        </div>
        <Badge variant="gold">DEMO</Badge>
      </div>

      <div className="grid grid-4 mb-2">
        <StatCard icon={TrendingUp} color="blue" label="IPK Terkini" value={anak.ipk.toFixed(2)} foot="Konsisten meningkat" />
        <StatCard icon={BookOpenCheck} color="gold" label="Total SKS Lulus" value={totalSks} foot="6 semester" />
        <StatCard icon={History} color="purple" label="Semester Ditempuh" value={riwayatSemester.length} foot="Tanpa cuti akademik" />
        <StatCard icon={Award} color="green" label="IPS Tertinggi" value="3.85" foot="Ganjil 2025/2026" />
      </div>

      <div className="card mb-2">
        <div className="card-head">
          <div>
            <div className="card-title">Grafik IPS & IPK per Semester</div>
            <div className="card-sub">Tren prestasi kumulatif {anak.name}</div>
          </div>
        </div>
        <div className="chart-box" style={{ height: 260 }}>
          <Line data={chart} options={lineOptions} />
        </div>
      </div>

      <div className="card mb-2">
        <div className="card-head">
          <div>
            <div className="card-title">Riwayat Semester</div>
            <div className="card-sub">IPS, IPK, dan SKS tiap semester</div>
          </div>
        </div>
        <div className="table-wrap">
          <table className="table" style={{ minWidth: 520 }}>
            <thead>
              <tr><th>Semester</th><th>IPS</th><th>IPK</th><th>SKS</th><th>Status</th></tr>
            </thead>
            <tbody>
              {riwayatSemester.map((r) => (
                <tr key={r.semester}>
                  <td className="cell-strong">{r.semester}</td>
                  <td>{r.ips.toFixed(2)}</td>
                  <td>{r.ipk.toFixed(2)}</td>
                  <td>{r.sks}</td>
                  <td><Badge variant={r.status === 'Berjalan' ? 'info' : 'success'}>{r.status}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <div className="card-head">
          <div>
            <div className="card-title">Nilai Semester Berjalan</div>
            <div className="card-sub">Semester Genap 2025/2026</div>
          </div>
        </div>
        <div className="table-wrap">
          <table className="table" style={{ minWidth: 480 }}>
            <thead>
              <tr><th>Mata Kuliah</th><th>SKS</th><th>Nilai</th></tr>
            </thead>
            <tbody>
              {mataKuliah.map((m) => (
                <tr key={m.kode}>
                  <td>
                    <div className="cell-strong">{m.nama}</div>
                    <div className="text-small text-muted">{m.kode}</div>
                  </td>
                  <td>{m.sks}</td>
                  <td><span className="badge badge-info" style={{ fontSize: 12.5, padding: '4px 13px' }}>{m.nilai}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-small text-muted mt-2">
          Informasi ditampilkan sesuai izin akses yang diberikan mahasiswa (lihat menu Persetujuan Akses pada akun mahasiswa).
        </p>
      </div>
    </div>
  )
}
