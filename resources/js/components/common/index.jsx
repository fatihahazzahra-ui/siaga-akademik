import { useEffect, useRef, useState } from 'react'
import {
  X, Check, AlertTriangle, Info, Bell, ChevronLeft, ChevronRight, Search,
  FileText, MessageCircle, AlertCircle, Calendar, CheckCircle2, Database, User,
  TrendingUp, Paperclip, UploadCloud, GraduationCap, BarChart3, Heart, BookOpen,
  ClipboardList, History, ChevronDown, Loader2,
} from 'lucide-react'

// ============================================================
// LOGO — topi wisuda di atas buku (identitas SIAGA Akademik)
// ============================================================
export function Logo({ size = 38, dark = false }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-label="Logo SIAGA Akademik">
      <rect x="4" y="40" width="56" height="14" rx="4" fill="#F0B429" />
      <path d="M8 40 L26 45.5 L56 40 L56 43.5 L26 49 L8 44.5 Z" fill="#FFFFFF" />
      <path d="M32 6 L48.5 25 L32 19.5 L15.5 25 Z" fill={dark ? '#FFFFFF' : '#1B2A5E'} />
      <rect x="30.4" y="20" width="3.2" height="22" rx="1.6" fill={dark ? '#FFFFFF' : '#1B2A5E'} />
      <circle cx="32" cy="43.5" r="3" fill="#F0B429" />
      <circle cx="32" cy="43.5" r="1.4" fill="#1B2A5E" />
    </svg>
  )
}

export function BrandName({ light = false, sub = true }) {
  return (
    <span className="brand-text" style={{ lineHeight: 1.2 }}>
      <span className="t1" style={{ fontWeight: 800, fontSize: 16, letterSpacing: '0.8px', color: light ? '#FFFFFF' : '#1B2A5E', display: 'block' }}>
        SIAGA
      </span>
      <span className="t2" style={{ fontSize: 9.5, color: light ? '#A9C4EE' : '#5B8DEF', letterSpacing: '0.4px', fontWeight: 600, display: 'block' }}>
        {sub ? 'AKADEMIK' : 'AKADEMIK'}
      </span>
    </span>
  )
}

// ============================================================
// BADGE
// ============================================================
export function Badge({ variant = 'neutral', children, icon }) {
  return (
    <span className={`badge badge-${variant}`}>
      {icon}
      {children}
    </span>
  )
}

export function statusVariant(status) {
  const s = (status || '').toLowerCase()
  if (['aman', 'lulus', 'selesai', 'aktif', 'terhubung', 'disetujui', 'dijadwalkan', 'terkirim', 'sangat baik', 'baik'].includes(s)) return 'success'
  if (['perlu perhatian', 'menunggu', 'menunggu konfirmasi', 'diproses', 'berjalan', 'dikerjakan', 'menunggu verifikasi', 'dipantau'].includes(s)) return 'warning'
  if (['kritis', 'belum ditindaklanjuti', 'belum dikerjakan', 'ditolak', 'terlambat', 'nonaktif'].includes(s)) return 'danger'
  return 'neutral'
}

export function DemoBadge() {
  return <span className="badge-demo">DEMO</span>
}

// ============================================================
// AVATAR
// ============================================================
export function Avatar({ name = '?', size = 'md', ring = false, img = null }) {
  const cls = `avatar avatar-${size} ${ring ? 'avatar-ring' : ''}`
  if (img) {
    return (
      <span className={cls}>
        <img src={img} alt={name} />
      </span>
    )
  }
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase()
  return <span className={cls}>{initials}</span>
}

// ============================================================
// STAT CARD
// ============================================================
export function StatCard({ icon: Icon, color = 'blue', label, value, unit, foot, footIcon: FootIcon }) {
  return (
    <div className="stat-card">
      <div>
        <div className="stat-label">{label}</div>
        <div className="stat-value">
          {value}
          {unit ? <span className="unit">{unit}</span> : null}
        </div>
        {foot ? (
          <div className="stat-foot">
            {FootIcon ? <FootIcon size={14} /> : null}
            {foot}
          </div>
        ) : null}
      </div>
      {Icon ? (
        <div className={`stat-icon ${color}`}>
          <Icon size={25} />
        </div>
      ) : null}
    </div>
  )
}

// ============================================================
// MODAL
// ============================================================
export function Modal({ open, onClose, title, children, footer, size = '' }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && onClose?.()
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, onClose])

  if (!open) return null
  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}>
      <div className={`modal ${size ? `modal-${size}` : ''}`} role="dialog" aria-modal="true">
        <div className="modal-head">
          <h3>{title}</h3>
          <button className="modal-close" onClick={onClose} aria-label="Tutup">
            <X size={17} />
          </button>
        </div>
        <div className="modal-body">{children}</div>
        {footer ? <div className="modal-foot">{footer}</div> : null}
      </div>
    </div>
  )
}

