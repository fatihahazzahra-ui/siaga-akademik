import CrudPage from './CrudPage'
import { Badge, statusVariant, Avatar } from '../../components/common'
import { adminOrangTuaService, isApiMode } from '../../services/dataService'

export default function KelolaOrangTuaPage() {
  return (
    <CrudPage
      title="Kelola Orang Tua"
      subtitle="Kelola akun orang tua dan koneksi dengan mahasiswa."
      entityLabel="Orang Tua"
      addLabel="Tambah Orang Tua"
      service={adminOrangTuaService}
      searchKeys={['nama', 'email', 'anak']}
      filterKey="status"
      filterOptions={[
        { value: 'semua', label: 'Semua Status' },
        { value: 'Terhubung', label: 'Terhubung' },
        { value: 'Menunggu Verifikasi', label: 'Menunggu Verifikasi' },
      ]}
      formFields={[
        { key: 'id', label: 'ID', required: !isApiMode(), placeholder: isApiMode() ? 'Dibuat otomatis' : 'cth. ORT-007' },
        { key: 'nama', label: 'Nama Orang Tua', required: true, full: true, placeholder: 'Nama lengkap' },
        { key: 'email', label: 'Email', required: true, placeholder: 'nama@gmail.com' },
        { key: 'anak', label: 'Mahasiswa Terhubung', full: true, required: true, placeholder: 'cth. Siti Aisyah (2506459)' },
        { key: 'status', label: 'Status', type: 'select', required: true, options: ['Terhubung', 'Menunggu Verifikasi'] },
      ].filter((f) => !isApiMode() || !['status'].includes(f.key))}
      columns={[
        {
          key: 'nama', label: 'Nama Orang Tua',
          render: (row) => (
            <div className="cell-user">
              <Avatar name={row.nama} size="sm" />
              <div>
                <div className="u-name">{row.nama}</div>
                <div className="u-sub">{row.email}</div>
              </div>
            </div>
          ),
        },
        { key: 'anak', label: 'Mahasiswa Terhubung' },
        { key: 'status', label: 'Status', render: (row) => <Badge variant={statusVariant(row.status)}>{row.status}</Badge> },
      ]}
    />
  )
}
