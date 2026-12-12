// ============================================================
// SIAGA AKADEMIK — Data simulasi (DEMO)
// Semua data konsisten di seluruh halaman.
// Mahasiswa utama: Fatihah Az Zahra El Fahmy (IPK 3.90)
// ============================================================

export const SEMESTER_AKTIF = 'Semester Genap 2025/2026'

export const USERS = {
  mahasiswa: {
    id: 'mhs-01',
    role: 'mahasiswa',
    roleLabel: 'Mahasiswa',
    name: 'Fatihah Az Zahra El Fahmy',
    shortName: 'Fatihah',
    nim: '2506499',
    email: 'fatihah.azzahra@student.ac.id',
    phone: '0812-3456-7890',
    prodi: 'Teknik Informatika',
    angkatan: '2023',
    dosenWali: 'Dr. Andi Wijaya, S.Kom., M.T.',
    // Ringkasan akademik (konsisten di semua halaman)
    ipk: 3.90,
    ips: 3.82,
    sksTempuh: 18,
    sksTotal: 24,
    sksKumulatif: 114,
    kehadiran: 96,
    status: 'Aman',
  },
  dosen: {
    id: 'dsn-01',
    role: 'dosen',
    roleLabel: 'Dosen Wali',
    name: 'Dr. Andi Wijaya, S.Kom., M.T.',
    shortName: 'Dr. Andi',
    nip: '198503122010011002',
    email: 'andi.wijaya@dosen.ac.id',
    phone: '0811-2233-4455',
    prodi: 'Teknik Informatika',
    jabatan: 'Dosen Wali / Kaprodi Teknik Informatika',
    office: 'Gedung Dekanat R.204',
    jamKonsultasi: 'Selasa & Kamis, 09.00–11.30',
    totalMahasiswa: 32,
    dalamPerhatian: 5,
    laporanKendala: 3,
  },
  orangtua: {
    id: 'ortu-01',
    role: 'orangtua',
    roleLabel: 'Orang Tua',
    name: 'Rina Kartika',
    shortName: 'Ibu Rina',
    email: 'rina.kartika@gmail.com',
    phone: '0813-9988-7766',
    anak: {
      name: 'Fatihah Az Zahra El Fahmy',
      nim: '2506499',
      prodi: 'Teknik Informatika',
      angkatan: '2023',
      dosenWali: 'Dr. Andi Wijaya, S.Kom., M.T.',
      ipk: 3.90,
      ips: 3.82,
      sksTempuh: 18,
      sksTotal: 24,
      kehadiran: 96,
      status: 'Aman',
    },
  },
  admin: {
    id: 'adm-01',
    role: 'admin',
    roleLabel: 'Admin',
    name: 'Admin SIAGA',
    shortName: 'Admin',
    email: 'admin@siaga.ac.id',
    phone: '0811-0000-1234',
    jabatan: 'Administrator Sistem',
    totalMahasiswa: 1245,
    totalDosen: 128,
    totalOrangTua: 1100,
  },
}

export const DEMO_ACCOUNTS = [
  { role: 'mahasiswa', hint: 'Fatihah — Mahasiswa', email: 'fatihah.azzahra@student.ac.id' },
  { role: 'dosen', hint: 'Dr. Andi — Dosen Wali', email: 'andi.wijaya@dosen.ac.id' },
  { role: 'orangtua', hint: 'Ibu Rina — Orang Tua', email: 'rina.kartika@gmail.com' },
  { role: 'admin', hint: 'Admin SIAGA', email: 'admin@siaga.ac.id' },
]

// ---------- Mata kuliah semester aktif (Fatihah) ----------
export const MATA_KULIAH = [
  { kode: 'IF201', nama: 'Algoritma dan Pemrograman', sks: 4, nilai: 'A', bobot: 4.0, kehadiran: 98, dosen: 'Dr. Retno Wulandari, M.Kom.', status: 'Lulus' },
  { kode: 'IF204', nama: 'Basis Data', sks: 4, nilai: 'A−', bobot: 3.75, kehadiran: 96, dosen: 'Dr. Bayu Setiawan, M.T.', status: 'Lulus' },
  { kode: 'IF206', nama: 'Pemrograman Web', sks: 3, nilai: 'A', bobot: 4.0, kehadiran: 95, dosen: 'Ir. Sri Handayani, M.T.', status: 'Lulus' },
  { kode: 'IF208', nama: 'Sistem Operasi', sks: 3, nilai: 'B+', bobot: 3.25, kehadiran: 78, dosen: 'Prof. Dr. Hendra Gunawan', status: 'Lulus' },
  { kode: 'IF203', nama: 'Struktur Data', sks: 3, nilai: 'A', bobot: 4.0, kehadiran: 97, dosen: 'Dr. Laila Ramadhani, M.Kom.', status: 'Lulus' },
  { kode: 'MA102', nama: 'Matematika Diskrit', sks: 3, nilai: 'B+', bobot: 3.25, kehadiran: 94, dosen: 'Dr. Fajar Nugroho, M.Si.', status: 'Lulus' },
  { kode: 'IF310', nama: 'Jaringan Komputer', sks: 2, nilai: 'A−', bobot: 3.75, kehadiran: 92, dosen: 'Dr. Maya Anggraini, M.T.', status: 'Lulus' },
  { kode: 'IF312', nama: 'Rekayasa Perangkat Lunak', sks: 2, nilai: 'A', bobot: 4.0, kehadiran: 96, dosen: 'Dr. Rizal Fahmi, S.Kom., M.T.', status: 'Lulus' },
]

