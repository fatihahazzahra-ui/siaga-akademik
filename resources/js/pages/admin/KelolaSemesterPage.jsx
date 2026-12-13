import CrudPage from './CrudPage'
import { Badge, statusVariant } from '../../components/common'
import { adminSemesterService, isApiMode } from '../../services/dataService'

export default function KelolaSemesterPage() {
  return (
    <CrudPage
      title="Kelola Semester"
      subtitle="Kelola periode semester akademik dan status aktifnya."
      entityLabel="Semester"
      addLabel="Tambah Semester"
      service={adminSemesterService}
      searchKeys={['nama', 'id']}
      filterKey="status"
      filterOptions={[
        { value: 'semua', label: 'Semua Status' },
        { value: 'Aktif', label: 'Aktif' },
        { value: 'Selesai', label: 'Selesai' },
      ]}
      formFields={[
        { key: 'id', label: 'Kode', required: !isApiMode(), placeholder: isApiMode() ? 'Dibuat otomatis' : 'cth. SEM-07' },
        { key: 'nama', label: 'Nama Semester', required: true, full: true, placeholder: 'cth. Semester Ganjil 2026/2027' },
        { key: 'mulai', label: 'Tanggal Mulai', required: true, placeholder: 'cth. 7 Sep 2026' },
        { key: 'selesai', label: 'Tanggal Selesai', required: true, placeholder: 'cth. 23 Jan 2027' },
        { key: 'status', label: 'Status', type: 'select', required: true, options: ['Aktif', 'Selesai'] },
      ]}
      columns={[
        {
          key: 'nama', label: 'Semester',
          render: (row) => (
            <div>
              <div className="cell-strong">{row.nama}</div>
              <div className="text-small text-muted">{row.id}</div>
            </div>
          ),
        },
        { key: 'mulai', label: 'Mulai' },
        { key: 'selesai', label: 'Selesai' },
        { key: 'status', label: 'Status', render: (row) => <Badge variant={statusVariant(row.status)}>{row.status}</Badge> },
      ]}
    />
  )
}