export function ConfirmDialog({ open, onClose, onConfirm, title = 'Konfirmasi', message, confirmLabel = 'Ya, Lanjutkan', cancelLabel = 'Batal', variant = 'danger' }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      size="sm"
      title={title}
      footer={
        <>
          <button className="btn btn-outline" onClick={onClose}>{cancelLabel}</button>
          <button className={`btn ${variant === 'danger' ? 'btn-danger' : 'btn-primary'}`} onClick={onConfirm}>{confirmLabel}</button>
        </>
      }
    >
      <div style={{ textAlign: 'center', paddingBottom: 8 }}>
        <div className={`confirm-icon ${variant}`}>
          <AlertTriangle size={30} />
        </div>
        <p style={{ fontSize: 13.5, color: 'var(--text-body)', lineHeight: 1.7 }}>{message}</p>
      </div>
    </Modal>
  )
}

// ============================================================
// TOASTS (dipasang sekali di App)
// ============================================================
const toastIcons = { success: CheckCircle2, error: X, warning: AlertTriangle, info: Info }

export function ToastStack({ toasts, onDismiss }) {
  if (!toasts?.length) return null
  return (
    <div className="toast-stack">
      {toasts.map((t) => {
        const Icon = toastIcons[t.type] || Info
        return (
          <div key={t.id} className={`toast ${t.type}`}>
            <span className="t-icon"><Icon size={19} /></span>
            <div>
              <div className="t-title">{t.title}</div>
              {t.desc ? <div className="t-desc">{t.desc}</div> : null}
            </div>
            <button className="t-close" onClick={() => onDismiss(t.id)} aria-label="Tutup">
              <X size={15} />
            </button>
          </div>
        )
      })}
    </div>
  )
}

// ============================================================
// DROPDOWN
// ============================================================
export function Dropdown({ trigger, children, align = 'right', width = 220 }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    if (!open) return
    const onDoc = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [open])

  return (
    <div className="dd-wrap" ref={ref}>
      <div className="dd-btn" onClick={() => setOpen((o) => !o)}>{trigger}</div>
      {open ? (
        <div className="dd-menu" style={{ width, [align]: 0 }} onClick={() => setOpen(false)}>
          {children}
        </div>
      ) : null}
    </div>
  )
}

export function DropdownItem({ icon: Icon, children, onClick, danger }) {
  return (
    <button className={`dd-item ${danger ? 'danger' : ''}`} onClick={onClick}>
      {Icon ? <Icon size={16} /> : null}
      {children}
    </button>
  )
}

// ============================================================
// TABS
// ============================================================
export function PillTabs({ tabs, active, onChange }) {
  return (
    <div className="pill-tabs">
      {tabs.map((t) => (
        <button
          key={t.id}
          className={`pill-tab ${active === t.id ? 'active' : ''}`}
          onClick={() => onChange(t.id)}
        >
          {t.icon ? <t.icon size={15} /> : null}
          {t.label}
          {t.count !== undefined ? <span className="tab-count">{t.count}</span> : null}
        </button>
      ))}
    </div>
  )
}

// ============================================================
// PAGINATION
// ============================================================
export function Pagination({ page, pageSize, total, onPage }) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const start = total === 0 ? 0 : (page - 1) * pageSize + 1
  const end = Math.min(page * pageSize, total)

  const pages = []
  const push = (p) => { if (!pages.includes(p) && p >= 1 && p <= totalPages) pages.push(p) }
  push(1)
  for (let p = page - 1; p <= page + 1; p++) push(p)
  push(totalPages)
  pages.sort((a, b) => a - b)
  const withDots = []
  pages.forEach((p, i) => {
    if (i > 0 && p - pages[i - 1] > 1) withDots.push('…')
    withDots.push(p)
  })

  return (
    <div className="pagination">
      <span className="pg-info">Menampilkan {start}–{end} dari {total} data</span>
      <div className="pg-pages">
        <button className="pg-btn" disabled={page <= 1} onClick={() => onPage(page - 1)} aria-label="Sebelumnya">
          <ChevronLeft size={16} />
        </button>
        {withDots.map((p, i) =>
          p === '…' ? (
            <span key={`dot${i}`} className="pg-dots">…</span>
          ) : (
            <button key={p} className={`pg-btn ${p === page ? 'active' : ''}`} onClick={() => onPage(p)}>{p}</button>
          )
        )}
        <button className="pg-btn" disabled={page >= totalPages} onClick={() => onPage(page + 1)} aria-label="Berikutnya">
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  )
}