// ---------- Riwayat semester (grafik & tabel) ----------
export const RIWAYAT_SEMESTER = [
  { semester: '2023/2024 Ganjil', ips: 3.58, ipk: 3.58, sks: 21, status: 'Selesai' },
  { semester: '2023/2024 Genap', ips: 3.66, ipk: 3.62, sks: 22, status: 'Selesai' },
  { semester: '2024/2025 Ganjil', ips: 3.74, ipk: 3.66, sks: 22, status: 'Selesai' },
  { semester: '2024/2025 Genap', ips: 3.81, ipk: 3.70, sks: 23, status: 'Selesai' },
  { semester: '2025/2026 Ganjil', ips: 3.85, ipk: 3.75, sks: 24, status: 'Selesai' },
  { semester: '2025/2026 Genap', ips: 3.82, ipk: 3.90, sks: 24, status: 'Berjalan' },
]

// ---------- Tugas & deadline (Fatihah) ----------
export const TUGAS = [
  { id: 1, judul: 'Presentasi Proyek Basis Data', mk: 'Basis Data', deadline: '12 Des 2026', sisaHari: 2, status: 'Belum Dikerjakan', prioritas: 'Tinggi' },
  { id: 2, judul: 'Laporan Praktikum Jaringan Komputer', mk: 'Jaringan Komputer', deadline: '15 Des 2026', sisaHari: 5, status: 'Dikerjakan', prioritas: 'Sedang' },
  { id: 3, judul: 'Tugas Essay Matematika Diskrit', mk: 'Matematika Diskrit', deadline: '18 Des 2026', sisaHari: 8, status: 'Selesai', prioritas: 'Sedang' },
  { id: 4, judul: 'Review Jurnal Rekayasa Perangkat Lunak', mk: 'Rekayasa Perangkat Lunak', deadline: '20 Des 2026', sisaHari: 10, status: 'Belum Dikerjakan', prioritas: 'Rendah' },
  { id: 5, judul: 'Instalasi Lab Sistem Operasi', mk: 'Sistem Operasi', deadline: '5 Des 2026', sisaHari: -5, status: 'Selesai', prioritas: 'Sedang' },
  { id: 6, judul: 'Kuis Struktur Data', mk: 'Struktur Data', deadline: '10 Des 2026', sisaHari: 0, status: 'Selesai', prioritas: 'Sedang' },
]

// ---------- Notifikasi per role ----------
// kategori: Akademik | Peringatan | Pendampingan | Sistem | Laporan
export const NOTIFIKASI = {
  mahasiswa: [
    { id: 'n1', kategori: 'Akademik', icon: 'doc', color: 'blue', title: 'Nilai UTS sudah tersedia', desc: 'Nilai UTS Pemrograman Web telah diumumkan. Silakan cek pada menu Monitoring Akademik.', time: '2 jam yang lalu', unread: true },
    { id: 'n2', kategori: 'Pendampingan', icon: 'chat', color: 'purple', title: 'Dosen wali memberikan catatan', desc: 'Dr. Andi Wijaya menambahkan catatan pada sesi konsultasi terakhir Anda.', time: '1 hari yang lalu', unread: true },
    { id: 'n3', kategori: 'Peringatan', icon: 'alert', color: 'red', title: 'Kehadiran mendekati batas minimal', desc: 'Kehadiran Sistem Operasi Anda 78%, mendekati batas minimal 75%. Segera hadiri pertemuan tersisa.', time: '3 hari yang lalu', unread: true },
    { id: 'n4', kategori: 'Sistem', icon: 'calendar', color: 'gold', title: 'Jadwal pengisian KRS', desc: 'Pengisian KRS periode Genap 2026/2027 dibuka tanggal 20 Desember 2026.', time: '2 hari yang lalu', unread: false },
    { id: 'n5', kategori: 'Akademik', icon: 'doc', color: 'blue', title: 'Pengingat deadline tugas', desc: 'Laporan Praktikum Jaringan Komputer berakhir pada 15 Desember 2026.', time: '4 hari yang lalu', unread: false },
    { id: 'n6', kategori: 'Sistem', icon: 'check', color: 'green', title: 'Orang tua terhubung', desc: 'Ibu Rina Kartika telah melihat ringkasan akademik Anda sesuai izin akses yang Anda atur.', time: '5 hari yang lalu', unread: false },
  ],
  dosen: [
    { id: 'd1', kategori: 'Laporan', icon: 'doc', color: 'gold', title: 'Laporan kendala baru', desc: 'Fatihah Az Zahra El Fahmy mengirim laporan kendala kategori Akademik.', time: '2 jam yang lalu', unread: true },
    { id: 'd2', kategori: 'Peringatan', icon: 'alert', color: 'red', title: 'Early warning baru', desc: 'Ahmad Fauzi Rahman terdeteksi IPK di bawah 3.00 dan memerlukan perhatian.', time: '5 jam yang lalu', unread: true },
    { id: 'd3', kategori: 'Pendampingan', icon: 'calendar', color: 'purple', title: 'Pengajuan jadwal konsultasi', desc: 'Muhammad Rizky Ramadhan mengajukan konsultasi pada Selasa, 15 Des 2026.', time: '1 hari yang lalu', unread: true },
    { id: 'd4', kategori: 'Sistem', icon: 'db', color: 'blue', title: 'KHS semester Ganjil diperbarui', desc: 'KHS Semester Ganjil 2025/2026 seluruh mahasiswa telah diperbarui.', time: '2 hari yang lalu', unread: false },
  ],
  orangtua: [
    { id: 'o1', kategori: 'Peringatan', icon: 'alert', color: 'red', title: 'Kehadiran mendekati batas', desc: 'Kehadiran Fatihah pada mata kuliah Sistem Operasi 78%, mendekati batas minimal 75%.', time: '3 hari yang lalu', unread: true },
    { id: 'o2', kategori: 'Pendampingan', icon: 'calendar', color: 'purple', title: 'Konsultasi dijadwalkan', desc: 'Fatihah menjadwalkan konsultasi dengan dosen wali pada Selasa, 15 Des 2026.', time: '1 hari yang lalu', unread: true },
    { id: 'o3', kategori: 'Akademik', icon: 'doc', color: 'blue', title: 'Nilai UTS tersedia', desc: 'Nilai UTS Fatihah telah tersedia. IPK saat ini 3.90 dengan status Aman.', time: '2 hari yang lalu', unread: false },
    { id: 'o4', kategori: 'Akademik', icon: 'chart', color: 'green', title: 'IPK mengalami kenaikan', desc: 'IPK Fatihah naik dari 3.75 menjadi 3.90. Pertahankan prestasi!', time: '1 minggu yang lalu', unread: false },
  ],
  admin: [
    { id: 'a1', kategori: 'Pendampingan', icon: 'doc', color: 'gold', title: 'Pengajuan pendampingan baru', desc: 'Muhammad Rizky Ramadhan mengajukan jadwal pendampingan.', time: '5 menit yang lalu', unread: true },
    { id: 'a2', kategori: 'Sistem', icon: 'db', color: 'blue', title: 'Data mahasiswa diperbarui', desc: 'Data 32 mahasiswa diperbarui oleh Dr. Andi Wijaya.', time: '1 jam yang lalu', unread: true },
    { id: 'a3', kategori: 'Laporan', icon: 'doc', color: 'gold', title: 'Laporan kendala baru', desc: 'Fatihah Az Zahra El Fahmy mengirim laporan kendala kategori Akademik.', time: '2 jam yang lalu', unread: true },
    { id: 'a4', kategori: 'Sistem', icon: 'user', color: 'green', title: 'Akun orang tua terhubung', desc: 'Akun Ibu Rina Kartika berhasil terhubung dengan mahasiswa Fatihah Az Zahra El Fahmy.', time: '3 jam yang lalu', unread: false },
    { id: 'a5', kategori: 'Sistem', icon: 'db', color: 'blue', title: 'Semester diaktifkan', desc: 'Semester Genap 2025/2026 telah diaktifkan oleh Admin.', time: '1 hari yang lalu', unread: false },
  ],
}

