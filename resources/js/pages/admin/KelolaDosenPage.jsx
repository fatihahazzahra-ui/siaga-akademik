import CrudPage from './CrudPage'
import { Badge, statusVariant, Avatar } from '../../components/common'
import { adminDosenService, isApiMode, PRODI_OPTIONS } from '../../services/dataService'

export default function KelolaDosenPage() {
  return (
    <CrudPage
      title="Kelola Dosen Wali"
      subtitle="Kelola data dosen wali dan beban bimbingan mahasiswa."
      entityLabel="Dosen Wali"
      addLabel="Tambah Dosen"
      service={adminDosenService}
      searchKeys={['nama', 'nip', 'email']}
      filterKey="status"
      filterOptions={[
        { value: 'semua', label: 'Semua Status' },
        { value: 'Aktif', label: 'Aktif' },
        { value: 'Nonaktif', label: 'Nonaktif' },
      ]}
      formFields={[
        { key: 'nip', label: 'NIP', required: true, placeholder: 'cth. 198503122010011002' },
        { key: 'nama', label: 'Nama Lengkap', required: true, full: true, placeholder: 'Nama dengan gelar' },
        { key: 'email', label: 'Email', required: true, placeholder: 'nama@dosen.ac.id' },
        { key: 'prodi', label: 'Program Studi', type: 'select', required: true, options: PRODI_OPTIONS },
        { key: 'mahasiswa', label: 'Jumlah Mahasiswa', placeholder: 'cth. 25' },
        { key: 'status', label: 'Status', type: 'select', required: true, options: ['Aktif', 'Nonaktif'] },
      ].filter((f) => !isApiMode() || !['mahasiswa', 'status'].includes(f.key))}
      columns={[
        {
          key: 'nama', label: 'Nama Dosen',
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
        { key: 'nip', label: 'NIP' },
        { key: 'prodi', label: 'Program Studi' },
        { key: 'mahasiswa', label: 'Mahasiswa', render: (row) => <b>{row.mahasiswa} mhs</b> },
        { key: 'status', label: 'Status', render: (row) => <Badge variant={statusVariant(row.status)}>{row.status}</Badge> },
      ]}
    />
  )
}
