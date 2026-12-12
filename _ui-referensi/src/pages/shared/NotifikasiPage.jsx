import { useMemo, useState } from 'react'
import { CheckCheck, BellRing, Inbox } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { PillTabs, NotifItem, EmptyState } from '../../components/common'

export default function NotifikasiPage() {
  const { user, myNotifs, markNotifRead, markAllNotifsRead, unreadCount, toast } = useApp()
  const [tab, setTab] = useState('semua')

  const kategoriSet = useMemo(
    () => [...new Set(myNotifs.map((n) => n.kategori))],
    [myNotifs]
  )

  const filtered = useMemo(() => {
    if (tab === 'semua') return myNotifs
    if (tab === 'unread') return myNotifs.filter((n) => n.unread)
    return myNotifs.filter((n) => n.kategori === tab)
  }, [myNotifs, tab])

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Notifikasi</h1>
          <p className="page-sub">Semua pemberitahuan akademik Anda di satu tempat.</p>
        </div>
        <div className="page-header-actions">
          <button
            className="btn btn-outline btn-sm"
            onClick={() => {
              markAllNotifsRead()
              toast('success', 'Berhasil', 'Semua notifikasi ditandai sudah dibaca.')
            }}
          >
            <CheckCheck size={15} /> Tandai Semua Dibaca
          </button>
        </div>
      </div>

      <div className="flex mb-2" style={{ flexWrap: 'wrap', gap: 10 }}>
        <PillTabs
          active={tab}
          onChange={setTab}
          tabs={[
            { id: 'semua', label: 'Semua', count: myNotifs.length },
            { id: 'unread', label: 'Belum Dibaca', count: unreadCount, icon: BellRing },
            ...kategoriSet.map((k) => ({ id: k, label: k })),
          ]}
        />
      </div>

      <div className="card">
        {filtered.length === 0 ? (
          <EmptyState
            icon={Inbox}
            title="Tidak ada notifikasi"
            desc={tab === 'unread' ? 'Semua notifikasi sudah Anda baca. Kerja bagus!' : 'Belum ada notifikasi pada kategori ini.'}
          />
        ) : (
          <div className="notif-list">
            {filtered.map((n) => (
              <NotifItem
                key={n.id}
                notif={n}
                onClick={() => {
                  if (n.unread) markNotifRead(n.id)
                }}
              />
            ))}
          </div>
        )}
      </div>

      <p className="text-small text-muted mt-2" style={{ textAlign: 'center' }}>
        Menampilkan {filtered.length} notifikasi untuk {user.roleLabel.toLowerCase()} · data simulasi demo
      </p>
    </div>
  )
}