// ---------- Mahasiswa bimbingan Dr. Andi (32 total, 5 dalam perhatian) ----------
export const MAHASISWA_BIMBINGAN = [
  { nim: '2506412', nama: 'Muhammad Rizky Ramadhan', ipk: 3.12, sks: '16/21', kehadiran: 88, status: 'Perlu Perhatian', angkatan: '2023' },
  { nim: '2506418', nama: 'Ahmad Fauzi Rahman', ipk: 2.98, sks: '14/22', kehadiran: 82, status: 'Kritis', angkatan: '2023' },
  { nim: '2506422', nama: 'Yoga Prasetyo Nugroho', ipk: 3.22, sks: '20/24', kehadiran: 86, status: 'Aman', angkatan: '2023' },
  { nim: '2506425', nama: 'Dewi Anggraini', ipk: 3.44, sks: '19/24', kehadiran: 74, status: 'Perlu Perhatian', angkatan: '2023' },
  { nim: '2506427', nama: 'Galih Permana', ipk: 2.88, sks: '15/20', kehadiran: 76, status: 'Kritis', angkatan: '2023' },
  { nim: '2506429', nama: 'Hanif Maulana', ipk: 3.14, sks: '19/21', kehadiran: 84, status: 'Aman', angkatan: '2023' },
  { nim: '2506431', nama: 'Bagus Pratama Wijaya', ipk: 3.31, sks: '20/24', kehadiran: 91, status: 'Aman', angkatan: '2023' },
  { nim: '2506436', nama: 'Rendi Saputra', ipk: 3.08, sks: '18/24', kehadiran: 79, status: 'Perlu Perhatian', angkatan: '2023' },
  { nim: '2506438', nama: 'Arif Budiman', ipk: 3.50, sks: '21/24', kehadiran: 92, status: 'Aman', angkatan: '2023' },
  { nim: '2506440', nama: 'Dimas Aditya Pratama', ipk: 3.47, sks: '20/24', kehadiran: 90, status: 'Aman', angkatan: '2023' },
  { nim: '2506447', nama: 'Fajar Aldi Wijaya', ipk: 3.39, sks: '20/24', kehadiran: 88, status: 'Aman', angkatan: '2023' },
  { nim: '2506455', nama: 'Lina Marlina Sari', ipk: 3.58, sks: '21/24', kehadiran: 93, status: 'Aman', angkatan: '2023' },
  { nim: '2506459', nama: 'Siti Aisyah', ipk: 3.90, sks: '24/24', kehadiran: 98, status: 'Aman', angkatan: '2023' },
  { nim: '2506461', nama: 'Putri Ayu Lestari', ipk: 3.72, sks: '23/24', kehadiran: 96, status: 'Aman', angkatan: '2023' },
  { nim: '2506470', nama: 'Rani Putri Maharani', ipk: 3.68, sks: '22/24', kehadiran: 94, status: 'Aman', angkatan: '2023' },
  { nim: '2506473', nama: 'Tiara Amelia', ipk: 3.62, sks: '22/24', kehadiran: 94, status: 'Aman', angkatan: '2023' },
  { nim: '2506478', nama: 'Kirana Ayu Putri', ipk: 3.66, sks: '22/24', kehadiran: 95, status: 'Aman', angkatan: '2023' },
  { nim: '2506483', nama: 'Salma Nabila', ipk: 3.77, sks: '23/24', kehadiran: 97, status: 'Aman', angkatan: '2023' },
  { nim: '2506488', nama: 'Nurul Hidayah', ipk: 3.75, sks: '22/24', kehadiran: 95, status: 'Aman', angkatan: '2023' },
  { nim: '2506492', nama: 'Nadia Rahmawati', ipk: 3.81, sks: '24/24', kehadiran: 98, status: 'Aman', angkatan: '2023' },
  { nim: '2506495', nama: 'Intan Permata Sari', ipk: 3.85, sks: '24/24', kehadiran: 97, status: 'Aman', angkatan: '2023' },
  { nim: '2506499', nama: 'Fatihah Az Zahra El Fahmy', ipk: 3.90, sks: '18/24', kehadiran: 96, status: 'Aman', angkatan: '2023' },
  { nim: '2406101', nama: 'Bimo Alfarizi', ipk: 3.41, sks: '22/24', kehadiran: 90, status: 'Aman', angkatan: '2024' },
  { nim: '2406115', nama: 'Citra Oktaviani', ipk: 3.66, sks: '21/24', kehadiran: 95, status: 'Aman', angkatan: '2024' },
  { nim: '2406120', nama: 'Danish Alfarizki', ipk: 3.28, sks: '20/24', kehadiran: 87, status: 'Aman', angkatan: '2024' },
  { nim: '2406128', nama: 'Elsa Ramadhani', ipk: 3.52, sks: '22/24', kehadiran: 93, status: 'Aman', angkatan: '2024' },
  { nim: '2406133', nama: 'Farhan Hidayat', ipk: 3.36, sks: '21/24', kehadiran: 89, status: 'Aman', angkatan: '2024' },
  { nim: '2406140', nama: 'Gita Anjani', ipk: 3.74, sks: '23/24', kehadiran: 96, status: 'Aman', angkatan: '2024' },
  { nim: '2406147', nama: 'Hendra Saputro', ipk: 3.19, sks: '20/24', kehadiran: 85, status: 'Aman', angkatan: '2024' },
  { nim: '2406152', nama: 'Indah Permatasari', ipk: 3.58, sks: '22/24', kehadiran: 92, status: 'Aman', angkatan: '2024' },
  { nim: '2406160', nama: 'Joko Anwar Setiawan', ipk: 3.30, sks: '21/24', kehadiran: 88, status: 'Aman', angkatan: '2024' },
  { nim: '2406168', nama: 'Karin Amelia Putri', ipk: 3.69, sks: '23/24', kehadiran: 95, status: 'Aman', angkatan: '2024' },
]

