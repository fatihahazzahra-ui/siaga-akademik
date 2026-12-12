import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  TrendingUp, BookOpenCheck, UserCheck, ShieldCheck, ArrowRight,
  ClipboardList, Clock, BellRing, GraduationCap,
} from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { StatCard, Badge, NotifItem, Avatar } from '../../components/common'
import { getTugas } from '../../services/dataService'
import { ParentIllustration } from '../../components/illustrations'

const tugasVariant = {
  'Belum Dikerjakan': 'danger',
  'Dikerjakan': 'warning',
  'Selesai': 'success',
}

export default function ParentDashboard() {
  const { user, myNotifs, markNotifRead } = useApp()
  const anak = user.anak
  const [tugasList, setTugasList] = useState([])

  useEffect(() => {
    let active = true
    getTugas().then((rows) => {
      if (active) setTugasList(rows || [])
    })
    return () => { active = false }
  }, [])

  const tugasAktif = tugasList.filter((t) => t.status !== 'Selesai')

  return (
    <div className="page">
      <div className="greet-row">
        <div>
          <div className="flex" style={{ gap: 10, flexWrap: 'wrap' }}>
            <h1>Selamat datang, {user.shortName}!</h1>
            <Badge variant="gold">DEMO</Badge>
          </div>
          <p className="greet-sub">Berikut ringkasan perkembangan studi putri Anda.</p>
        </div>
        <Badge variant="info">Semester Genap 2025/2026</Badge>
      </div>

      {/* Kartu profil mahasiswa terhubung */}
      <div className="card mb-2" style={{ padding: 26, position: 'relative', overflow: 'hidden', background: 'linear-gradient(115deg, #F5F9FF 0%, #FFFFFF 45%, #EDF4FD 100%)' }}>
        <div style={{ display: 'flex', gap: 26, alignItems: 'center', flexWrap: 'wrap', position: 'relative', zIndex: 1 }}>
          <div style={{ textAlign: 'center' }}>
            <Avatar name={anak.name} size="xl" ring />
            <div className="mt-1" style={{ fontWeight: 700, fontSize: 14, color: 'var(--navy-800)' }}>{anak.name}</div>
            <div className="text-small text-muted">NIM {anak.nim} · {anak.prodi}</div>
            <Badge variant="purple" icon={<GraduationCap size={12} />}>{anak.angkatan}</Badge>
            <div className="text-small text-muted" style={{ marginTop: 7, maxWidth: 180 }}>
              Dosen Wali: <b style={{ color: 'var(--navy-800)' }}>{anak.dosenWali}</b>
            </div>
          </div>

          <div style={{ flex: 1, minWidth: 250 }}>
            <div className="grid grid-2" style={{ gap: 12 }}>
              <div className="card" style={{ padding: '16px 18px', display: 'flex', gap: 13, alignItems: 'center' }}>
                <span className="stat-icon blue" style={{ width: 44, height: 44, borderRadius: 13 }}><TrendingUp size={21} /></span>
                <div>
                  <div className="stat-label" style={{ fontSize: 11.5 }}>IPK saat ini</div>
                  <div className="cell-strong" style={{ fontSize: 20 }}>{anak.ipk.toFixed(2)}</div>
                </div>
              </div>
              <div className="card" style={{ padding: '16px 18px', display: 'flex', gap: 13, alignItems: 'center' }}>
                <span className="stat-icon green" style={{ width: 44, height: 44, borderRadius: 13 }}><UserCheck size={21} /></span>
                <div>
                  <div className="stat-label" style={{ fontSize: 11.5 }}>Kehadiran</div>
                  <div className="cell-strong" style={{ fontSize: 20 }}>{anak.kehadiran}%</div>
                </div>
              </div>
            </div>
            <div className="callout success mt-2" style={{ padding: '12px 16px' }}>
              <ShieldCheck size={20} className="c-icon" />
              <div className="flex-between" style={{ flex: 1 }}>
                <span>Status Akademik</span>
                <b style={{ fontSize: 14 }}>{anak.status}</b>
              </div>
            </div>
          </div>
        </div>

        <div className="flex mt-2" style={{ gap: 10, flexWrap: 'wrap', position: 'relative', zIndex: 1 }}>
          <Link to="/app/riwayat" className="btn btn-secondary btn-sm">Riwayat Akademik <ArrowRight size={14} /></Link>
          <span className="text-small text-muted" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            Terhubung sejak <b style={{ color: 'var(--navy-800)' }}>Feb 2026</b>
          </span>
        </div>

        <div style={{ position: 'absolute', right: -12, bottom: -10, width: 168, maxWidth: '30%', pointerEvents: 'none', zIndex: 0 }}>
          <ParentIllustration style={{ width: '100%' }} />
        </div>
      </div>

      <div className="grid grid-4 mb-2">
        <StatCard icon={TrendingUp} color="blue" label="IPK" value={anak.ipk.toFixed(2)} foot="Naik dari 3.75" />
        <StatCard icon={BookOpenCheck} color="gold" label="SKS Ditempuh" value={`${anak.sksTempuh}/${anak.sksTotal}`} foot="Semester berjalan" />
        <StatCard icon={UserCheck} color="green" label="Kehadiran" value={`${anak.kehadiran}%`} foot="Rata-rata semua mata kuliah" />
        <StatCard icon={ShieldCheck} color="purple" label="Status Akademik" value={anak.status} foot="Tidak ada indikasi kendala" />
      </div>

      <div className="grid grid-7-5">
        <div className="card">
          <div className="card-head">
            <div>
              <div className="card-title"><ClipboardList size={18} /> Ringkasan Tugas</div>
              <div className="card-sub">{tugasAktif.length} tugas aktif · {tugasList.length - tugasAktif.length} selesai</div>
            </div>
            <Badge variant="gold">DEMO</Badge>
          </div>
          <div className="table-wrap">
            <table className="table" style={{ minWidth: 480 }}>
              <thead>
                <tr>
                  <th>Tugas</th>
                  <th>Deadline</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {tugasList.map((t) => (
                  <tr key={t.id}>
                    <td className="cell-strong">{t.judul}</td>
                    <td><span className="flex" style={{ gap: 6 }}><Clock size={14} color="var(--text-faint)" /> {t.deadline}</span></td>
                    <td><Badge variant={tugasVariant[t.status]}>{t.status}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-small text-muted mt-2" style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <BellRing size={13} /> Ringkasan ditampilkan sesuai izin akses yang diberikan Fatihah.
          </p>
        </div>

        <div className="card">
          <div className="card-head">
            <div className="card-title">Notifikasi Akademik</div>
            <Link to="/app/notifikasi" className="link">Lihat Semua <ArrowRight size={13} /></Link>
          </div>
          <div className="notif-list">
            {myNotifs.slice(0, 4).map((n) => (
              <NotifItem key={n.id} notif={n} compact onClick={() => markNotifRead(n.id)} />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
