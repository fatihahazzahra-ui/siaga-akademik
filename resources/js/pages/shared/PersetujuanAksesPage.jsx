import { useEffect, useState } from 'react'
import { Save, ShieldCheck, Users, CheckCircle2 } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { Badge, Avatar, izinIconMap } from '../../components/common'
import { getIzinAkses, saveIzinAkses } from '../../services/dataService'

export default function PersetujuanAksesPage() {
  const { user, toast } = useApp()
  const [izin, setIzin] = useState([])
  const [savedAt, setSavedAt] = useState(null)

  useEffect(() => {
    let active = true
    getIzinAkses().then((rows) => {
      if (active) setIzin(rows || [])
    })
    return () => { active = false }
  }, [])

  const allowedCount = izin.filter((i) => i.allowed).length

  const save = async () => {
    await saveIzinAkses(izin)
    setSavedAt(new Date().toLocaleString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }))
    toast('success', 'Pengaturan disimpan', `Persetujuan akses diperbarui. ${allowedCount} dari ${izin.length} informasi diizinkan.`)
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Persetujuan Akses Orang Tua</h1>
          <p className="page-sub">Tentukan informasi akademik mana saja yang boleh dilihat oleh orang tua Anda.</p>
        </div>
        <Badge variant="gold">DEMO</Badge>
      </div>

      {/* Kartu orang tua terhubung */}
      <div className="card mb-2" style={{ display: 'flex', gap: 18, alignItems: 'center', flexWrap: 'wrap' }}>
        <Avatar name="Rina Kartika" size="lg" />
        <div style={{ flex: 1, minWidth: 200 }}>
          <div className="flex" style={{ gap: 10, flexWrap: 'wrap' }}>
            <b style={{ fontSize: 14.5, color: 'var(--navy-800)' }}>Rina Kartika</b>
            <Badge variant="success" icon={<CheckCircle2 size={12} />}>Terhubung</Badge>
          </div>
          <div className="text-small text-muted mt-1">rina.kartika@gmail.com · Hubungan: Orang Tua / Ibu</div>
        </div>
        <div className="flex" style={{ gap: 10 }}>
          <div style={{ textAlign: 'center', padding: '10px 18px', background: 'var(--sky-bg)', borderRadius: 14 }}>
            <div style={{ fontWeight: 800, fontSize: 19, color: 'var(--navy-800)' }}>{allowedCount}</div>
            <div className="text-small text-muted">diizinkan</div>
          </div>
          <div style={{ textAlign: 'center', padding: '10px 18px', background: 'var(--danger-soft)', borderRadius: 14 }}>
            <div style={{ fontWeight: 800, fontSize: 19, color: 'var(--danger)' }}>{izin.length - allowedCount}</div>
            <div className="text-small text-muted">dibatasi</div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-head">
          <div>
            <div className="card-title"><Users size={18} /> Daftar Informasi Akademik</div>
            <div className="card-sub">Nyalakan untuk mengizinkan, matikan untuk merahasiakan</div>
          </div>
          {savedAt && <Badge variant="success" icon={<CheckCircle2 size={12} />}>Disimpan {savedAt}</Badge>}
        </div>

        <div>
          {izin.map((item) => {
            const Icon = izinIconMap[item.icon] || ShieldCheck
            return (
              <div className="perm-row" key={item.id}>
                <div className="p-main">
                  <span className={`p-icon stat-icon ${item.allowed ? 'blue' : 'neutral'}`} style={{ width: 44, height: 44, borderRadius: 13, background: item.allowed ? 'var(--info-soft)' : '#EFF2F8', color: item.allowed ? 'var(--blue-600)' : 'var(--text-muted)' }}>
                    <Icon size={20} />
                  </span>
                  <div>
                    <div className="p-title">{item.label}</div>
                    <div className="p-desc">{item.desc}</div>
                  </div>
                </div>
                <div className="flex" style={{ gap: 12 }}>
                  <Badge variant={item.allowed ? 'success' : 'neutral'}>{item.allowed ? 'Diizinkan' : 'Tidak Diizinkan'}</Badge>
                  <label className="toggle">
                    <input
                      type="checkbox"
                      checked={item.allowed}
                      onChange={(e) => setIzin((prev) => prev.map((p) => (p.id === item.id ? { ...p, allowed: e.target.checked } : p)))}
                    />
                    <span className="toggle-track" />
                  </label>
                </div>
              </div>
            )
          })}
        </div>

        <div className="callout info mt-2">
          <ShieldCheck size={19} className="c-icon" />
          <div className="text-small">
            Perubahan berlaku segera setelah disimpan. Orang tua tidak akan mendapat pemberitahuan saat Anda
            membatasi akses — privasi Anda sepenuhnya aman.
          </div>
        </div>

        <div className="flex mt-2" style={{ justifyContent: 'flex-end' }}>
          <button className="btn btn-primary" onClick={save}>
            <Save size={15} /> Simpan Pengaturan
          </button>
        </div>
      </div>
    </div>
  )
}