// Grafik perkembangan mahasiswa bimbingan per semester
export const PERKEMBANGAN_BIMBINGAN = {
  labels: ['2023/1', '2023/2', '2024/1', '2024/2', '2025/1', '2025/2'],
  rataIPK: [3.42, 3.45, 3.48, 3.52, 3.56, 3.61],
  aman: [24, 25, 26, 26, 27, 27],
  perhatian: [8, 7, 6, 6, 5, 5],
}

// ---------- Early Warning ----------
export const EARLY_WARNING_LIST = [
  {
    id: 'ew1', nim: '2506418', nama: 'Ahmad Fauzi Rahman', kategori: 'IPK Turun', prioritas: 'Tinggi',
    alasan: 'IPK 2.98 berada di bawah ambang batas 3.00, turun dari 3.35 pada semester sebelumnya.',
    tanggal: '27 Nov 2026', status: 'Belum Ditindaklanjuti',
    rekomendasi: 'Jadwalkan konsultasi segera dengan dosen wali dan evaluasi ulang beban SKS semester depan.',
  },
  {
    id: 'ew2', nim: '2506427', nama: 'Galih Permana', kategori: 'Nilai Kurang', prioritas: 'Tinggi',
    alasan: 'Mendapat nilai D pada mata kuliah Kalkulus II dan berisiko mengulang mata kuliah wajib.',
    tanggal: '28 Nov 2026', status: 'Belum Ditindaklanjuti',
    rekomendasi: 'Ikuti program pendampingan belajar dan daftar ujian perbaikan nilai.',
  },
  {
    id: 'ew3', nim: '2506412', nama: 'Muhammad Rizky Ramadhan', kategori: 'IPK Turun', prioritas: 'Tinggi',
    alasan: 'IPK turun dari 3.45 menjadi 3.12 (-0.33) pada 1 semester terakhir.',
    tanggal: '28 Nov 2026', status: 'Diproses',
    rekomendasi: 'Konsultasi dengan dosen wali terkait manajemen waktu dan beban belajar.',
  },
  {
    id: 'ew4', nim: '2506425', nama: 'Dewi Anggraini', kategori: 'Kehadiran Rendah', prioritas: 'Sedang',
    alasan: 'Persentase kehadiran 74% mendekati batas minimal 75% untuk dapat mengikuti ujian akhir.',
    tanggal: '30 Nov 2026', status: 'Diproses',
    rekomendasi: 'Konfirmasi penyebab ketidakhadiran dan hadiri kelas pengganti yang tersedia.',
  },
  {
    id: 'ew5', nim: '2506436', nama: 'Rendi Saputra', kategori: 'Kehadiran Rendah', prioritas: 'Sedang',
    alasan: 'Kehadiran 79% dengan nilai UTS di bawah C pada 2 mata kuliah.',
    tanggal: '2 Des 2026', status: 'Belum Ditindaklanjuti',
    rekomendasi: 'Buat rencana belajar terstruktur dan aktif pada forum kelas.',
  },
  {
    id: 'ew6', nim: '2506429', nama: 'Hanif Maulana', kategori: 'IPK Turun', prioritas: 'Rendah',
    alasan: 'IPK sempat turun ke 3.02 namun sudah membaik menjadi 3.14 setelah pendampingan.',
    tanggal: '12 Okt 2026', status: 'Selesai',
    rekomendasi: 'Pemantauan rutin oleh dosen wali — kondisi membaik.',
  },
]

// Peringatan untuk mahasiswa (Fatihah) — status akademik keseluruhan tetap "Aman"
export const EARLY_WARNING_MAHASISWA = [
  {
    id: 'ewm1', kategori: 'Kehadiran', prioritas: 'Rendah', mataKuliah: 'Sistem Operasi',
    alasan: 'Kehadiran Anda pada mata kuliah Sistem Operasi sebesar 78%, mendekati batas minimal 75% untuk dapat mengikuti ujian akhir.',
    tanggal: '8 Des 2026', status: 'Dipantau',
    rekomendasi: ['Hadir pada seluruh pertemuan tersisa', 'Konsultasi dengan dosen wali', 'Manfaatkan kelas pengganti bila tersedia'],
  },
]

// ---------- Laporan kendala ----------
export const LAPORAN_KENDALA_CATEGORIES = [
  'Akademik / Nilai',
  'Kehadiran',
  'Keuangan / Beasiswa',
  'Fasilitas',
  'Kesehatan',
  'Pribadi / Lainnya',
]