// ============================================================
// SEARCH INPUT
// ============================================================
export function SearchInput({ value, onChange, placeholder = 'Cari...' }) {
  return (
    <div className="search-box">
      <Search size={16} />
      <input
        className="input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
    </div>
  )
}

// ============================================================
// EMPTY STATE
// ============================================================
export function EmptyState({ icon: Icon = Search, title = 'Tidak ada data', desc = 'Coba ubah kata kunci atau filter pencarian.', children }) {
  return (
    <div className="empty-state">
      <div className="es-icon"><Icon size={30} /></div>
      <h4>{title}</h4>
      <p>{desc}</p>
      {children}
    </div>
  )
}

// ============================================================
// NOTIFICATION ITEM
// ============================================================
export const notifIconMap = {
  doc: FileText, chat: MessageCircle, alert: AlertCircle, calendar: Calendar,
  check: CheckCircle2, db: Database, user: User, chart: BarChart3, bell: Bell,
}

export function NotifItem({ notif, onClick, compact = false }) {
  const Icon = notifIconMap[notif.icon] || Bell
  return (
    <div className={`notif-item ${notif.unread ? 'unread' : ''}`} onClick={onClick} role="button" tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && onClick?.()}
    >
      <div className={`n-icon ${notif.color}`}>
        <Icon size={20} />
      </div>
      <div className="n-content">
        <div className="n-title">
          <span>{notif.title}</span>
          <Badge variant={notif.color === 'red' ? 'danger' : notif.color === 'blue' ? 'info' : notif.color === 'green' ? 'success' : notif.color === 'purple' ? 'purple' : 'warning'}>
            {notif.kategori}
          </Badge>
        </div>
        {!compact && <div className="n-desc">{notif.desc}</div>}
        <div className="n-time"><Clock12 /> {notif.time}</div>
      </div>
    </div>
  )
}

function Clock12() {
  return (
    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" />
    </svg>
  )
}

// ============================================================
// UPLOAD ZONE (visual, simulasi)
// ============================================================
export function UploadZone({ file, onPick, onClear }) {
  const inputRef = useRef(null)

  const handleFiles = (e) => {
    const f = e.target.files?.[0]
    if (f) onPick({ name: f.name, size: (f.size / 1024).toFixed(0) })
    e.target.value = ''
  }

  return (
    <div>
      <div className="upload-zone" onClick={() => inputRef.current?.click()}>
        <div className="uz-icon"><UploadCloud size={22} /></div>
        <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--navy-800)' }}>
          Tarik & lepas file di sini atau <span style={{ color: 'var(--blue-600)', textDecoration: 'underline' }}>pilih file</span>
        </div>
        <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 4 }}>PDF, DOC, atau gambar — maks. 5 MB (simulasi)</div>
      </div>
      <input ref={inputRef} type="file" hidden onChange={handleFiles} />
      {file ? (
        <div className="upload-file">
          <div className="uf-icon"><Paperclip size={18} /></div>
          <div className="flex-1">
            <div className="uf-name">{file.name}</div>
            <div className="uf-size">{file.size} KB</div>
          </div>
          <button className="btn btn-ghost btn-xs" onClick={onClear}>
            <X size={14} /> Hapus
          </button>
        </div>
      ) : null}
    </div>
  )
}

// ============================================================
// IZIN AKSES ICONS
// ============================================================
export const izinIconMap = {
  chart: BarChart3, check: CheckCircle2, book: BookOpen, clipboard: ClipboardList,
  history: History, alert: AlertCircle, calendar: Calendar, bell: Bell,
}

// ============================================================
// LOADING & ERROR STATES
// ============================================================
export function LoadingState({ message = 'Memuat...' }) {
  return (
    <div
      className="card mb-2"
      role="status"
      aria-live="polite"
      style={{ padding: '20px 22px', display: 'flex', alignItems: 'center', gap: 12, color: 'var(--text-muted)' }}
    >
      <Loader2 size={18} className="spin" />
      <span style={{ fontSize: 13.5, fontWeight: 500 }}>{message}</span>
    </div>
  )
}

export function ErrorState({ title = 'Gagal memuat data', message, onRetry }) {
  return (
    <div className="callout danger mb-2" role="alert" style={{ alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' }}>
      <div className="flex" style={{ gap: 10 }}>
        <AlertTriangle size={18} className="c-icon" />
        <div>
          <b>{title}</b>
          {message ? <div className="text-small" style={{ marginTop: 2 }}>{message}</div> : null}
        </div>
      </div>
      {onRetry ? (
        <button type="button" className="btn btn-outline btn-sm" onClick={onRetry}>
          Coba Lagi
        </button>
      ) : null}
    </div>
  )
}

// ============================================================
// CHEVRON DOWN helper export (untuk dropdown tombol)
// ============================================================
export { ChevronDown, TrendingUp }
