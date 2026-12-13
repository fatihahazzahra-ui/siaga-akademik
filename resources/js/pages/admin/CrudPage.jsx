import { useEffect, useMemo, useState } from 'react'
import { Plus, PencilLine, Trash2, Search, Eye } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import {
  Badge, statusVariant, SearchInput, Pagination, EmptyState, Modal, ConfirmDialog, Avatar,
} from '../../components/common'

// Ambil pesan error dari respons API (validasi 422 / konflik 409) agar ditampilkan ke pengguna.
function apiErrorMessage(err) {
  const data = err?.response?.data
  const first = data?.errors ? Object.values(data.errors)[0]?.[0] : null
  return first || data?.message || 'Terjadi kesalahan. Silakan coba lagi.'
}

// ============================================================
// HALAMAN CRUD GENERIK (data sementara / simulasi)
// ============================================================
export default function CrudPage({
  title,
  subtitle,
  columns,        // [{ key, label, render?(row), className? }]
  initialData = [],
  service = null,
  searchKeys = [],
  filterKey = null,   // key field
  filterOptions = [], // [{value,label}] — first option assumed "semua"
  formFields = [],    // [{ key, label, type, options?, required?, placeholder? }]
  entityLabel = 'Data',
  addLabel,
  renderRowLeading,  // render(row) => <td> leading cell content (avatar)
}) {
  const { toast } = useApp()
  const [data, setData] = useState(initialData)
  const [q, setQ] = useState('')

  useEffect(() => {
    if (!service) {
      setData(initialData || [])
      return
    }
    let active = true
    service.list().then((rows) => {
      if (active) setData(rows || [])
    })
    return () => { active = false }
  }, [service, initialData])
  const [filter, setFilter] = useState(filterOptions[0]?.value || 'semua')
  const [page, setPage] = useState(1)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null) // null = tambah, object = edit
  const [deleting, setDeleting] = useState(null)
  const [detail, setDetail] = useState(null)

  const filtered = useMemo(() => {
    const q2 = q.trim().toLowerCase()
    return data.filter((row) => {
      const okQ = !q2 || searchKeys.some((k) => String(row[k] ?? '').toLowerCase().includes(q2))
      const okF = !filterKey || filter === 'semua' || String(row[filterKey]) === String(filter)
      return okQ && okF
    })
  }, [data, q, filter, filterKey, searchKeys])

  const PAGE = 6
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE))
  const pageClamped = Math.min(page, totalPages)
  const rows = filtered.slice((pageClamped - 1) * PAGE, pageClamped * PAGE)

  // ---- form state ----
  const initialForm = () => formFields.reduce((acc, f) => ({ ...acc, [f.key]: '' }), {})
  const [form, setForm] = useState(initialForm)
  const [errors, setErrors] = useState({})

  const openAdd = () => {
    setEditing(null)
    setForm(initialForm())
    setErrors({})
    setFormOpen(true)
  }

  const openEdit = (row) => {
    const filled = formFields.reduce((acc, f) => ({ ...acc, [f.key]: row[f.key] ?? '' }), {})
    setEditing(row)
    setForm(filled)
    setErrors({})
    setFormOpen(true)
  }

  const saveForm = async () => {
    const e = {}
    formFields.forEach((f) => {
      if (f.required && !String(form[f.key] ?? '').trim()) e[f.key] = `${f.label} wajib diisi.`
    })
    setErrors(e)
    if (Object.keys(e).length) return

    try {
      const idKey = formFields[0]?.key
      if (editing) {
        const payload = { ...editing, ...form }
        const saved = service ? await service.update(editing.id ?? editing[idKey], payload) : payload
        setData((prev) => prev.map((row) => (row === editing ? saved : row)))
        toast('success', 'Perubahan disimpan', `${entityLabel} berhasil diperbarui.`)
      } else {
        const newId = form[idKey] || `BARU-${Date.now() % 1000}`
        const payload = { ...form, [idKey]: newId }
        const created = service ? await service.create(payload) : payload
        setData((prev) => [created, ...prev])
        toast('success', 'Data ditambahkan', `${entityLabel} baru berhasil ditambahkan.`)
      }
    } catch (err) {
      toast('error', 'Gagal menyimpan', apiErrorMessage(err))
      return
    }
    setFormOpen(false)
  }

  const doDelete = async () => {
    const idKey = formFields[0]?.key
    if (service) {
      try {
        await service.remove(deleting.id ?? deleting[idKey])
      } catch (err) {
        toast('error', 'Gagal menghapus', apiErrorMessage(err))
        setDeleting(null)
        return
      }
    }
    setData((prev) => prev.filter((row) => row !== deleting))
    toast('success', 'Data dihapus', `${entityLabel} "${deleting[formFields[1]?.key] || ''}" telah dihapus.`)
    setDeleting(null)
    if (pageClamped > 1 && rows.length === 1) setPage(pageClamped - 1)
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>{title}</h1>
          <p className="page-sub">{subtitle}</p>
        </div>
        <div className="page-header-actions">
          <Badge variant="gold">DEMO</Badge>
          <button className="btn btn-primary btn-sm" onClick={openAdd}>
            <Plus size={15} /> {addLabel || `Tambah ${entityLabel}`}
          </button>
        </div>
      </div>

      <div className="card">
        <div className="table-toolbar">
          <div className="tb-left">
            <SearchInput value={q} onChange={(v) => { setQ(v); setPage(1) }} placeholder={`Cari ${entityLabel.toLowerCase()}...`} />
          </div>
          <div className="tb-right">
            {filterOptions.length > 1 && (
              <select className="input select filter-select" value={filter} onChange={(e) => { setFilter(e.target.value); setPage(1) }}>
                {filterOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            )}
            <span className="text-small text-muted">{filtered.length} data</span>
          </div>
        </div>

        <div className="table-wrap">
          <table className="table" style={{ minWidth: 760 }}>
            <thead>
              <tr>
                {columns.map((c) => <th key={c.key}>{c.label}</th>)}
                <th style={{ textAlign: 'right' }}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, idx) => (
                <tr key={row[formFields[0]?.key] || idx}>
                  {columns.map((c, i) => (
                    <td key={c.key} className={i === 0 ? 'cell-strong' : undefined}>
                      {c.render ? c.render(row) : (i === 0 && renderRowLeading ? renderRowLeading(row) : String(row[c.key] ?? ''))}
                    </td>
                  ))}
                  <td style={{ textAlign: 'right' }}>
                    <div className="flex" style={{ gap: 6, justifyContent: 'flex-end' }}>
                      <button className="btn btn-outline btn-xs" onClick={() => setDetail(row)} aria-label="Lihat"><Eye size={13} /></button>
                      <button className="btn btn-secondary btn-xs" onClick={() => openEdit(row)} aria-label="Ubah"><PencilLine size={13} /></button>
                      <button className="btn btn-danger-soft btn-xs" onClick={() => setDeleting(row)} aria-label="Hapus"><Trash2 size={13} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {rows.length === 0 && <EmptyState icon={Search} title="Data tidak ditemukan" desc={`Tidak ada ${entityLabel.toLowerCase()} yang cocok dengan pencarian.`} />}
        </div>
        {filtered.length > 0 && <Pagination page={pageClamped} pageSize={PAGE} total={filtered.length} onPage={setPage} />}
      </div>

      {/* ---------- Modal tambah/edit ---------- */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? `Ubah ${entityLabel}` : `Tambah ${entityLabel}`}
        footer={
          <>
            <button className="btn btn-outline" onClick={() => setFormOpen(false)}>Batal</button>
            <button className="btn btn-primary" onClick={saveForm}>{editing ? 'Simpan Perubahan' : 'Tambah'}</button>
          </>
        }
      >
        <div className="grid grid-2" style={{ gap: '4px 14px' }}>
          {formFields.map((f) => (
            <div className="form-group" key={f.key} style={f.full ? { gridColumn: '1 / -1' } : undefined}>
              <label className="form-label">
                {f.label} {f.required && <span className="req">*</span>}
              </label>
              {f.type === 'select' ? (
                <select className={`input select ${errors[f.key] ? 'error' : ''}`} value={form[f.key]} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}>
                  <option value="">Pilih {f.label}</option>
                  {f.options?.map((o) => <option key={o} value={o}>{o}</option>)}
                </select>
              ) : (
                <input
                  type={f.type || 'text'}
                  className={`input ${errors[f.key] ? 'error' : ''}`}
                  placeholder={f.placeholder || ''}
                  value={form[f.key]}
                  onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                />
              )}
              {errors[f.key] && <div className="form-error">{errors[f.key]}</div>}
            </div>
          ))}
        </div>
        <div className="callout info" style={{ marginTop: 4 }}>
          <div className="text-small">Perubahan hanya tersimpan pada data simulasi (mode demo).</div>
        </div>
      </Modal>

      {/* ---------- Modal detail ---------- */}
      <Modal
        open={!!detail}
        onClose={() => setDetail(null)}
        title={`Detail ${entityLabel}`}
        footer={<button className="btn btn-outline" onClick={() => setDetail(null)}>Tutup</button>}
      >
        {detail && (
          <div className="detail-list">
            {formFields.map((f) => (
              <div className="detail-row" key={f.key}>
                <span className="d-label">{f.label}</span>
                <span className="d-value">{String(detail[f.key] ?? '—')}</span>
              </div>
            ))}
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={doDelete}
        title={`Hapus ${entityLabel}?`}
        message={`Data akan dihapus dari daftar (simulasi). Tindakan ini tidak dapat dibatalkan.`}
        confirmLabel="Ya, Hapus"
      />
    </div>
  )
}