export const LAPORAN_KENDALA = [
  {
    id: 'LRP-0112', judul: 'Kesulitan memahami materi threading pada Sistem Operasi',
    kategori: 'Akademik / Nilai', tanggal: '5 Des 2026', status: 'Menunggu',
    deskripsi: 'Saya kesulitan memahami materi threading dan synchronisation. Mohon arahan untuk sumber belajar tambahan.', lampiran: null,
  },
  {
    id: 'LRP-0104', judul: 'Jaringan di Lab Komputer 3 sering terputus',
    kategori: 'Fasilitas', tanggal: '18 Nov 2026', status: 'Selesai',
    deskripsi: 'Koneksi jaringan di Lab Komputer 3 sering terputus saat praktikum berlangsung.', lampiran: 'bukti-error.png',
  },
]

// Laporan masuk untuk dosen/admin
export const LAPORAN_MASUK = [
  { id: 'LRP-0112', mahasiswa: 'Fatihah Az Zahra El Fahmy', nim: '2506499', kategori: 'Akademik / Nilai', tanggal: '5 Des 2026', status: 'Menunggu', deskripsi: 'Saya kesulitan memahami materi threading pada Sistem Operasi.' },
  { id: 'LRP-0111', mahasiswa: 'Dewi Anggraini', nim: '2506425', kategori: 'Keuangan / Beasiswa', tanggal: '3 Des 2026', status: 'Diproses', deskripsi: 'Mohon informasi mengenai jadwal pencairan beasiswa semester ini.' },
  { id: 'LRP-0109', mahasiswa: 'Galih Permana', nim: '2506427', kategori: 'Pribadi / Lainnya', tanggal: '1 Des 2026', status: 'Diproses', deskripsi: 'Saya memerlukan diskusi mengenai rencana studi karena kondisi keluarga.' },
]

// ---------- Pendampingan ----------
export const DOSEN_WALI_INFO = {
  nama: 'Dr. Andi Wijaya, S.Kom., M.T.',
  nip: '198503122010011002',
  email: 'andi.wijaya@dosen.ac.id',
  office: 'Gedung Dekanat R.204',
  jam: 'Selasa & Kamis, 09.00–11.30',
}

export const JADWAL_KONSULTASI = [
  { id: 'jd1', hari: 'Selasa', tanggal: '15 Des 2026', jam: '10.00 – 11.00', topik: 'Evaluasi Nilai UTS & Strategi Semester', status: 'Dijadwalkan', via: 'Tatap Muka' },
  { id: 'jd2', hari: 'Kamis', tanggal: '17 Des 2026', jam: '09.30 – 10.00', topik: 'Pembahasan Rencana KRS Genap 2026/2027', status: 'Menunggu Konfirmasi', via: 'Daring' },
]

export const RIWAYAT_PENDAMPINGAN = [
  {
    id: 'pd1', tanggal: '3 Nov 2026', topik: 'Konsultasi Akademik Semester Berjalan', status: 'Selesai',
    catatan: 'Pembahasan nilai UTS dan evaluasi kehadiran. Fatihah diminta fokus memperbaiki kehadiran Sistem Operasi.',
    arahan: 'Hadir minimal 90% pada pertemuan tersisa dan manfaatkan jam konsultasi bila ada kendala materi.',
    tindakLanjut: 'Selesai',
  },
  {
    id: 'pd2', tanggal: '22 Okt 2026', topik: 'Persiapan KRS Semester Genap', status: 'Selesai',
    catatan: 'Diskusi pilihan mata kuliah dan beban SKS. Rencana 24 SKS disetujui dengan catatan.',
    arahan: 'Jaga ritme belajar dan aktif pada forum kelas.',
    tindakLanjut: 'Selesai',
  },
  {
    id: 'pd3', tanggal: '15 Sep 2026', topik: 'Orientasi Awal Semester', status: 'Selesai',
    catatan: 'Sesi perkenalan dan penetapan target semester: IPS minimal 3.75.',
    arahan: 'Buat jadwal belajar rutin dan gunakan layanan perpustakaan.',
    tindakLanjut: 'Selesai',
  },
]

// Jadwal pendampingan dosen (untuk dashboard & halaman pendampingan dosen)
export const JADWAL_DOSEN = [
  { id: 'jdd1', mahasiswa: 'Ahmad Fauzi Rahman', nim: '2506418', tanggal: 'Senin, 14 Des 2026', jam: '09.00 – 10.00', topik: 'Evaluasi IPK & Rencana Perbaikan', status: 'Dijadwalkan' },
  { id: 'jdd2', mahasiswa: 'Fatihah Az Zahra El Fahmy', nim: '2506499', tanggal: 'Selasa, 15 Des 2026', jam: '10.00 – 11.00', topik: 'Evaluasi Nilai UTS', status: 'Dijadwalkan' },
  { id: 'jdd3', mahasiswa: 'Muhammad Rizky Ramadhan', nim: '2506412', tanggal: 'Selasa, 15 Des 2026', jam: '13.00 – 14.00', topik: 'Perencanaan Perbaikan IPK', status: 'Menunggu Konfirmasi' },
  { id: 'jdd4', mahasiswa: 'Dewi Anggraini', nim: '2506425', tanggal: 'Kamis, 17 Des 2026', jam: '09.30 – 10.30', topik: 'Kehadiran & Kondisi Akademik', status: 'Dijadwalkan' },
]

// ---------- Aktivitas sistem (admin) ----------
export const AKTIVITAS_SISTEM = [820, 940, 1120, 1050, 890, 540, 410] // Sen-Min

