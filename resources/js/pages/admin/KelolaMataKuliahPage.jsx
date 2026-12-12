import CrudPage from './CrudPage'
import { Badge } from '../../components/common'
import { adminMataKuliahService } from '../../services/dataService'

export default function KelolaMataKuliahPage() {
  return (
    <CrudPage
      title="Kelola Mata Kuliah"
      subtitle="Kelola katalog mata kuliah dan dosen pengampu."
      entityLabel="Mata Kuliah"
      addLabel="Tambah Mata Kuliah"
      service={adminMataKuliahService}
      searchKeys={['nama', 'kode', 'dosen']}
      filterKey="prodi"
      filterOptions={[
        { value: 'semua', label: 'Semua Prodi' },
        { value: 'Teknik Informatika', label: 'Teknik Informatika' },
        { value: 'Sistem Informasi', label: 'Sistem Informasi' },
        { value: 'Teknik Komputer', label: 'Teknik Komputer' },
      ]}
      formFields={[
        { key: 'kode', label: 'Kode', required: true, placeholder: 'cth. IF314' },
        { key: 'nama', label: 'Nama Mata Kuliah', required: true, full: true, placeholder: 'cth. Kecerdasan Buatan' },
        { key: 'sks', label: 'SKS', required: true, placeholder: 'cth. 3' },
        { key: 'semester', label: 'Semester', required: true, placeholder: 'cth. 5' },
        { key: 'prodi', label: 'Program Studi', type: 'select', required: true, options: ['Teknik Informatika', 'Sistem Informasi', 'Teknik Komputer'] },
        { key: 'dosen', label: 'Dosen Pengampu', type: 'select', required: true, full: true, options: ['Dr. Retno Wulandari, M.Kom.', 'Dr. Bayu Setiawan, M.T.', 'Ir. Sri Handayani, M.T.', 'Prof. Dr. Hendra Gunawan', 'Dr. Laila Ramadhani, M.Kom.', 'Dr. Fajar Nugroho, M.Si.', 'Dr. Maya Anggraini, M.T.', 'Dr. Rizal Fahmi, S.Kom., M.T.'] },
      ]}
      columns={[
        {
          key: 'nama', label: 'Mata Kuliah',
          render: (row) => (
            <div>
              <div className="cell-strong">{row.nama}</div>
              <div className="text-small text-muted">{row.kode} · {row.prodi}</div>
            </div>
          ),
        },
        { key: 'sks', label: 'SKS', render: (row) => <Badge variant="info">{row.sks} SKS</Badge> },
        { key: 'semester', label: 'Semester' },
        { key: 'dosen', label: 'Dosen Pengampu' },
      ]}
    />
  )
}
