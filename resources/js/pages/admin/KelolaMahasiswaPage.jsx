import { useEffect, useState } from 'react'
import CrudPage from './CrudPage'
import { Badge, statusVariant, Avatar } from '../../components/common'
import { adminMahasiswaService, adminDosenService, isApiMode, PRODI_OPTIONS } from '../../services/dataService'

const DOSEN_STATIS = ['Dr. Andi Wijaya, S.Kom., M.T.', 'Dr. Retno Wulandari, M.Kom.', 'Dr. Bayu Setiawan, M.T.', 'Ir. Sri Handayani, M.T.', 'Dr. Laila Ramadhani, M.Kom.']

export default function KelolaMahasiswaPage() {
  // Mode "api": pilihan dosen wali diambil dari database agar sesuai data yang terdaftar.
  const [dosenOptions, setDosenOptions] = useState(DOSEN_STATIS)
  useEffect(() => {
    if (!isApiMode()) return undefined
    let active = true
    adminDosenService.list().then((rows) => {
      if (active && rows?.length) setDosenOptions(rows.map((r) => r.nama))
    })
    return () => { active = false }
  }, [])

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
        ...PRODI_OPTIONS.map((p) => ({ value: p, label: p })),
      ]}
      formFields={[
        { key: 'nim', label: 'NIM', required: true, placeholder: 'cth. 2506501' },
        { key: 'nama', label: 'Nama Lengkap', required: true, full: true, placeholder: 'Nama mahasiswa' },
        { key: 'angkatan', label: 'Angkatan', required: true, placeholder: 'cth. 2024' },
        { key: 'prodi', label: 'Program Studi', type: 'select', required: true, options: PRODI_OPTIONS },
        { key: 'dosenWali', label: 'Dosen Wali', type: 'select', required: true, full: true, options: dosenOptions },
        { key: 'ipk', label: 'IPK', placeholder: 'cth. 3.45' },
        { key: 'status', label: 'Status', type: 'select', required: true, options: ['Aman', 'Perlu Perhatian', 'Kritis'] },
      ].filter((f) => !isApiMode() || !['ipk', 'status'].includes(f.key))}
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