export const AKTIVITAS_TERBARU = [
  { id: 'act1', icon: 'doc', color: 'gold', title: 'Pengajuan pendampingan baru', desc: 'Muhammad Rizky Ramadhan mengajukan jadwal pendampingan.', time: '5 menit yang lalu' },
  { id: 'act2', icon: 'db', color: 'blue', title: 'Data mahasiswa diperbarui', desc: 'Data 32 mahasiswa diperbarui oleh Dr. Andi Wijaya.', time: '1 jam yang lalu' },
  { id: 'act3', icon: 'doc', color: 'gold', title: 'Laporan kendala baru', desc: 'Fatihah Az Zahra El Fahmy mengirim laporan kendala kategori Akademik.', time: '2 jam yang lalu' },
  { id: 'act4', icon: 'user', color: 'green', title: 'Akun orang tua terhubung', desc: 'Ibu Rina Kartika terhubung dengan Fatihah Az Zahra El Fahmy.', time: '3 jam yang lalu' },
  { id: 'act5', icon: 'db', color: 'blue', title: 'Semester diaktifkan', desc: 'Semester Genap 2025/2026 diaktifkan oleh Admin.', time: '1 hari yang lalu' },
]

// Statistik pengguna per bulan (untuk grafik admin)
export const STATISTIK_PENGGUNA = {
  labels: ['Jul', 'Ags', 'Sep', 'Okt', 'Nov', 'Des'],
  mahasiswa: [980, 1020, 1080, 1130, 1190, 1245],
  dosen: [98, 105, 112, 118, 124, 128],
  orangTua: [780, 830, 890, 950, 1020, 1100],
}

// ---------- Kelola data (admin) ----------
export const ADMIN_MAHASISWA = [
  { nim: '2506412', nama: 'Muhammad Rizky Ramadhan', angkatan: '2023', prodi: 'Teknik Informatika', dosenWali: 'Dr. Andi Wijaya, S.Kom., M.T.', ipk: 3.12, status: 'Perlu Perhatian' },
  { nim: '2506418', nama: 'Ahmad Fauzi Rahman', angkatan: '2023', prodi: 'Teknik Informatika', dosenWali: 'Dr. Andi Wijaya, S.Kom., M.T.', ipk: 2.98, status: 'Kritis' },
  { nim: '2506425', nama: 'Dewi Anggraini', angkatan: '2023', prodi: 'Teknik Informatika', dosenWali: 'Dr. Andi Wijaya, S.Kom., M.T.', ipk: 3.44, status: 'Perlu Perhatian' },
  { nim: '2506427', nama: 'Galih Permana', angkatan: '2023', prodi: 'Teknik Informatika', dosenWali: 'Dr. Andi Wijaya, S.Kom., M.T.', ipk: 2.88, status: 'Kritis' },
  { nim: '2506459', nama: 'Siti Aisyah', angkatan: '2023', prodi: 'Teknik Informatika', dosenWali: 'Dr. Andi Wijaya, S.Kom., M.T.', ipk: 3.90, status: 'Aman' },
  { nim: '2506499', nama: 'Fatihah Az Zahra El Fahmy', angkatan: '2023', prodi: 'Teknik Informatika', dosenWali: 'Dr. Andi Wijaya, S.Kom., M.T.', ipk: 3.90, status: 'Aman' },
  { nim: '2406101', nama: 'Bimo Alfarizi', angkatan: '2024', prodi: 'Teknik Informatika', dosenWali: 'Dr. Retno Wulandari, M.Kom.', ipk: 3.41, status: 'Aman' },
  { nim: '2406115', nama: 'Citra Oktaviani', angkatan: '2024', prodi: 'Sistem Informasi', dosenWali: 'Dr. Retno Wulandari, M.Kom.', ipk: 3.66, status: 'Aman' },
  { nim: '2406120', nama: 'Danish Alfarizki', angkatan: '2024', prodi: 'Sistem Informasi', dosenWali: 'Dr. Bayu Setiawan, M.T.', ipk: 3.28, status: 'Aman' },
  { nim: '2406128', nama: 'Elsa Ramadhani', angkatan: '2024', prodi: 'Teknik Informatika', dosenWali: 'Dr. Bayu Setiawan, M.T.', ipk: 3.52, status: 'Aman' },
  { nim: '2406140', nama: 'Gita Anjani', angkatan: '2024', prodi: 'Teknik Komputer', dosenWali: 'Ir. Sri Handayani, M.T.', ipk: 3.74, status: 'Aman' },
  { nim: '2406168', nama: 'Karin Amelia Putri', angkatan: '2024', prodi: 'Teknik Komputer', dosenWali: 'Ir. Sri Handayani, M.T.', ipk: 3.69, status: 'Aman' },
]

export const ADMIN_DOSEN = [
  { nip: '198503122010011002', nama: 'Dr. Andi Wijaya, S.Kom., M.T.', email: 'andi.wijaya@dosen.ac.id', prodi: 'Teknik Informatika', mahasiswa: 32, status: 'Aktif' },
  { nip: '197805152005011003', nama: 'Dr. Retno Wulandari, M.Kom.', email: 'retno.wulandari@dosen.ac.id', prodi: 'Teknik Informatika', mahasiswa: 28, status: 'Aktif' },
  { nip: '198002102006041004', nama: 'Dr. Bayu Setiawan, M.T.', email: 'bayu.setiawan@dosen.ac.id', prodi: 'Sistem Informasi', mahasiswa: 30, status: 'Aktif' },
  { nip: '197506232003122001', nama: 'Ir. Sri Handayani, M.T.', email: 'sri.handayani@dosen.ac.id', prodi: 'Teknik Komputer', mahasiswa: 26, status: 'Aktif' },
  { nip: '198811032015021005', nama: 'Dr. Laila Ramadhani, M.Kom.', email: 'laila.ramadhani@dosen.ac.id', prodi: 'Teknik Informatika', mahasiswa: 25, status: 'Aktif' },
  { nip: '198305182010041006', nama: 'Dr. Maya Anggraini, M.T.', email: 'maya.anggraini@dosen.ac.id', prodi: 'Teknik Komputer', mahasiswa: 24, status: 'Aktif' },
  { nip: '199002152018011007', nama: 'Dr. Rizal Fahmi, S.Kom., M.T.', email: 'rizal.fahmi@dosen.ac.id', prodi: 'Teknik Informatika', mahasiswa: 22, status: 'Aktif' },
  { nip: '197709282008122008', nama: 'Dr. Fajar Nugroho, M.Si.', email: 'fajar.nugroho@dosen.ac.id', prodi: 'Sistem Informasi', mahasiswa: 20, status: 'Nonaktif' },
]

