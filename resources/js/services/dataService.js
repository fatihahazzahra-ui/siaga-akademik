import axios from 'axios'
import {
  USERS,
  DEMO_ACCOUNTS,
  MATA_KULIAH,
  RIWAYAT_SEMESTER,
  TUGAS,
  NOTIFIKASI,
  MAHASISWA_BIMBINGAN,
  PERKEMBANGAN_BIMBINGAN,
  EARLY_WARNING_LIST,
  EARLY_WARNING_MAHASISWA,
  LAPORAN_KENDALA_CATEGORIES,
  LAPORAN_KENDALA,
  LAPORAN_MASUK,
  DOSEN_WALI_INFO,
  JADWAL_KONSULTASI,
  RIWAYAT_PENDAMPINGAN,
  JADWAL_DOSEN,
  AKTIVITAS_SISTEM,
  AKTIVITAS_TERBARU,
  STATISTIK_PENGGUNA,
  ADMIN_MAHASISWA,
  ADMIN_DOSEN,
  ADMIN_ORANGTUA,
  ADMIN_SEMESTER,
  ADMIN_MATAKULIAH,
  IZIN_AKSES,
  FAQ_ITEMS,
  FITUR_ITEMS,
  CARA_KERJA,
  MANFAAT_ROLES,
} from '../data/mockData'

// ============================================================
// DATA SERVICE — Satu-satunya pintu pengambilan data aplikasi
// Mode dikendalikan oleh VITE_DATA_MODE ("mock" | "api"), default "mock".
// Bentuk data antara mode "mock" dan "api" dijaga identik.
// ============================================================

const RAW_MODE = String(import.meta.env.VITE_DATA_MODE || 'mock').trim().toLowerCase()
export const DATA_MODE = RAW_MODE === 'api' ? 'api' : 'mock'
export const isApiMode = () => DATA_MODE === 'api'

// Pilihan program studi: mode "api" mengikuti data di database, mode "mock" mengikuti data contoh.
export const PRODI_OPTIONS = isApiMode()
  ? ['Ilmu Komputer', 'Pendidikan Ilmu Komputer']
  : ['Teknik Informatika', 'Sistem Informasi', 'Teknik Komputer']

const LS_USER = 'siaga_user'
const LS_NOTIFS = 'siaga_notifs'

const apiClient = axios.create({
  baseURL: '/',
  withCredentials: true,
  withXSRFToken: true,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  },
})

async function ensureCsrfCookie() {
  await apiClient.get('/sanctum/csrf-cookie')
}

function clone(value) {
  return JSON.parse(JSON.stringify(value))
}

function normalizeRole(role) {
  if (role === 'dosen_wali') return 'dosen'
  if (role === 'orang_tua') return 'orangtua'
  return role
}

function normalizeUser(user) {
  if (!user) return null
  return {
    ...user,
    role: normalizeRole(user.role),
  }
}

// ---------- AUTH & PROFIL ----------

export async function getDemoAccounts() {
  return clone(DEMO_ACCOUNTS)
}

