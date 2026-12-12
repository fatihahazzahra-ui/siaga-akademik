import CrudPage from './CrudPage'
import { Badge, statusVariant, Avatar } from '../../components/common'
import { adminMahasiswaService } from '../../services/dataService'

export default function KelolaMahasiswaPage() {
  return (
    <CrudPage
      title="Kelola Mahasiswa"
      subtitle="Kelola data mahasiswa seluruh program studi."
      entityLabel="Mahasiswa"
      addLabel="Tambah Mahasiswa"
      service={adminMahasiswaService}
      searchKeys={['nama', 'nim']}
      filterKey="prodi"
      filterOptions={[
        { value: 'semua', label: 'Semua Prodi' },
        { value: 'Teknik Informatika', label: 'Teknik Informatika' },
        { value: 'Sistem Informasi', label: 'Sistem Informasi' },
        { value: 'Teknik Komputer', label: 'Teknik Komputer' },
      ]}
      formFields={[
        { key: 'nim', label: 'NIM', required: true, placeholder: 'cth. 2506501' },
        { key: 'nama', label: 'Nama Lengkap', required: true, full: true, placeholder: 'Nama mahasiswa' },
        { key: 'angkatan', label: 'Angkatan', required: true, placeholder: 'cth. 2024' },
        { key: 'prodi', label: 'Program Studi', type: 'select', required: true, options: ['Teknik Informatika', 'Sistem Informasi', 'Teknik Komputer'] },
        { key: 'dosenWali', label: 'Dosen Wali', type: 'select', required: true, full: true, options: ['Dr. Andi Wijaya, S.Kom., M.T.', 'Dr. Retno Wulandari, M.Kom.', 'Dr. Bayu Setiawan, M.T.', 'Ir. Sri Handayani, M.T.', 'Dr. Laila Ramadhani, M.Kom.'] },
        { key: 'ipk', label: 'IPK', placeholder: 'cth. 3.45' },
        { key: 'status', label: 'Status', type: 'select', required: true, options: ['Aman', 'Perlu Perhatian', 'Kritis'] },
      ]}
      columns={[
        {
          key: 'nama', label: 'Nama Mahasiswa',
          render: (row) => (
            <div className="cell-user">
              <Avatar name={row.nama} size="sm" />
              <div>
                <div className="u-name">{row.nama}</div>
                <div className="u-sub">NIM {row.nim} · {row.angkatan}</div>
              </div>
            </div>
          ),
        },
        { key: 'prodi', label: 'Program Studi' },
        { key: 'dosenWali', label: 'Dosen Wali' },
        { key: 'ipk', label: 'IPK', render: (row) => <b>{Number(row.ipk).toFixed(2)}</b> },
        { key: 'status', label: 'Status', render: (row) => <Badge variant={statusVariant(row.status)}>{row.status}</Badge> },
      ]}
    />
  )
}