export const ADMIN_ORANGTUA = [
  { id: 'ORT-001', nama: 'Rina Kartika', email: 'rina.kartika@gmail.com', anak: 'Fatihah Az Zahra El Fahmy (2506499)', status: 'Terhubung' },
  { id: 'ORT-002', nama: 'Bambang Hermanto', email: 'bambang.hermanto@gmail.com', anak: 'Siti Aisyah (2506459)', status: 'Terhubung' },
  { id: 'ORT-003', nama: 'Sri Wahyuni', email: 'sri.wahyuni@gmail.com', anak: 'Nurul Hidayah (2506488)', status: 'Terhubung' },
  { id: 'ORT-004', nama: 'Agus Salim', email: 'agus.salim@gmail.com', anak: 'Ahmad Fauzi Rahman (2506418)', status: 'Terhubung' },
  { id: 'ORT-005', nama: 'Dwi Susanti', email: 'dwi.susanti@gmail.com', anak: 'Dewi Anggraini (2506425)', status: 'Terhubung' },
  { id: 'ORT-006', nama: 'Hendra Gunawan', email: 'hendra.gunawan@gmail.com', anak: 'Galih Permana (2506427)', status: 'Menunggu Verifikasi' },
]

export const ADMIN_SEMESTER = [
  { id: 'SEM-06', nama: 'Semester Genap 2025/2026', mulai: '9 Feb 2026', selesai: '27 Jun 2026', status: 'Aktif' },
  { id: 'SEM-05', nama: 'Semester Ganjil 2025/2026', mulai: '8 Sep 2025', selesai: '24 Jan 2026', status: 'Selesai' },
  { id: 'SEM-04', nama: 'Semester Genap 2024/2025', mulai: '10 Feb 2025', selesai: '28 Jun 2025', status: 'Selesai' },
  { id: 'SEM-03', nama: 'Semester Ganjil 2024/2025', mulai: '9 Sep 2024', selesai: '25 Jan 2025', status: 'Selesai' },
  { id: 'SEM-02', nama: 'Semester Genap 2023/2024', mulai: '12 Feb 2024', selesai: '29 Jun 2024', status: 'Selesai' },
]

export const ADMIN_MATAKULIAH = [
  { kode: 'IF201', nama: 'Algoritma dan Pemrograman', sks: 4, semester: 2, prodi: 'Teknik Informatika', dosen: 'Dr. Retno Wulandari, M.Kom.' },
  { kode: 'IF204', nama: 'Basis Data', sks: 4, semester: 4, prodi: 'Teknik Informatika', dosen: 'Dr. Bayu Setiawan, M.T.' },
  { kode: 'IF206', nama: 'Pemrograman Web', sks: 3, semester: 4, prodi: 'Teknik Informatika', dosen: 'Ir. Sri Handayani, M.T.' },
  { kode: 'IF208', nama: 'Sistem Operasi', sks: 3, semester: 4, prodi: 'Teknik Informatika', dosen: 'Prof. Dr. Hendra Gunawan' },
  { kode: 'IF203', nama: 'Struktur Data', sks: 3, semester: 3, prodi: 'Teknik Informatika', dosen: 'Dr. Laila Ramadhani, M.Kom.' },
  { kode: 'MA102', nama: 'Matematika Diskrit', sks: 3, semester: 3, prodi: 'Teknik Informatika', dosen: 'Dr. Fajar Nugroho, M.Si.' },
  { kode: 'IF310', nama: 'Jaringan Komputer', sks: 2, semester: 6, prodi: 'Teknik Informatika', dosen: 'Dr. Maya Anggraini, M.T.' },
  { kode: 'IF312', nama: 'Rekayasa Perangkat Lunak', sks: 2, semester: 6, prodi: 'Teknik Informatika', dosen: 'Dr. Rizal Fahmi, S.Kom., M.T.' },
  { kode: 'SI101', nama: 'Pengantar Sistem Informasi', sks: 3, semester: 1, prodi: 'Sistem Informasi', dosen: 'Dr. Bayu Setiawan, M.T.' },
  { kode: 'TK105', nama: 'Arsitektur Komputer', sks: 3, semester: 3, prodi: 'Teknik Komputer', dosen: 'Dr. Maya Anggraini, M.T.' },
]

// ---------- Izin akses orang tua (mahasiswa mengatur) ----------
export const IZIN_AKSES = [
  { id: 'iz1', icon: 'chart', label: 'IPK & IPS', desc: 'Menampilkan indeks prestasi semester dan kumulatif', allowed: true },
  { id: 'iz2', icon: 'check', label: 'Kehadiran', desc: 'Menampilkan persentase kehadiran tiap mata kuliah', allowed: true },
  { id: 'iz3', icon: 'book', label: 'Daftar Nilai Mata Kuliah', desc: 'Menampilkan nilai mata kuliah semester berjalan', allowed: true },
  { id: 'iz4', icon: 'clipboard', label: 'Tugas & Deadline', desc: 'Menampilkan daftar tugas dan tenggat pengumpulan', allowed: true },
  { id: 'iz5', icon: 'history', label: 'Riwayat Semester', desc: 'Menampilkan riwayat IPS, IPK, dan SKS tiap semester', allowed: true },
  { id: 'iz6', icon: 'alert', label: 'Laporan Kendala', desc: 'Menampilkan laporan kendala yang Anda ajukan', allowed: false },
  { id: 'iz7', icon: 'calendar', label: 'Jadwal & Catatan Pendampingan', desc: 'Menampilkan jadwal konsultasi dan catatan dosen wali', allowed: true },
  { id: 'iz8', icon: 'bell', label: 'Notifikasi Akademik', desc: 'Mengirim notifikasi akademik penting ke orang tua', allowed: true },
]