export function getStoredUser() {
  if (isApiMode()) return null
  try {
    const raw = localStorage.getItem(LS_USER)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export async function getCurrentUser() {
  if (!isApiMode()) {
    return getStoredUser()
  }
  try {
    const { data } = await apiClient.get('/api/me')
    return normalizeUser(data?.data ?? data)
  } catch {
    return null
  }
}

export const me = getCurrentUser

export async function login({ role = 'mahasiswa', email = '', password = '', remember = true } = {}) {
  if (!isApiMode()) {
    const u = clone(USERS[role] || USERS.mahasiswa)
    localStorage.setItem(LS_USER, JSON.stringify(u))
    return u
  }

  await ensureCsrfCookie()
  const { data } = await apiClient.post('/api/login', {
    email,
    password,
    remember,
  })
  return normalizeUser(data?.user ?? data?.data ?? data)
}

export async function logout() {
  if (!isApiMode()) {
    localStorage.removeItem(LS_USER)
    return
  }
  await ensureCsrfCookie()
  await apiClient.post('/api/logout')
}

export async function updateProfile(patch) {
  if (!isApiMode()) {
    const current = getStoredUser() || {}
    const next = { ...current, ...patch }
    localStorage.setItem(LS_USER, JSON.stringify(next))
    return next
  }
  const { data } = await apiClient.put('/api/profile', patch)
  return normalizeUser(data?.user ?? data?.data ?? data)
}

// ---------- NOTIFIKASI ----------

export function getStoredNotifications() {
  if (isApiMode()) {
    return { mahasiswa: [], dosen: [], orangtua: [], admin: [] }
  }
  try {
    const raw = localStorage.getItem(LS_NOTIFS)
    if (raw) return JSON.parse(raw)
  } catch {
    // abaikan error parse localStorage
  }
  return clone(NOTIFIKASI)
}

export async function getNotifications() {
  if (!isApiMode()) {
    return getStoredNotifications()
  }
  const { data } = await apiClient.get('/api/notifications')
  return data?.data ?? data
}

export function saveStoredNotifications(notifs) {
  if (!isApiMode()) {
    localStorage.setItem(LS_NOTIFS, JSON.stringify(notifs))
  }
}

export async function markNotificationRead(id) {
  if (!isApiMode()) return
  await apiClient.patch(`/api/notifications/${id}/read`)
}

export async function markAllNotificationsRead() {
  if (!isApiMode()) return
  await apiClient.post('/api/notifications/read-all')
}

// ---------- LANDING ----------

export async function getLandingContent() {
  // Konten landing page bersifat statis (teks pemasaran), jadi sama untuk mode "mock" dan "api".
  return {
    fiturItems: clone(FITUR_ITEMS),
    caraKerja: clone(CARA_KERJA),
    manfaatRoles: clone(MANFAAT_ROLES),
    faqItems: clone(FAQ_ITEMS),
  }
}

// ---------- AKADEMIK MAHASISWA & ORANG TUA ----------

export async function getRiwayatSemester() {
  if (!isApiMode()) return clone(RIWAYAT_SEMESTER)
  const { data } = await apiClient.get('/api/academic/semesters')
  return data?.data ?? data
}

export async function getMataKuliah(semester = '') {
  if (!isApiMode()) return clone(MATA_KULIAH)
  const { data } = await apiClient.get('/api/academic/courses', {
    params: semester ? { semester } : undefined,
  })
  return data?.data ?? data
}

export async function getTugas(semester = '') {
  if (!isApiMode()) return clone(TUGAS)
  const { data } = await apiClient.get('/api/academic/assignments', {
    params: semester ? { semester } : undefined,
  })
  return data?.data ?? data
}

// ---------- DOSEN WALI & BIMBINGAN ----------

export async function getMahasiswaBimbingan() {
  if (!isApiMode()) return clone(MAHASISWA_BIMBINGAN)
  const { data } = await apiClient.get('/api/lecturer/students')
  return data?.data ?? data
}

export async function getPerkembanganBimbingan() {
  if (!isApiMode()) return clone(PERKEMBANGAN_BIMBINGAN)
  const { data } = await apiClient.get('/api/lecturer/progress')
  return data?.data ?? data
}

export async function getJadwalDosen() {
  if (!isApiMode()) return clone(JADWAL_DOSEN)
  const { data } = await apiClient.get('/api/mentoring/lecturer-schedules')
  return data?.data ?? data
}

// ---------- EARLY WARNING ----------

export async function getEarlyWarnings() {
  if (!isApiMode()) return clone(EARLY_WARNING_LIST)
  const { data } = await apiClient.get('/api/early-warnings')
  return data?.data ?? data
}

export async function getStudentEarlyWarnings() {
  if (!isApiMode()) return clone(EARLY_WARNING_MAHASISWA)
  const { data } = await apiClient.get('/api/early-warnings/me')
  return data?.data ?? data
}

export async function updateEarlyWarningStatus(id, status) {
  if (!isApiMode()) return { id, status }
  const { data } = await apiClient.patch(`/api/early-warnings/${id}`, { status })
  return data?.data ?? data
}

// ---------- LAPORAN KENDALA ----------

export async function getLaporanCategories() {
  if (!isApiMode()) return clone(LAPORAN_KENDALA_CATEGORIES)
  const { data } = await apiClient.get('/api/issue-categories')
  return data?.data ?? data
}

export async function getStudentLaporan() {
  if (!isApiMode()) return clone(LAPORAN_KENDALA)
  const { data } = await apiClient.get('/api/issues/me')
  return data?.data ?? data
}

export async function createStudentLaporan(payload) {
  if (!isApiMode()) {
    return {
      id: `LRP-${113 + (payload.existingCount || 0)}`,
      judul: payload.judul,
      kategori: payload.kategori,
      tanggal: '10 Des 2026',
      status: 'Menunggu',
      deskripsi: payload.deskripsi,
      lampiran: payload.file?.name || null,
    }
  }
  const formData = new FormData()
  formData.append('kategori', payload.kategori)
  formData.append('judul', payload.judul)
  formData.append('deskripsi', payload.deskripsi)
  if (payload.file) formData.append('lampiran', payload.file)
  const { data } = await apiClient.post('/api/issues', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return data?.data ?? data
}

export async function getIncomingLaporan() {
  if (!isApiMode()) return clone(LAPORAN_MASUK)
  const { data } = await apiClient.get('/api/issues')
  return data?.data ?? data
}

export async function updateLaporanStatus(id, status) {
  if (!isApiMode()) return { id, status }
  const { data } = await apiClient.patch(`/api/issues/${id}`, { status })
  return data?.data ?? data
}

// ---------- PENDAMPINGAN ----------

export async function getDosenWaliInfo() {
  if (!isApiMode()) return clone(DOSEN_WALI_INFO)
  const { data } = await apiClient.get('/api/mentoring/advisor')
  return data?.data ?? data
}

export async function getStudentKonsultasi() {
  if (!isApiMode()) return clone(JADWAL_KONSULTASI)
  const { data } = await apiClient.get('/api/mentoring/schedules')
  return data?.data ?? data
}

export async function createStudentKonsultasi({ tanggal, jam, topik, via }) {
  if (!isApiMode()) {
    return {
      id: `jd${Date.now()}`,
      hari: new Date(tanggal).toLocaleDateString('id-ID', { weekday: 'long' }),
      tanggal: new Date(tanggal).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }),
      jam,
      topik,
      status: 'Menunggu Konfirmasi',
      via,
    }
  }
  const { data } = await apiClient.post('/api/mentoring/schedules', { tanggal, jam, topik, via })
  return data?.data ?? data
}

export async function cancelStudentKonsultasi(id) {
  if (!isApiMode()) return
  await apiClient.delete(`/api/mentoring/schedules/${id}`)
}

export async function getRiwayatPendampingan() {
  if (!isApiMode()) return clone(RIWAYAT_PENDAMPINGAN)
  const { data } = await apiClient.get('/api/mentoring/history')
  return data?.data ?? data
}

export async function confirmDosenJadwal(id) {
  if (!isApiMode()) return { id, status: 'Dijadwalkan' }
  const { data } = await apiClient.patch(`/api/mentoring/lecturer-schedules/${id}/confirm`)
  return data?.data ?? data
}

export async function completeDosenJadwal(id) {
  if (!isApiMode()) return { id, status: 'Selesai' }
  const { data } = await apiClient.patch(`/api/mentoring/lecturer-schedules/${id}/complete`)
  return data?.data ?? data
}

export async function saveDosenCatatan(id, catatan) {
  if (!isApiMode()) return { id, catatan }
  const { data } = await apiClient.post(`/api/mentoring/lecturer-schedules/${id}/notes`, { catatan })
  return data?.data ?? data
}

export async function scheduleKonsultasi(payload) {
  if (!isApiMode()) return payload
  const { data } = await apiClient.post('/api/mentoring/lecturer-schedules', payload)
  return data?.data ?? data
}

// ---------- PERSETUJUAN AKSES ORANG TUA ----------

export async function getIzinAkses() {
  if (!isApiMode()) return clone(IZIN_AKSES)
  const { data } = await apiClient.get('/api/parent-consents')
  return data?.data ?? data
}

export async function saveIzinAkses(items) {
  if (!isApiMode()) return clone(items)
  const { data } = await apiClient.put('/api/parent-consents', { items })
  return data?.data ?? data
}

// ---------- ADMIN DASHBOARD & MASTER DATA ----------

export async function getAdminDashboardData() {
  if (!isApiMode()) {
    return {
      aktivitasSistem: clone(AKTIVITAS_SISTEM),
      aktivitasTerbaru: clone(AKTIVITAS_TERBARU),
      statistikPengguna: clone(STATISTIK_PENGGUNA),
    }
  }
  const { data } = await apiClient.get('/api/admin/dashboard')
  return data?.data ?? data
}

function createAdminCrudService(endpoint, mockRows) {
  return {
    async list() {
      if (!isApiMode()) return clone(mockRows)
      const { data } = await apiClient.get(endpoint)
      return data?.data ?? data
    },
    async create(payload) {
      if (!isApiMode()) return clone(payload)
      const { data } = await apiClient.post(endpoint, payload)
      return data?.data ?? data
    },
    async update(id, payload) {
      if (!isApiMode()) return clone({ ...payload, id })
      const { data } = await apiClient.put(`${endpoint}/${id}`, payload)
      return data?.data ?? data
    },
    async remove(id) {
      if (!isApiMode()) return
      await apiClient.delete(`${endpoint}/${id}`)
    },
  }
}

export const adminMahasiswaService = createAdminCrudService('/api/admin/students', ADMIN_MAHASISWA)
export const adminDosenService = createAdminCrudService('/api/admin/lecturers', ADMIN_DOSEN)
export const adminOrangTuaService = createAdminCrudService('/api/admin/parents', ADMIN_ORANGTUA)
export const adminSemesterService = createAdminCrudService('/api/admin/semesters', ADMIN_SEMESTER)
export const adminMataKuliahService = createAdminCrudService('/api/admin/courses', ADMIN_MATAKULIAH)