// ---------- FAQ ----------
export const FAQ_ITEMS = [
  {
    q: 'Apa itu SIAGA Akademik?',
    a: 'SIAGA Akademik (Sistem Informasi Antisipasi dan Pendampingan Akademik) adalah platform terintegrasi untuk memantau perkembangan akademik mahasiswa, mendeteksi potensi kendala sejak dini melalui Early Warning, serta memfasilitasi pendampingan oleh dosen wali dan keterlibatan orang tua.',
  },
  {
    q: 'Siapa saja yang dapat menggunakan SIAGA Akademik?',
    a: 'Ada empat peran utama: mahasiswa untuk memantau perkembangan studinya, dosen wali untuk membimbing mahasiswa, orang tua untuk mengikuti perkembangan akademik anaknya, dan admin untuk mengelola data serta sistem.',
  },
  {
    q: 'Bagaimana data akademik saya dipantau?',
    a: 'Data akademik seperti nilai, IPK/IPS, kehadiran, dan tugas dipantau setiap semester. Sistem menganalisis data tersebut dan memunculkan Early Warning secara otomatis jika terdeteksi potensi kendala, misalnya penurunan IPK atau kehadiran di bawah ambang batas.',
  },
  {
    q: 'Apakah orang tua dapat melihat seluruh data saya?',
    a: 'Tidak. Mahasiswa memiliki kendali penuh melalui menu Persetujuan Akses: Anda menentukan sendiri informasi akademik mana saja yang boleh dilihat oleh orang tua, mulai dari IPK, kehadiran, hingga catatan pendampingan.',
  },
  {
    q: 'Apa yang terjadi jika saya mendapat peringatan Early Warning?',
    a: 'Anda akan menerima notifikasi beserta rekomendasi penanganan. Dosen wali juga menerima informasi yang sama dan akan menghubungi Anda untuk penjadwalan pendampingan. Peringatan bukan sanksi, melainkan dukungan agar kendala akademik tertangani lebih awal.',
  },
  {
    q: 'Bagaimana cara berkonsultasi dengan dosen wali?',
    a: 'Buka menu Pendampingan, lalu ajukan jadwal konsultasi sesuai slot waktu yang tersedia. Konsultasi dapat dilakukan secara tatap muka maupun daring. Seluruh catatan konsultasi terdokumentasi agar perkembangan Anda mudah dipantau.',
  },
]

// ---------- Fitur landing ----------
export const FITUR_ITEMS = [
  {
    icon: 'bar', color: 'blue', title: 'Monitoring Akademik',
    desc: 'Pantau IPK, IPS, nilai mata kuliah, SKS, dan persentase kehadiran secara real-time dalam satu tampilan.',
  },
  {
    icon: 'alert', color: 'red', title: 'Early Warning',
    desc: 'Deteksi dini potensi kendala akademik seperti penurunan IPK atau kehadiran di bawah ambang batas.',
  },
  {
    icon: 'handheart', color: 'purple', title: 'Pendampingan',
    desc: 'Jadwalkan konsultasi dengan dosen wali, catat arahan, dan pantau tindak lanjutnya secara terstruktur.',
  },
  {
    icon: 'bell', color: 'gold', title: 'Notifikasi Akademik',
    desc: 'Terima pemberitahuan penting terkait nilai, deadline tugas, jadwal konsultasi, dan peringatan akademik.',
  },
]

export const CARA_KERJA = [
  { num: '01', title: 'Masuk & Terhubung', desc: 'Masuk dengan akun SIA Anda. Sistem otomatis mengenali peran: mahasiswa, dosen wali, orang tua, atau admin.' },
  { num: '02', title: 'Pemantauan Akademik', desc: 'Nilai, IPK/IPS, kehadiran, dan tugas dipantau setiap semester dan divisualisasikan dalam dashboard.' },
  { num: '03', title: 'Analisis & Early Warning', desc: 'Sistem menganalisis data dan memunculkan peringatan dini ketika terdeteksi potensi kendala akademik.' },
  { num: '04', title: 'Pendampingan & Tindak Lanjut', desc: 'Dosen wali memberikan pendampingan sesuai rekomendasi, dan orang tua dapat turut mendukung dari rumah.' },
]

export const MANFAAT_ROLES = [
  {
    tag: 'Untuk Mahasiswa', icon: 'grad',
    title: 'Kenali kondisi akademikmu lebih awal, jangan tunggu remidi.',
    desc: 'Pantau perkembangan studi secara mandiri, dapatkan peringatan dini, dan konsultasi dengan dosen wali tanpa harus antre.',
    points: ['Dashboard akademik personal yang mudah dipahami', 'Peringatan dini sebelum nilai terdampak', 'Pengajuan laporan kendala cukup dari genggaman'],
    illu: 'study',
  },
  {
    tag: 'Untuk Dosen Wali', icon: 'users',
    title: '32 mahasiswa bimbingan, satu layar penuh wawasan.',
    desc: 'Dapatkan gambaran menyeluruh atas mahasiswa bimbingan, prioritaskan yang paling membutuhkan perhatian, dan dokumentasikan pendampingan.',
    points: ['Daftar mahasiswa dengan status akademik', 'Early Warning berperingkat prioritas', 'Jadwal & catatan konsultasi terpusat'],
    illu: 'consult',
  },
  {
    tag: 'Untuk Orang Tua', icon: 'handheart',
    title: 'Ikut mendampingi dari jauh, tanpa harus menunggu kabar.',
    desc: 'Orang tua mendapat ringkasan perkembangan akademik sesuai izin yang diberikan mahasiswa, sehingga dukungan datang tepat waktu.',
    points: ['Ringkasan IPK, SKS, dan kehadiran', 'Notifikasi akademik penting', 'Privasi terjaga — akses hanya sesuai izin mahasiswa'],
    illu: 'parent',
  },
]
