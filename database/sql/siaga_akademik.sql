/*==================================================================*/
/*  SIAGA AKADEMIK - Sistem Informasi Antisipasi dan Pendampingan Akademik
 *  File SQL lengkap: 20 tabel, 31 foreign key, index, dummy data (fiktif).
 *  Selaras dengan ERD: ERD_SIAGA_Akademik.drawio / .png / .pdf
 *
 *  CARA IMPORT (Laragon):
    1) Jalankan Laragon -> mulai Apache & MySQL.
    2) Buka http://localhost/phpmyadmin (user root, password kosong bawaan Laragon).
    3) Tab Import -> pilih file ini -> format SQL -> Go.
       (CREATE DATABASE dan USE sudah ada di file; tidak perlu memilih database dulu.)
    4) Verifikasi: harus ada 20 tabel ber-prefix siaga_akademik.
 *
 *  PENTING:
    - SELURUH DATA ADALAH DATA SIMULASI / FIKTIF untuk pengujian demo,
      bukan data mahasiswa/pengajar asli (ketentuan G tugas besar).
    - Semua akun demo memakai kata sandi: password
      (hash bcrypt siap dipakai Laravel Auth: users.password).
    - Struktur memakai InnoDB + utf8mb4_unicode_ci sesuai standar Laravel.
    - Aman di-import berulang: tabel lama di-DROP lebih dulu (urutan terbalik).
 */
/*==================================================================*/

SET NAMES utf8mb4;
CREATE DATABASE IF NOT EXISTS `siaga_akademik` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `siaga_akademik`;

-- ============================================================
-- 1) HAPUS TABEL LAMA (urutan terbalik, aman untuk import ulang)
-- ============================================================
SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS `parent_access_consents`;
DROP TABLE IF EXISTS `notifications`;
DROP TABLE IF EXISTS `mentoring_follow_ups`;
DROP TABLE IF EXISTS `mentoring_sessions`;
DROP TABLE IF EXISTS `early_warnings`;
DROP TABLE IF EXISTS `warning_rules`;
DROP TABLE IF EXISTS `student_issues`;
DROP TABLE IF EXISTS `issue_categories`;
DROP TABLE IF EXISTS `assignment_submissions`;
DROP TABLE IF EXISTS `assignments`;
DROP TABLE IF EXISTS `attendance_records`;
DROP TABLE IF EXISTS `course_grades`;
DROP TABLE IF EXISTS `academic_records`;
DROP TABLE IF EXISTS `courses`;
DROP TABLE IF EXISTS `semesters`;
DROP TABLE IF EXISTS `student_parents`;
DROP TABLE IF EXISTS `parent_profiles`;
DROP TABLE IF EXISTS `student_profiles`;
DROP TABLE IF EXISTS `lecturer_profiles`;
DROP TABLE IF EXISTS `users`;
SET FOREIGN_KEY_CHECKS = 1;

-- ============================================================
-- 2) PEMBENTUKAN 20 TABEL (urutan ketergantungan FK)
-- ============================================================

-- ---------- 01. users : Identitas dan autentikasi seluruh peran (tabel bawaan Laravel + kolom role) ----------
CREATE TABLE `users` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(100) NOT NULL,
  `email` VARCHAR(255) NOT NULL,
  `email_verified_at` TIMESTAMP NULL,
  `password` VARCHAR(255) NOT NULL,
  `role` ENUM('admin', 'mahasiswa', 'dosen_wali', 'orang_tua') NOT NULL,
  `remember_token` VARCHAR(100) NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_users_email` (`email`),
  KEY `idx_users_role` (`role`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Identitas dan autentikasi seluruh peran (tabel bawaan Laravel + kolom role)';

-- ---------- 02. lecturer_profiles : Profil dosen wali (1:1 ke users) ----------
CREATE TABLE `lecturer_profiles` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` BIGINT UNSIGNED NOT NULL,
  `nip` VARCHAR(30) NOT NULL,
  `jabatan_akademik` ENUM('Asisten Ahli', 'Lektor', 'Lektor Kepala', 'Profesor') NULL,
  `program_studi` ENUM('Ilmu Komputer', 'Pendidikan Ilmu Komputer') NOT NULL,
  `telepon` VARCHAR(20) NULL,
  `alamat` VARCHAR(255) NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_lecturer_profiles_user_id` (`user_id`),
  UNIQUE KEY `uq_lecturer_profiles_nip` (`nip`),
  CONSTRAINT `fk_lecturer_profiles_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Profil dosen wali (1:1 ke users)';

-- ---------- 03. student_profiles : Profil akademik mahasiswa (1:1 ke users; NIM unik; dosen wali wajib) ----------
CREATE TABLE `student_profiles` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` BIGINT UNSIGNED NOT NULL,
  `nim` VARCHAR(20) NOT NULL,
  `angkatan` SMALLINT UNSIGNED NOT NULL,
  `program_studi` ENUM('Ilmu Komputer', 'Pendidikan Ilmu Komputer') NOT NULL,
  `status` ENUM('aktif', 'cuti', 'nonaktif', 'lulus') NOT NULL DEFAULT 'aktif',
  `jenis_kelamin` ENUM('L', 'P') NULL,
  `tanggal_lahir` DATE NULL,
  `telepon` VARCHAR(20) NULL,
  `alamat` VARCHAR(255) NULL,
  `supervisor_lecturer_id` BIGINT UNSIGNED NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_student_profiles_user_id` (`user_id`),
  UNIQUE KEY `uq_student_profiles_nim` (`nim`),
  KEY `idx_student_profiles_supervisor` (`supervisor_lecturer_id`),
  CONSTRAINT `fk_student_profiles_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_student_profiles_supervisor_lecturer_id` FOREIGN KEY (`supervisor_lecturer_id`) REFERENCES `lecturer_profiles` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Profil akademik mahasiswa (1:1 ke users; NIM unik; dosen wali wajib)';

-- ---------- 04. parent_profiles : Profil orang tua / wali mahasiswa (1:1 ke users) ----------
CREATE TABLE `parent_profiles` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` BIGINT UNSIGNED NOT NULL,
  `pekerjaan` VARCHAR(100) NULL,
  `telepon` VARCHAR(20) NULL,
  `alamat` VARCHAR(255) NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_parent_profiles_user_id` (`user_id`),
  CONSTRAINT `fk_parent_profiles_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Profil orang tua / wali mahasiswa (1:1 ke users)';

-- ---------- 05. student_parents : Pivot M:N mahasiswa-ortu; atribut hubungan milik pasangan ----------
CREATE TABLE `student_parents` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `student_id` BIGINT UNSIGNED NOT NULL,
  `parent_id` BIGINT UNSIGNED NOT NULL,
  `hubungan` ENUM('ayah', 'ibu', 'wali') NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_student_parents_pair` (`student_id`, `parent_id`),
  KEY `idx_student_parents_parent` (`parent_id`),
  CONSTRAINT `fk_student_parents_student_id` FOREIGN KEY (`student_id`) REFERENCES `student_profiles` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_student_parents_parent_id` FOREIGN KEY (`parent_id`) REFERENCES `parent_profiles` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Pivot M:N mahasiswa-ortu; atribut hubungan milik pasangan';

-- ---------- 06. semesters : Kalender semester akademik; is_aktif menandai semester berjalan ----------
CREATE TABLE `semesters` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `tahun_ajaran` VARCHAR(9) NOT NULL,
  `ganjil_genap` ENUM('Ganjil', 'Genap') NOT NULL,
  `tanggal_mulai` DATE NOT NULL,
  `tanggal_selesai` DATE NOT NULL,
  `is_aktif` TINYINT(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_semesters_term` (`tahun_ajaran`, `ganjil_genap`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Kalender semester akademik; is_aktif menandai semester berjalan';

-- ---------- 07. courses : Master mata kuliah (kode unik, sks, tingkat semester) ----------
CREATE TABLE `courses` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `kode` VARCHAR(15) NOT NULL,
  `nama` VARCHAR(150) NOT NULL,
  `sks` TINYINT UNSIGNED NOT NULL,
  `semester_tingkat` TINYINT UNSIGNED NOT NULL,
  `program_studi` ENUM('Ilmu Komputer', 'Pendidikan Ilmu Komputer') NOT NULL,
  `jenis` ENUM('wajib', 'pilihan') NOT NULL DEFAULT 'wajib',
  `deskripsi` TEXT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_courses_kode` (`kode`),
  KEY `idx_courses_tingkat` (`semester_tingkat`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Master mata kuliah (kode unik, sks, tingkat semester)';

-- ---------- 08. academic_records : KHS per mahasiswa per semester: IPS, SKS diambil/lulus (IPK dihitung, tak disimpan) ----------
CREATE TABLE `academic_records` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `student_id` BIGINT UNSIGNED NOT NULL,
  `semester_id` BIGINT UNSIGNED NOT NULL,
  `ips` DECIMAL(4,2) NULL,
  `sks_diambil` TINYINT UNSIGNED NOT NULL,
  `sks_lulus` TINYINT UNSIGNED NULL,
  `status` ENUM('berjalan', 'selesai') NOT NULL DEFAULT 'berjalan',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_academic_records_student_semester` (`student_id`, `semester_id`),
  KEY `idx_academic_records_semester` (`semester_id`),
  CONSTRAINT `fk_academic_records_student_id` FOREIGN KEY (`student_id`) REFERENCES `student_profiles` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_academic_records_semester_id` FOREIGN KEY (`semester_id`) REFERENCES `semesters` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='KHS per mahasiswa per semester: IPS, SKS diambil/lulus (IPK dihitung, tak disimpan)';

-- ---------- 09. course_grades : Nilai per mata kuliah per semester (skala UPI A..E + bobot) ----------
CREATE TABLE `course_grades` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `academic_record_id` BIGINT UNSIGNED NOT NULL,
  `course_id` BIGINT UNSIGNED NOT NULL,
  `nilai_huruf` ENUM('A', 'AB', 'B', 'BC', 'C', 'D', 'E') NULL,
  `bobot_nilai` DECIMAL(3,2) NULL,
  `status` ENUM('berjalan', 'lulus', 'tidak_lulus') NOT NULL DEFAULT 'berjalan',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_course_grades_record_course` (`academic_record_id`, `course_id`),
  KEY `idx_course_grades_course` (`course_id`),
  CONSTRAINT `fk_course_grades_academic_record_id` FOREIGN KEY (`academic_record_id`) REFERENCES `academic_records` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_course_grades_course_id` FOREIGN KEY (`course_id`) REFERENCES `courses` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Nilai per mata kuliah per semester (skala UPI A..E + bobot)';

-- ---------- 10. attendance_records : Presensi per pertemuan: hadir / izin / sakit / alfa ----------
CREATE TABLE `attendance_records` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `student_id` BIGINT UNSIGNED NOT NULL,
  `course_id` BIGINT UNSIGNED NOT NULL,
  `semester_id` BIGINT UNSIGNED NOT NULL,
  `tanggal` DATE NOT NULL,
  `status_kehadiran` ENUM('hadir', 'izin', 'sakit', 'alfa') NOT NULL,
  `keterangan` VARCHAR(255) NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_attendance_records_unique` (`student_id`, `course_id`, `semester_id`, `tanggal`),
  KEY `idx_attendance_course` (`course_id`),
  KEY `idx_attendance_semester` (`semester_id`),
  CONSTRAINT `fk_attendance_records_student_id` FOREIGN KEY (`student_id`) REFERENCES `student_profiles` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_attendance_records_course_id` FOREIGN KEY (`course_id`) REFERENCES `courses` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_attendance_records_semester_id` FOREIGN KEY (`semester_id`) REFERENCES `semesters` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Presensi per pertemuan: hadir / izin / sakit / alfa';

-- ---------- 11. assignments : Master tugas per mata kuliah per semester + tenggat ----------
CREATE TABLE `assignments` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `course_id` BIGINT UNSIGNED NOT NULL,
  `semester_id` BIGINT UNSIGNED NOT NULL,
  `judul` VARCHAR(150) NOT NULL,
  `deskripsi` TEXT NULL,
  `deadline` DATETIME NOT NULL,
  `dibuat_oleh` BIGINT UNSIGNED NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_assignments_course` (`course_id`),
  KEY `idx_assignments_semester` (`semester_id`),
  KEY `idx_assignments_dibuat` (`dibuat_oleh`),
  CONSTRAINT `fk_assignments_course_id` FOREIGN KEY (`course_id`) REFERENCES `courses` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_assignments_semester_id` FOREIGN KEY (`semester_id`) REFERENCES `semesters` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_assignments_dibuat_oleh` FOREIGN KEY (`dibuat_oleh`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Master tugas per mata kuliah per semester + tenggat';

-- ---------- 12. assignment_submissions : Status pengumpulan tugas per mahasiswa: belum / dikumpulkan / terlambat / dinilai ----------
CREATE TABLE `assignment_submissions` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `assignment_id` BIGINT UNSIGNED NOT NULL,
  `student_id` BIGINT UNSIGNED NOT NULL,
  `status` ENUM('belum_dikumpulkan', 'dikumpulkan', 'terlambat', 'dinilai') NOT NULL DEFAULT 'belum_dikumpulkan',
  `dikumpulkan_at` DATETIME NULL,
  `file_path` VARCHAR(255) NULL,
  `nilai` DECIMAL(5,2) NULL,
  `umpan_balik` TEXT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_assignment_submissions_pair` (`assignment_id`, `student_id`),
  KEY `idx_submissions_student` (`student_id`),
  CONSTRAINT `fk_assignment_submissions_assignment_id` FOREIGN KEY (`assignment_id`) REFERENCES `assignments` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_assignment_submissions_student_id` FOREIGN KEY (`student_id`) REFERENCES `student_profiles` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Status pengumpulan tugas per mahasiswa: belum / dikumpulkan / terlambat / dinilai';

-- ---------- 13. issue_categories : Kategori kendala yang dikelola admin (bisa dinonaktifkan tanpa hapus) ----------
CREATE TABLE `issue_categories` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `nama` VARCHAR(100) NOT NULL,
  `deskripsi` VARCHAR(255) NULL,
  `is_aktif` TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_issue_categories_nama` (`nama`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Kategori kendala yang dikelola admin (bisa dinonaktifkan tanpa hapus)';

-- ---------- 14. student_issues : Laporan kendala mahasiswa (pemicu kondisi kelima EWS) ----------
CREATE TABLE `student_issues` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `student_id` BIGINT UNSIGNED NOT NULL,
  `issue_category_id` BIGINT UNSIGNED NOT NULL,
  `judul` VARCHAR(150) NOT NULL,
  `isi` TEXT NOT NULL,
  `status` ENUM('baru', 'ditinjau', 'ditindaklanjuti', 'selesai') NOT NULL DEFAULT 'baru',
  PRIMARY KEY (`id`),
  KEY `idx_student_issues_student` (`student_id`),
  KEY `idx_student_issues_category` (`issue_category_id`),
  CONSTRAINT `fk_student_issues_student_id` FOREIGN KEY (`student_id`) REFERENCES `student_profiles` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_student_issues_issue_category_id` FOREIGN KEY (`issue_category_id`) REFERENCES `issue_categories` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Laporan kendala mahasiswa (pemicu kondisi kelima EWS)';

-- ---------- 15. warning_rules : Aturan EWS terkonfigurasi admin: jenis, ambang, prioritas, aktif ----------
CREATE TABLE `warning_rules` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `nama` VARCHAR(150) NOT NULL,
  `jenis` ENUM('ips_turun', 'ipk_turun', 'kehadiran_dibawah_batas', 'tugas_belum_dikumpulkan', 'sks_terlambat', 'laporan_kendala') NOT NULL,
  `ambang_batas` DECIMAL(6,2) NOT NULL,
  `deskripsi` VARCHAR(255) NULL,
  `tingkat_prioritas` ENUM('rendah', 'sedang', 'tinggi', 'kritis') NOT NULL DEFAULT 'sedang',
  `is_aktif` TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`),
  KEY `idx_warning_rules_jenis` (`jenis`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Aturan EWS terkonfigurasi admin: jenis, ambang, prioritas, aktif';

-- ---------- 16. early_warnings : Catatan peringatan dini + bukti konteks (dosen penerima, nilai terukur) ----------
CREATE TABLE `early_warnings` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `warning_rule_id` BIGINT UNSIGNED NOT NULL,
  `student_id` BIGINT UNSIGNED NOT NULL,
  `lecturer_id` BIGINT UNSIGNED NOT NULL,
  `semester_id` BIGINT UNSIGNED NULL,
  `nilai_terukur` DECIMAL(6,2) NULL,
  `deskripsi` VARCHAR(255) NOT NULL,
  `status` ENUM('baru', 'dilihat', 'ditindaklanjuti', 'selesai') NOT NULL DEFAULT 'baru',
  PRIMARY KEY (`id`),
  KEY `idx_early_warnings_rule` (`warning_rule_id`),
  KEY `idx_early_warnings_student` (`student_id`),
  KEY `idx_early_warnings_lecturer` (`lecturer_id`),
  KEY `idx_early_warnings_semester` (`semester_id`),
  CONSTRAINT `fk_early_warnings_warning_rule_id` FOREIGN KEY (`warning_rule_id`) REFERENCES `warning_rules` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_early_warnings_student_id` FOREIGN KEY (`student_id`) REFERENCES `student_profiles` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_early_warnings_lecturer_id` FOREIGN KEY (`lecturer_id`) REFERENCES `lecturer_profiles` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_early_warnings_semester_id` FOREIGN KEY (`semester_id`) REFERENCES `semesters` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Catatan peringatan dini + bukti konteks (dosen penerima, nilai terukur)';

-- ---------- 17. mentoring_sessions : Sesi pendampingan dosen wali <-> mahasiswa (boleh dipicu early warning) ----------
CREATE TABLE `mentoring_sessions` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `student_id` BIGINT UNSIGNED NOT NULL,
  `lecturer_id` BIGINT UNSIGNED NOT NULL,
  `early_warning_id` BIGINT UNSIGNED NULL,
  `jadwal` DATETIME NOT NULL,
  `metode` ENUM('tatap-muka', 'daring', 'telepon') NOT NULL,
  `topik` VARCHAR(150) NULL,
  `hasil_pembahasan` TEXT NULL,
  `status` ENUM('terjadwal', 'selesai', 'dibatalkan') NOT NULL DEFAULT 'terjadwal',
  PRIMARY KEY (`id`),
  KEY `idx_mentoring_student` (`student_id`),
  KEY `idx_mentoring_lecturer` (`lecturer_id`),
  KEY `idx_mentoring_warning` (`early_warning_id`),
  CONSTRAINT `fk_mentoring_sessions_student_id` FOREIGN KEY (`student_id`) REFERENCES `student_profiles` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_mentoring_sessions_lecturer_id` FOREIGN KEY (`lecturer_id`) REFERENCES `lecturer_profiles` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_mentoring_sessions_early_warning_id` FOREIGN KEY (`early_warning_id`) REFERENCES `early_warnings` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Sesi pendampingan dosen wali <-> mahasiswa (boleh dipicu early warning)';

-- ---------- 18. mentoring_follow_ups : Tindak lanjut kesepakatan sesi pendampingan ----------
CREATE TABLE `mentoring_follow_ups` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `mentoring_session_id` BIGINT UNSIGNED NOT NULL,
  `rincian_tindak_lanjut` TEXT NOT NULL,
  `tenggat` DATE NULL,
  `status` ENUM('menunggu', 'dikerjakan', 'selesai') NOT NULL DEFAULT 'menunggu',
  `selesai_at` DATETIME NULL,
  PRIMARY KEY (`id`),
  KEY `idx_followups_session` (`mentoring_session_id`),
  CONSTRAINT `fk_mentoring_follow_ups_mentoring_session_id` FOREIGN KEY (`mentoring_session_id`) REFERENCES `mentoring_sessions` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Tindak lanjut kesepakatan sesi pendampingan';

-- ---------- 19. notifications : Notifikasi per penerima; dibaca_at NULL = belum dibaca ----------
CREATE TABLE `notifications` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `penerima_user_id` BIGINT UNSIGNED NOT NULL,
  `judul` VARCHAR(150) NOT NULL,
  `pesan` TEXT NOT NULL,
  `tipe` VARCHAR(50) NOT NULL,
  `dibaca_at` TIMESTAMP NULL,
  PRIMARY KEY (`id`),
  KEY `idx_notifications_penerima` (`penerima_user_id`),
  CONSTRAINT `fk_notifications_penerima_user_id` FOREIGN KEY (`penerima_user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Notifikasi per penerima; dibaca_at NULL = belum dibaca';

-- ---------- 20. parent_access_consents : Konsentasi akses orang tua per cakupan data; dapat dicabut/ditolak ----------
CREATE TABLE `parent_access_consents` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `student_id` BIGINT UNSIGNED NOT NULL,
  `parent_id` BIGINT UNSIGNED NOT NULL,
  `cakupan_data` ENUM('ringkasan_akademik', 'nilai', 'kehadiran', 'tugas', 'laporan_kendala', 'pendampingan') NOT NULL,
  `status` ENUM('disetujui', 'ditolak', 'dicabut') NOT NULL DEFAULT 'disetujui',
  `disetujui_at` TIMESTAMP NULL,
  `dicabut_at` TIMESTAMP NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_consents_scope` (`student_id`, `parent_id`, `cakupan_data`),
  KEY `idx_consents_parent` (`parent_id`),
  CONSTRAINT `fk_parent_access_consents_student_id` FOREIGN KEY (`student_id`) REFERENCES `student_profiles` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_parent_access_consents_parent_id` FOREIGN KEY (`parent_id`) REFERENCES `parent_profiles` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Konsentasi akses orang tua per cakupan data; dapat dicabut/ditolak';

-- ============================================================
-- 2b) KOLOM TIMESTAMP LARAVEL (created_at, updated_at) UNTUK 20 TABEL
-- ============================================================
ALTER TABLE `users`                   ADD COLUMN `created_at` TIMESTAMP NULL DEFAULT NULL, ADD COLUMN `updated_at` TIMESTAMP NULL DEFAULT NULL;
ALTER TABLE `lecturer_profiles`       ADD COLUMN `created_at` TIMESTAMP NULL DEFAULT NULL, ADD COLUMN `updated_at` TIMESTAMP NULL DEFAULT NULL;
ALTER TABLE `student_profiles`        ADD COLUMN `created_at` TIMESTAMP NULL DEFAULT NULL, ADD COLUMN `updated_at` TIMESTAMP NULL DEFAULT NULL;
ALTER TABLE `parent_profiles`         ADD COLUMN `created_at` TIMESTAMP NULL DEFAULT NULL, ADD COLUMN `updated_at` TIMESTAMP NULL DEFAULT NULL;
ALTER TABLE `student_parents`         ADD COLUMN `created_at` TIMESTAMP NULL DEFAULT NULL, ADD COLUMN `updated_at` TIMESTAMP NULL DEFAULT NULL;
ALTER TABLE `semesters`               ADD COLUMN `created_at` TIMESTAMP NULL DEFAULT NULL, ADD COLUMN `updated_at` TIMESTAMP NULL DEFAULT NULL;
ALTER TABLE `courses`                 ADD COLUMN `created_at` TIMESTAMP NULL DEFAULT NULL, ADD COLUMN `updated_at` TIMESTAMP NULL DEFAULT NULL;
ALTER TABLE `academic_records`        ADD COLUMN `created_at` TIMESTAMP NULL DEFAULT NULL, ADD COLUMN `updated_at` TIMESTAMP NULL DEFAULT NULL;
ALTER TABLE `course_grades`           ADD COLUMN `created_at` TIMESTAMP NULL DEFAULT NULL, ADD COLUMN `updated_at` TIMESTAMP NULL DEFAULT NULL;
ALTER TABLE `attendance_records`      ADD COLUMN `created_at` TIMESTAMP NULL DEFAULT NULL, ADD COLUMN `updated_at` TIMESTAMP NULL DEFAULT NULL;
ALTER TABLE `assignments`             ADD COLUMN `created_at` TIMESTAMP NULL DEFAULT NULL, ADD COLUMN `updated_at` TIMESTAMP NULL DEFAULT NULL;
ALTER TABLE `assignment_submissions`  ADD COLUMN `created_at` TIMESTAMP NULL DEFAULT NULL, ADD COLUMN `updated_at` TIMESTAMP NULL DEFAULT NULL;
ALTER TABLE `issue_categories`        ADD COLUMN `created_at` TIMESTAMP NULL DEFAULT NULL, ADD COLUMN `updated_at` TIMESTAMP NULL DEFAULT NULL;
ALTER TABLE `student_issues`          ADD COLUMN `created_at` TIMESTAMP NULL DEFAULT NULL, ADD COLUMN `updated_at` TIMESTAMP NULL DEFAULT NULL;
ALTER TABLE `warning_rules`           ADD COLUMN `created_at` TIMESTAMP NULL DEFAULT NULL, ADD COLUMN `updated_at` TIMESTAMP NULL DEFAULT NULL;
ALTER TABLE `early_warnings`          ADD COLUMN `created_at` TIMESTAMP NULL DEFAULT NULL, ADD COLUMN `updated_at` TIMESTAMP NULL DEFAULT NULL;
ALTER TABLE `mentoring_sessions`      ADD COLUMN `created_at` TIMESTAMP NULL DEFAULT NULL, ADD COLUMN `updated_at` TIMESTAMP NULL DEFAULT NULL;
ALTER TABLE `mentoring_follow_ups`    ADD COLUMN `created_at` TIMESTAMP NULL DEFAULT NULL, ADD COLUMN `updated_at` TIMESTAMP NULL DEFAULT NULL;
ALTER TABLE `notifications`           ADD COLUMN `created_at` TIMESTAMP NULL DEFAULT NULL, ADD COLUMN `updated_at` TIMESTAMP NULL DEFAULT NULL;
ALTER TABLE `parent_access_consents`  ADD COLUMN `created_at` TIMESTAMP NULL DEFAULT NULL, ADD COLUMN `updated_at` TIMESTAMP NULL DEFAULT NULL;
-- ============================================================
-- 3) DATA SIMULASI (FIKTIF) UNTUK PENGUJIAN TIAP PERAN
--    Peran: admin / dosen_wali / mahasiswa / orang_tua
--    Kata sandi semua akun demo: password
-- ============================================================

-- users
INSERT INTO `users` (`id`, `name`, `email`, `email_verified_at`, `password`, `role`, `remember_token`, `created_at`, `updated_at`) VALUES
(1, 'Admin SIAGA', 'admin@demo.siaga', '2026-08-01 09:00:00', '$2y$10$/B8oa3yuyd2CAWXV720BduP8G0Rh1e51nWq0ut41Z9Qz2RCimVxcm', 'admin', NULL, '2026-08-01 08:00:00', '2026-08-01 08:00:00'),
(2, 'Dr. Budi Santoso, M.Kom.', 'dosen.budi@demo.siaga', '2026-08-01 09:00:00', '$2y$10$/B8oa3yuyd2CAWXV720BduP8G0Rh1e51nWq0ut41Z9Qz2RCimVxcm', 'dosen_wali', NULL, '2026-08-01 08:00:00', '2026-08-01 08:00:00'),
(3, 'Dr. Rina Wijaya, M.Si.', 'dosen.rina@demo.siaga', '2026-08-01 09:00:00', '$2y$10$/B8oa3yuyd2CAWXV720BduP8G0Rh1e51nWq0ut41Z9Qz2RCimVxcm', 'dosen_wali', NULL, '2026-08-01 08:00:00', '2026-08-01 08:00:00'),
(4, 'Agus Pratama, M.T.', 'dosen.agus@demo.siaga', '2026-08-01 09:00:00', '$2y$10$/B8oa3yuyd2CAWXV720BduP8G0Rh1e51nWq0ut41Z9Qz2RCimVxcm', 'dosen_wali', NULL, '2026-08-01 08:00:00', '2026-08-01 08:00:00'),
(5, 'Andi Pratama', 'mahasiswa.andi@demo.siaga', NULL, '$2y$10$/B8oa3yuyd2CAWXV720BduP8G0Rh1e51nWq0ut41Z9Qz2RCimVxcm', 'mahasiswa', NULL, '2026-08-20 09:00:00', '2026-08-20 09:00:00'),
(6, 'Bunga Lestari', 'mahasiswa.bunga@demo.siaga', NULL, '$2y$10$/B8oa3yuyd2CAWXV720BduP8G0Rh1e51nWq0ut41Z9Qz2RCimVxcm', 'mahasiswa', NULL, '2026-08-20 09:00:00', '2026-08-20 09:00:00'),
(7, 'Citra Dewi', 'mahasiswa.citra@demo.siaga', NULL, '$2y$10$/B8oa3yuyd2CAWXV720BduP8G0Rh1e51nWq0ut41Z9Qz2RCimVxcm', 'mahasiswa', NULL, '2026-08-20 09:00:00', '2026-08-20 09:00:00'),
(8, 'Dimas Saputra', 'mahasiswa.dimas@demo.siaga', NULL, '$2y$10$/B8oa3yuyd2CAWXV720BduP8G0Rh1e51nWq0ut41Z9Qz2RCimVxcm', 'mahasiswa', NULL, '2026-08-20 09:00:00', '2026-08-20 09:00:00'),
(9, 'Eka Putri', 'mahasiswa.eka@demo.siaga', NULL, '$2y$10$/B8oa3yuyd2CAWXV720BduP8G0Rh1e51nWq0ut41Z9Qz2RCimVxcm', 'mahasiswa', NULL, '2026-08-20 09:00:00', '2026-08-20 09:00:00'),
(10, 'Fajar Ramadhan', 'mahasiswa.fajar@demo.siaga', NULL, '$2y$10$/B8oa3yuyd2CAWXV720BduP8G0Rh1e51nWq0ut41Z9Qz2RCimVxcm', 'mahasiswa', NULL, '2026-08-20 09:00:00', '2026-08-20 09:00:00'),
(11, 'Gita Anggraini', 'mahasiswa.gita@demo.siaga', NULL, '$2y$10$/B8oa3yuyd2CAWXV720BduP8G0Rh1e51nWq0ut41Z9Qz2RCimVxcm', 'mahasiswa', NULL, '2026-08-20 09:00:00', '2026-08-20 09:00:00'),
(12, 'Hendra Wijaya', 'mahasiswa.hendra@demo.siaga', NULL, '$2y$10$/B8oa3yuyd2CAWXV720BduP8G0Rh1e51nWq0ut41Z9Qz2RCimVxcm', 'mahasiswa', NULL, '2026-08-20 09:00:00', '2026-08-20 09:00:00'),
(13, 'Indah Permata', 'mahasiswa.indah@demo.siaga', NULL, '$2y$10$/B8oa3yuyd2CAWXV720BduP8G0Rh1e51nWq0ut41Z9Qz2RCimVxcm', 'mahasiswa', NULL, '2026-08-20 09:00:00', '2026-08-20 09:00:00'),
(14, 'Joko Susilo', 'mahasiswa.joko@demo.siaga', NULL, '$2y$10$/B8oa3yuyd2CAWXV720BduP8G0Rh1e51nWq0ut41Z9Qz2RCimVxcm', 'mahasiswa', NULL, '2026-08-20 09:00:00', '2026-08-20 09:00:00'),
(15, 'Kirana Maharani', 'mahasiswa.kirana@demo.siaga', NULL, '$2y$10$/B8oa3yuyd2CAWXV720BduP8G0Rh1e51nWq0ut41Z9Qz2RCimVxcm', 'mahasiswa', NULL, '2026-08-20 09:00:00', '2026-08-20 09:00:00'),
(16, 'Lutfi Hakim', 'mahasiswa.lutfi@demo.siaga', NULL, '$2y$10$/B8oa3yuyd2CAWXV720BduP8G0Rh1e51nWq0ut41Z9Qz2RCimVxcm', 'mahasiswa', NULL, '2026-08-20 09:00:00', '2026-08-20 09:00:00'),
(17, 'Slamet Riyadi', 'ortu.slamet@demo.siaga', NULL, '$2y$10$/B8oa3yuyd2CAWXV720BduP8G0Rh1e51nWq0ut41Z9Qz2RCimVxcm', 'orang_tua', NULL, '2026-09-25 10:00:00', '2026-09-25 10:00:00'),
(18, 'Ratna Kumala', 'ortu.ratna@demo.siaga', NULL, '$2y$10$/B8oa3yuyd2CAWXV720BduP8G0Rh1e51nWq0ut41Z9Qz2RCimVxcm', 'orang_tua', NULL, '2026-09-25 10:00:00', '2026-09-25 10:00:00'),
(19, 'Kartini Sari', 'ortu.kartini@demo.siaga', NULL, '$2y$10$/B8oa3yuyd2CAWXV720BduP8G0Rh1e51nWq0ut41Z9Qz2RCimVxcm', 'orang_tua', NULL, '2026-09-25 10:00:00', '2026-09-25 10:00:00'),
(20, 'Herman Saputra', 'ortu.herman@demo.siaga', NULL, '$2y$10$/B8oa3yuyd2CAWXV720BduP8G0Rh1e51nWq0ut41Z9Qz2RCimVxcm', 'orang_tua', NULL, '2026-09-25 10:00:00', '2026-09-25 10:00:00'),
(21, 'Sri Wahyuni', 'ortu.sri@demo.siaga', NULL, '$2y$10$/B8oa3yuyd2CAWXV720BduP8G0Rh1e51nWq0ut41Z9Qz2RCimVxcm', 'orang_tua', NULL, '2026-09-25 10:00:00', '2026-09-25 10:00:00'),
(22, 'Bambang Hartono', 'ortu.bambang@demo.siaga', NULL, '$2y$10$/B8oa3yuyd2CAWXV720BduP8G0Rh1e51nWq0ut41Z9Qz2RCimVxcm', 'orang_tua', NULL, '2026-09-25 10:00:00', '2026-09-25 10:00:00');

-- lecturer_profiles
INSERT INTO `lecturer_profiles` (`id`, `user_id`, `nip`, `jabatan_akademik`, `program_studi`, `telepon`, `alamat`, `created_at`, `updated_at`) VALUES
(1, 2, '196705121994031002', 'Lektor', 'Ilmu Komputer', '0812-1000-2001', 'Jl. Dipatiukur No. 12, Bandung', '2026-08-02 09:00:00', '2026-08-02 09:00:00'),
(2, 3, '197001152000032004', 'Lektor Kepala', 'Pendidikan Ilmu Komputer', '0813-1000-2002', 'Jl. Setiabudi No. 45, Bandung', '2026-08-02 09:00:00', '2026-08-02 09:00:00'),
(3, 4, '198511222015031003', 'Asisten Ahli', 'Ilmu Komputer', '0821-1000-2003', 'Jl. Cibeunying No. 8, Bandung', '2026-08-02 09:00:00', '2026-08-02 09:00:00');

-- student_profiles
INSERT INTO `student_profiles` (`id`, `user_id`, `nim`, `angkatan`, `program_studi`, `status`, `jenis_kelamin`, `tanggal_lahir`, `telepon`, `alamat`, `supervisor_lecturer_id`, `created_at`, `updated_at`) VALUES
(1, 5, '2515001', 2025, 'Ilmu Komputer', 'aktif', 'L', '2007-01-15', '0813-5001-0001', 'Jl. Merdeka No. 10, Bandung', 1, '2026-08-21 10:00:00', '2026-08-21 10:00:00'),
(2, 6, '2515002', 2025, 'Ilmu Komputer', 'aktif', 'P', '2007-03-02', '0813-5002-0002', 'Jl. Aceh No. 55, Bandung', 1, '2026-08-21 10:00:00', '2026-08-21 10:00:00'),
(3, 7, '2515003', 2025, 'Ilmu Komputer', 'aktif', 'P', '2007-05-21', '0813-5003-0003', 'Jl. Cihampelas No. 88, Bandung', 2, '2026-08-21 10:00:00', '2026-08-21 10:00:00'),
(4, 8, '2515004', 2025, 'Ilmu Komputer', 'aktif', 'L', '2007-07-09', '0813-5004-0004', 'Jl. Sukajadi No. 21, Bandung', 3, '2026-08-21 10:00:00', '2026-08-21 10:00:00'),
(5, 9, '2515005', 2025, 'Ilmu Komputer', 'aktif', 'P', '2006-11-30', '0813-5005-0005', 'Jl. Pasteur No. 7, Bandung', 2, '2026-08-21 10:00:00', '2026-08-21 10:00:00'),
(6, 10, '2515006', 2025, 'Ilmu Komputer', 'aktif', 'L', '2007-02-18', '0813-5006-0006', 'Jl. Dago No. 100, Bandung', 3, '2026-08-21 10:00:00', '2026-08-21 10:00:00'),
(7, 11, '2515007', 2025, 'Ilmu Komputer', 'aktif', 'P', '2007-04-04', '0813-5007-0007', 'Jl. Sumur Bandung No. 3, Bandung', 2, '2026-08-21 10:00:00', '2026-08-21 10:00:00'),
(8, 12, '2515008', 2025, 'Ilmu Komputer', 'aktif', 'L', '2006-12-25', '0813-5008-0008', 'Jl. Antapani No. 40, Bandung', 3, '2026-08-21 10:00:00', '2026-08-21 10:00:00'),
(9, 13, '2515009', 2025, 'Ilmu Komputer', 'aktif', 'P', '2007-06-12', '0813-5009-0009', 'Jl. Kopo No. 66, Bandung', 3, '2026-08-21 10:00:00', '2026-08-21 10:00:00'),
(10, 14, '2515010', 2025, 'Ilmu Komputer', 'aktif', 'L', '2007-08-27', '0813-5010-0010', 'Jl. Soekarno Hatta No. 5, Bandung', 2, '2026-08-21 10:00:00', '2026-08-21 10:00:00'),
(11, 15, '2515011', 2025, 'Pendidikan Ilmu Komputer', 'aktif', 'P', '2007-09-14', '0813-5011-0011', 'Jl. Buah Batu No. 12, Bandung', 1, '2026-08-21 10:00:00', '2026-08-21 10:00:00'),
(12, 16, '2515012', 2025, 'Pendidikan Ilmu Komputer', 'aktif', 'L', '2007-10-06', '0813-5012-0012', 'Jl. Gatot Subroto No. 9, Bandung', 1, '2026-08-21 10:00:00', '2026-08-21 10:00:00');

-- parent_profiles
INSERT INTO `parent_profiles` (`id`, `user_id`, `pekerjaan`, `telepon`, `alamat`, `created_at`, `updated_at`) VALUES
(1, 17, 'Pegawai Swasta', '0812-6000-0017', 'Jl. Buah Batu No. 21, Bandung', '2026-09-26 10:00:00', '2026-09-26 10:00:00'),
(2, 18, 'Ibu Rumah Tangga', '0812-6000-0018', 'Jl. Buah Batu No. 21, Bandung', '2026-09-26 10:00:00', '2026-09-26 10:00:00'),
(3, 19, 'Guru', '0812-6000-0019', 'Jl. Laswi No. 30, Bandung', '2026-09-26 10:00:00', '2026-09-26 10:00:00'),
(4, 20, 'Wiraswasta', '0812-6000-0020', 'Jl. Kopo No. 61, Bandung', '2026-09-26 10:00:00', '2026-09-26 10:00:00'),
(5, 21, 'Perawat', '0812-6000-0021', 'Jl. Cihampelas No. 80, Bandung', '2026-09-26 10:00:00', '2026-09-26 10:00:00'),
(6, 22, 'Pensiunan', '0812-6000-0022', 'Jl. Soekarno Hatta No. 3, Bandung', '2026-09-26 10:00:00', '2026-09-26 10:00:00');

-- student_parents
INSERT INTO `student_parents` (`id`, `student_id`, `parent_id`, `hubungan`, `created_at`, `updated_at`) VALUES
(1, 1, 1, 'ayah', '2026-09-26 11:00:00', '2026-09-26 11:00:00'),
(2, 1, 2, 'ibu', '2026-09-26 11:00:00', '2026-09-26 11:00:00'),
(3, 2, 3, 'ibu', '2026-09-26 11:00:00', '2026-09-26 11:00:00'),
(4, 3, 5, 'ibu', '2026-09-26 11:00:00', '2026-09-26 11:00:00'),
(5, 4, 4, 'ayah', '2026-09-26 11:00:00', '2026-09-26 11:00:00'),
(6, 10, 6, 'wali', '2026-09-26 11:00:00', '2026-09-26 11:00:00');

-- semesters
INSERT INTO `semesters` (`id`, `tahun_ajaran`, `ganjil_genap`, `tanggal_mulai`, `tanggal_selesai`, `is_aktif`, `created_at`, `updated_at`) VALUES
(1, '2025/2026', 'Ganjil', '2025-09-01', '2025-12-19', 0, '2026-08-15 09:00:00', '2026-08-15 09:00:00'),
(2, '2025/2026', 'Genap', '2026-02-16', '2026-06-12', 0, '2026-08-15 09:00:00', '2026-08-15 09:00:00'),
(3, '2026/2027', 'Ganjil', '2026-09-07', '2026-12-18', 1, '2026-08-15 09:00:00', '2026-08-15 09:00:00');

-- courses
INSERT INTO `courses` (`id`, `kode`, `nama`, `sks`, `semester_tingkat`, `program_studi`, `jenis`, `deskripsi`, `created_at`, `updated_at`) VALUES
(1, 'ILKOM202101', 'Dasar Pemrograman', 4, 1, 'Ilmu Komputer', 'wajib', 'Logika pemrograman, algoritma dasar, dan praktik pengodean terstruktur.', '2026-08-16 09:00:00', '2026-08-16 09:00:00'),
(2, 'ILKOM202102', 'Matematika Diskrit', 3, 1, 'Ilmu Komputer', 'wajib', 'Himpunan, relasi, fungsi, kombinatorik, dan graf.', '2026-08-16 09:00:00', '2026-08-16 09:00:00'),
(3, 'ILKOM202103', 'Struktur Data dan Algoritma', 3, 1, 'Ilmu Komputer', 'wajib', 'Array, list, stack, queue, tree, dan traversal.', '2026-08-16 09:00:00', '2026-08-16 09:00:00'),
(4, 'ILKOM202201', 'Basis Data', 4, 2, 'Ilmu Komputer', 'wajib', 'Model data ER, normalisasi, SQL, dan transaksi.', '2026-08-16 09:00:00', '2026-08-16 09:00:00'),
(5, 'ILKOM202202', 'Pemrograman Berorientasi Objek', 3, 2, 'Ilmu Komputer', 'wajib', 'Kelas, enkapsulasi, pewarisan, polimorfisme.', '2026-08-16 09:00:00', '2026-08-16 09:00:00'),
(6, 'ILKOM202203', 'Arsitektur dan Organisasi Komputer', 2, 2, 'Ilmu Komputer', 'wajib', 'Representasi data, prosesor, memori, dan I/O.', '2026-08-16 09:00:00', '2026-08-16 09:00:00'),
(7, 'ILKOM202301', 'Rekayasa Perangkat Lunak', 3, 3, 'Ilmu Komputer', 'wajib', 'Proses perangkat lunak, kebutuhan, desain, dan pengujian.', '2026-08-16 09:00:00', '2026-08-16 09:00:00'),
(8, 'ILKOM202302', 'Jaringan Komputer', 3, 3, 'Ilmu Komputer', 'wajib', 'Model OSI/TCP-IP, routing, dan subnetting.', '2026-08-16 09:00:00', '2026-08-16 09:00:00'),
(9, 'ILKOM202303', 'Sistem Operasi', 3, 3, 'Ilmu Komputer', 'wajib', 'Proses, penjadwalan, memori, dan sistem berkas.', '2026-08-16 09:00:00', '2026-08-16 09:00:00'),
(10, 'ILKOM202304', 'Kecerdasan Buatan', 3, 3, 'Ilmu Komputer', 'pilihan', 'Pencarian, representasi pengetahuan, dan machine learning dasar.', '2026-08-16 09:00:00', '2026-08-16 09:00:00'),
(11, 'ILKOM202401', 'Pemrograman Web Lanjutan', 3, 4, 'Pendidikan Ilmu Komputer', 'wajib', 'Framework sisi server, REST API, dan deployment.', '2026-08-16 09:00:00', '2026-08-16 09:00:00'),
(12, 'ILKOM202402', 'Analitik Data', 3, 4, 'Pendidikan Ilmu Komputer', 'pilihan', 'Pengolahan data, visualisasi, dan penceritaan data.', '2026-08-16 09:00:00', '2026-08-16 09:00:00');

-- academic_records
INSERT INTO `academic_records` (`id`, `student_id`, `semester_id`, `ips`, `sks_diambil`, `sks_lulus`, `status`, `created_at`, `updated_at`) VALUES
(1, 1, 1, '3.55', 10, 10, 'selesai', '2026-06-15 10:00:00', '2026-06-15 10:00:00'),
(2, 1, 2, '2.83', 9, 9, 'selesai', '2026-06-20 10:00:00', '2026-06-20 10:00:00'),
(3, 1, 3, NULL, 12, NULL, 'berjalan', '2026-06-20 10:00:00', '2026-06-20 10:00:00'),
(4, 2, 1, '3.55', 10, 10, 'selesai', '2026-06-15 10:00:00', '2026-06-15 10:00:00'),
(5, 2, 2, '3.61', 9, 9, 'selesai', '2026-06-20 10:00:00', '2026-06-20 10:00:00'),
(6, 2, 3, NULL, 12, NULL, 'berjalan', '2026-06-20 10:00:00', '2026-06-20 10:00:00'),
(7, 3, 1, '2.55', 10, 10, 'selesai', '2026-06-15 10:00:00', '2026-06-15 10:00:00'),
(8, 3, 2, '1.33', 9, 3, 'selesai', '2026-06-20 10:00:00', '2026-06-20 10:00:00'),
(9, 3, 3, NULL, 12, NULL, 'berjalan', '2026-06-20 10:00:00', '2026-06-20 10:00:00'),
(10, 4, 1, '3.50', 10, 10, 'selesai', '2026-06-15 10:00:00', '2026-06-15 10:00:00'),
(11, 4, 2, '3.17', 9, 9, 'selesai', '2026-06-20 10:00:00', '2026-06-20 10:00:00'),
(12, 4, 3, NULL, 12, NULL, 'berjalan', '2026-06-20 10:00:00', '2026-06-20 10:00:00'),
(13, 5, 1, '3.50', 10, 10, 'selesai', '2026-06-15 10:00:00', '2026-06-15 10:00:00'),
(14, 5, 2, '3.56', 9, 9, 'selesai', '2026-06-20 10:00:00', '2026-06-20 10:00:00'),
(15, 5, 3, NULL, 12, NULL, 'berjalan', '2026-06-20 10:00:00', '2026-06-20 10:00:00'),
(16, 6, 1, '3.70', 10, 10, 'selesai', '2026-06-15 10:00:00', '2026-06-15 10:00:00'),
(17, 6, 2, '3.56', 9, 9, 'selesai', '2026-06-20 10:00:00', '2026-06-20 10:00:00'),
(18, 6, 3, NULL, 12, NULL, 'berjalan', '2026-06-20 10:00:00', '2026-06-20 10:00:00'),
(19, 7, 1, '3.15', 10, 10, 'selesai', '2026-06-15 10:00:00', '2026-06-15 10:00:00'),
(20, 7, 2, '3.22', 9, 9, 'selesai', '2026-06-20 10:00:00', '2026-06-20 10:00:00'),
(21, 7, 3, NULL, 12, NULL, 'berjalan', '2026-06-20 10:00:00', '2026-06-20 10:00:00'),
(22, 8, 1, '2.85', 10, 10, 'selesai', '2026-06-15 10:00:00', '2026-06-15 10:00:00'),
(23, 8, 2, '2.89', 9, 9, 'selesai', '2026-06-20 10:00:00', '2026-06-20 10:00:00'),
(24, 8, 3, NULL, 12, NULL, 'berjalan', '2026-06-20 10:00:00', '2026-06-20 10:00:00'),
(25, 9, 1, '3.35', 10, 10, 'selesai', '2026-06-15 10:00:00', '2026-06-15 10:00:00'),
(26, 9, 2, '3.44', 9, 9, 'selesai', '2026-06-20 10:00:00', '2026-06-20 10:00:00'),
(27, 9, 3, NULL, 12, NULL, 'berjalan', '2026-06-20 10:00:00', '2026-06-20 10:00:00'),
(28, 10, 1, '2.45', 10, 10, 'selesai', '2026-06-15 10:00:00', '2026-06-15 10:00:00'),
(29, 10, 2, '2.56', 9, 9, 'selesai', '2026-06-20 10:00:00', '2026-06-20 10:00:00'),
(30, 10, 3, NULL, 12, NULL, 'berjalan', '2026-06-20 10:00:00', '2026-06-20 10:00:00'),
(31, 11, 1, '3.85', 10, 10, 'selesai', '2026-06-15 10:00:00', '2026-06-15 10:00:00'),
(32, 11, 2, '3.83', 9, 9, 'selesai', '2026-06-20 10:00:00', '2026-06-20 10:00:00'),
(33, 11, 3, NULL, 12, NULL, 'berjalan', '2026-06-20 10:00:00', '2026-06-20 10:00:00'),
(34, 12, 1, '3.15', 10, 10, 'selesai', '2026-06-15 10:00:00', '2026-06-15 10:00:00'),
(35, 12, 2, '2.78', 9, 9, 'selesai', '2026-06-20 10:00:00', '2026-06-20 10:00:00'),
(36, 12, 3, NULL, 12, NULL, 'berjalan', '2026-06-20 10:00:00', '2026-06-20 10:00:00');

-- course_grades
INSERT INTO `course_grades` (`id`, `academic_record_id`, `course_id`, `nilai_huruf`, `bobot_nilai`, `status`, `created_at`, `updated_at`) VALUES
(1, 1, 1, 'A', '4.00', 'lulus', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(2, 1, 2, 'AB', '3.50', 'lulus', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(3, 1, 3, 'B', '3.00', 'lulus', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(4, 2, 4, 'B', '3.00', 'lulus', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(5, 2, 5, 'BC', '2.50', 'lulus', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(6, 2, 6, 'B', '3.00', 'lulus', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(7, 3, 7, NULL, NULL, 'berjalan', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(8, 3, 8, NULL, NULL, 'berjalan', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(9, 3, 9, NULL, NULL, 'berjalan', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(10, 3, 10, NULL, NULL, 'berjalan', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(11, 4, 1, 'A', '4.00', 'lulus', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(12, 4, 2, 'B', '3.00', 'lulus', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(13, 4, 3, 'AB', '3.50', 'lulus', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(14, 5, 4, 'A', '4.00', 'lulus', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(15, 5, 5, 'AB', '3.50', 'lulus', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(16, 5, 6, 'B', '3.00', 'lulus', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(17, 6, 7, NULL, NULL, 'berjalan', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(18, 6, 8, NULL, NULL, 'berjalan', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(19, 6, 9, NULL, NULL, 'berjalan', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(20, 6, 10, NULL, NULL, 'berjalan', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(21, 7, 1, 'B', '3.00', 'lulus', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(22, 7, 2, 'BC', '2.50', 'lulus', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(23, 7, 3, 'C', '2.00', 'lulus', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(24, 8, 4, 'D', '1.00', 'tidak_lulus', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(25, 8, 5, 'C', '2.00', 'lulus', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(26, 8, 6, 'D', '1.00', 'tidak_lulus', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(27, 9, 7, NULL, NULL, 'berjalan', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(28, 9, 8, NULL, NULL, 'berjalan', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(29, 9, 9, NULL, NULL, 'berjalan', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(30, 9, 10, NULL, NULL, 'berjalan', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(31, 10, 1, 'AB', '3.50', 'lulus', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(32, 10, 2, 'B', '3.00', 'lulus', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(33, 10, 3, 'A', '4.00', 'lulus', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(34, 11, 4, 'B', '3.00', 'lulus', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(35, 11, 5, 'AB', '3.50', 'lulus', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(36, 11, 6, 'B', '3.00', 'lulus', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(37, 12, 7, NULL, NULL, 'berjalan', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(38, 12, 8, NULL, NULL, 'berjalan', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(39, 12, 9, NULL, NULL, 'berjalan', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(40, 12, 10, NULL, NULL, 'berjalan', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(41, 13, 1, 'AB', '3.50', 'lulus', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(42, 13, 2, 'A', '4.00', 'lulus', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(43, 13, 3, 'B', '3.00', 'lulus', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(44, 14, 4, 'A', '4.00', 'lulus', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(45, 14, 5, 'B', '3.00', 'lulus', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(46, 14, 6, 'AB', '3.50', 'lulus', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(47, 15, 7, NULL, NULL, 'berjalan', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(48, 15, 8, NULL, NULL, 'berjalan', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(49, 15, 9, NULL, NULL, 'berjalan', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(50, 15, 10, NULL, NULL, 'berjalan', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(51, 16, 1, 'A', '4.00', 'lulus', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(52, 16, 2, 'AB', '3.50', 'lulus', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(53, 16, 3, 'AB', '3.50', 'lulus', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(54, 17, 4, 'AB', '3.50', 'lulus', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(55, 17, 5, 'A', '4.00', 'lulus', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(56, 17, 6, 'B', '3.00', 'lulus', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(57, 18, 7, NULL, NULL, 'berjalan', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(58, 18, 8, NULL, NULL, 'berjalan', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(59, 18, 9, NULL, NULL, 'berjalan', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(60, 18, 10, NULL, NULL, 'berjalan', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(61, 19, 1, 'B', '3.00', 'lulus', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(62, 19, 2, 'B', '3.00', 'lulus', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(63, 19, 3, 'AB', '3.50', 'lulus', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(64, 20, 4, 'AB', '3.50', 'lulus', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(65, 20, 5, 'B', '3.00', 'lulus', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(66, 20, 6, 'B', '3.00', 'lulus', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(67, 21, 7, NULL, NULL, 'berjalan', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(68, 21, 8, NULL, NULL, 'berjalan', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(69, 21, 9, NULL, NULL, 'berjalan', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(70, 21, 10, NULL, NULL, 'berjalan', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(71, 22, 1, 'B', '3.00', 'lulus', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(72, 22, 2, 'BC', '2.50', 'lulus', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(73, 22, 3, 'B', '3.00', 'lulus', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(74, 23, 4, 'B', '3.00', 'lulus', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(75, 23, 5, 'B', '3.00', 'lulus', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(76, 23, 6, 'BC', '2.50', 'lulus', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(77, 24, 7, NULL, NULL, 'berjalan', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(78, 24, 8, NULL, NULL, 'berjalan', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(79, 24, 9, NULL, NULL, 'berjalan', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(80, 24, 10, NULL, NULL, 'berjalan', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(81, 25, 1, 'AB', '3.50', 'lulus', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(82, 25, 2, 'B', '3.00', 'lulus', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(83, 25, 3, 'AB', '3.50', 'lulus', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(84, 26, 4, 'A', '4.00', 'lulus', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(85, 26, 5, 'B', '3.00', 'lulus', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(86, 26, 6, 'B', '3.00', 'lulus', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(87, 27, 7, NULL, NULL, 'berjalan', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(88, 27, 8, NULL, NULL, 'berjalan', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(89, 27, 9, NULL, NULL, 'berjalan', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(90, 27, 10, NULL, NULL, 'berjalan', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(91, 28, 1, 'C', '2.00', 'lulus', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(92, 28, 2, 'B', '3.00', 'lulus', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(93, 28, 3, 'BC', '2.50', 'lulus', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(94, 29, 4, 'BC', '2.50', 'lulus', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(95, 29, 5, 'B', '3.00', 'lulus', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(96, 29, 6, 'C', '2.00', 'lulus', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(97, 30, 7, NULL, NULL, 'berjalan', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(98, 30, 8, NULL, NULL, 'berjalan', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(99, 30, 9, NULL, NULL, 'berjalan', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(100, 30, 10, NULL, NULL, 'berjalan', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(101, 31, 1, 'A', '4.00', 'lulus', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(102, 31, 2, 'A', '4.00', 'lulus', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(103, 31, 3, 'AB', '3.50', 'lulus', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(104, 32, 4, 'A', '4.00', 'lulus', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(105, 32, 5, 'AB', '3.50', 'lulus', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(106, 32, 6, 'A', '4.00', 'lulus', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(107, 33, 7, NULL, NULL, 'berjalan', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(108, 33, 8, NULL, NULL, 'berjalan', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(109, 33, 9, NULL, NULL, 'berjalan', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(110, 33, 10, NULL, NULL, 'berjalan', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(111, 34, 1, 'B', '3.00', 'lulus', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(112, 34, 2, 'AB', '3.50', 'lulus', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(113, 34, 3, 'B', '3.00', 'lulus', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(114, 35, 4, 'BC', '2.50', 'lulus', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(115, 35, 5, 'B', '3.00', 'lulus', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(116, 35, 6, 'B', '3.00', 'lulus', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(117, 36, 7, NULL, NULL, 'berjalan', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(118, 36, 8, NULL, NULL, 'berjalan', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(119, 36, 9, NULL, NULL, 'berjalan', '2026-06-15 11:00:00', '2026-06-15 11:00:00'),
(120, 36, 10, NULL, NULL, 'berjalan', '2026-06-15 11:00:00', '2026-06-15 11:00:00');

-- attendance_records
INSERT INTO `attendance_records` (`id`, `student_id`, `course_id`, `semester_id`, `tanggal`, `status_kehadiran`, `keterangan`, `created_at`, `updated_at`) VALUES
(1, 1, 7, 3, '2026-09-14', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(2, 1, 7, 3, '2026-09-21', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(3, 1, 7, 3, '2026-09-28', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(4, 1, 7, 3, '2026-10-05', 'izin', 'Izin keperluan keluarga', '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(5, 1, 7, 3, '2026-10-12', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(6, 1, 7, 3, '2026-10-19', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(7, 1, 7, 3, '2026-10-26', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(8, 1, 7, 3, '2026-11-02', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(9, 1, 8, 3, '2026-09-15', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(10, 1, 8, 3, '2026-09-22', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(11, 1, 8, 3, '2026-09-29', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(12, 1, 8, 3, '2026-10-06', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(13, 1, 8, 3, '2026-10-13', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(14, 1, 8, 3, '2026-10-20', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(15, 1, 8, 3, '2026-10-27', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(16, 1, 8, 3, '2026-11-03', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(17, 1, 9, 3, '2026-09-16', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(18, 1, 9, 3, '2026-09-23', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(19, 1, 9, 3, '2026-09-30', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(20, 1, 9, 3, '2026-10-07', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(21, 1, 9, 3, '2026-10-14', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(22, 1, 9, 3, '2026-10-21', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(23, 1, 9, 3, '2026-10-28', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(24, 1, 9, 3, '2026-11-04', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(25, 1, 10, 3, '2026-09-17', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(26, 1, 10, 3, '2026-09-24', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(27, 1, 10, 3, '2026-10-01', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(28, 1, 10, 3, '2026-10-08', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(29, 1, 10, 3, '2026-10-15', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(30, 1, 10, 3, '2026-10-22', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(31, 1, 10, 3, '2026-10-29', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(32, 1, 10, 3, '2026-11-05', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(33, 2, 7, 3, '2026-09-14', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(34, 2, 7, 3, '2026-09-21', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(35, 2, 7, 3, '2026-09-28', 'alfa', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(36, 2, 7, 3, '2026-10-05', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(37, 2, 7, 3, '2026-10-12', 'alfa', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(38, 2, 7, 3, '2026-10-19', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(39, 2, 7, 3, '2026-10-26', 'alfa', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(40, 2, 7, 3, '2026-11-02', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(41, 2, 8, 3, '2026-09-15', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(42, 2, 8, 3, '2026-09-22', 'alfa', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(43, 2, 8, 3, '2026-09-29', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(44, 2, 8, 3, '2026-10-06', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(45, 2, 8, 3, '2026-10-13', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(46, 2, 8, 3, '2026-10-20', 'alfa', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(47, 2, 8, 3, '2026-10-27', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(48, 2, 8, 3, '2026-11-03', 'alfa', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(49, 2, 9, 3, '2026-09-16', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(50, 2, 9, 3, '2026-09-23', 'alfa', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(51, 2, 9, 3, '2026-09-30', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(52, 2, 9, 3, '2026-10-07', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(53, 2, 9, 3, '2026-10-14', 'alfa', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(54, 2, 9, 3, '2026-10-21', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(55, 2, 9, 3, '2026-10-28', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(56, 2, 9, 3, '2026-11-04', 'alfa', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(57, 2, 10, 3, '2026-09-17', 'alfa', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(58, 2, 10, 3, '2026-09-24', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(59, 2, 10, 3, '2026-10-01', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(60, 2, 10, 3, '2026-10-08', 'alfa', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(61, 2, 10, 3, '2026-10-15', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(62, 2, 10, 3, '2026-10-22', 'alfa', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(63, 2, 10, 3, '2026-10-29', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(64, 2, 10, 3, '2026-11-05', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(65, 3, 7, 3, '2026-09-14', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(66, 3, 7, 3, '2026-09-21', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(67, 3, 7, 3, '2026-09-28', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(68, 3, 7, 3, '2026-10-05', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(69, 3, 7, 3, '2026-10-12', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(70, 3, 7, 3, '2026-10-19', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(71, 3, 7, 3, '2026-10-26', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(72, 3, 7, 3, '2026-11-02', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(73, 3, 8, 3, '2026-09-15', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(74, 3, 8, 3, '2026-09-22', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(75, 3, 8, 3, '2026-09-29', 'sakit', 'Sakit demam, ada surat dokter', '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(76, 3, 8, 3, '2026-10-06', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(77, 3, 8, 3, '2026-10-13', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(78, 3, 8, 3, '2026-10-20', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(79, 3, 8, 3, '2026-10-27', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(80, 3, 8, 3, '2026-11-03', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(81, 3, 9, 3, '2026-09-16', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(82, 3, 9, 3, '2026-09-23', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(83, 3, 9, 3, '2026-09-30', 'izin', 'Izin keperluan keluarga', '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(84, 3, 9, 3, '2026-10-07', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(85, 3, 9, 3, '2026-10-14', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(86, 3, 9, 3, '2026-10-21', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(87, 3, 9, 3, '2026-10-28', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(88, 3, 9, 3, '2026-11-04', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(89, 3, 10, 3, '2026-09-17', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(90, 3, 10, 3, '2026-09-24', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(91, 3, 10, 3, '2026-10-01', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(92, 3, 10, 3, '2026-10-08', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(93, 3, 10, 3, '2026-10-15', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(94, 3, 10, 3, '2026-10-22', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(95, 3, 10, 3, '2026-10-29', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(96, 3, 10, 3, '2026-11-05', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(97, 4, 7, 3, '2026-09-14', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(98, 4, 7, 3, '2026-09-21', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(99, 4, 7, 3, '2026-09-28', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(100, 4, 7, 3, '2026-10-05', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(101, 4, 7, 3, '2026-10-12', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(102, 4, 7, 3, '2026-10-19', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(103, 4, 7, 3, '2026-10-26', 'izin', 'Izin keperluan keluarga', '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(104, 4, 7, 3, '2026-11-02', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(105, 4, 8, 3, '2026-09-15', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(106, 4, 8, 3, '2026-09-22', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(107, 4, 8, 3, '2026-09-29', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(108, 4, 8, 3, '2026-10-06', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(109, 4, 8, 3, '2026-10-13', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(110, 4, 8, 3, '2026-10-20', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(111, 4, 8, 3, '2026-10-27', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(112, 4, 8, 3, '2026-11-03', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(113, 4, 9, 3, '2026-09-16', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(114, 4, 9, 3, '2026-09-23', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(115, 4, 9, 3, '2026-09-30', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(116, 4, 9, 3, '2026-10-07', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(117, 4, 9, 3, '2026-10-14', 'alfa', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(118, 4, 9, 3, '2026-10-21', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(119, 4, 9, 3, '2026-10-28', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(120, 4, 9, 3, '2026-11-04', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(121, 4, 10, 3, '2026-09-17', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(122, 4, 10, 3, '2026-09-24', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(123, 4, 10, 3, '2026-10-01', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(124, 4, 10, 3, '2026-10-08', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(125, 4, 10, 3, '2026-10-15', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(126, 4, 10, 3, '2026-10-22', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(127, 4, 10, 3, '2026-10-29', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(128, 4, 10, 3, '2026-11-05', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(129, 5, 7, 3, '2026-09-14', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(130, 5, 7, 3, '2026-09-21', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(131, 5, 7, 3, '2026-09-28', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(132, 5, 7, 3, '2026-10-05', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(133, 5, 7, 3, '2026-10-12', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(134, 5, 7, 3, '2026-10-19', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(135, 5, 7, 3, '2026-10-26', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(136, 5, 7, 3, '2026-11-02', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(137, 5, 8, 3, '2026-09-15', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(138, 5, 8, 3, '2026-09-22', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(139, 5, 8, 3, '2026-09-29', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(140, 5, 8, 3, '2026-10-06', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(141, 5, 8, 3, '2026-10-13', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(142, 5, 8, 3, '2026-10-20', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(143, 5, 8, 3, '2026-10-27', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(144, 5, 8, 3, '2026-11-03', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(145, 5, 9, 3, '2026-09-16', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(146, 5, 9, 3, '2026-09-23', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(147, 5, 9, 3, '2026-09-30', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(148, 5, 9, 3, '2026-10-07', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(149, 5, 9, 3, '2026-10-14', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(150, 5, 9, 3, '2026-10-21', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(151, 5, 9, 3, '2026-10-28', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(152, 5, 9, 3, '2026-11-04', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(153, 5, 10, 3, '2026-09-17', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(154, 5, 10, 3, '2026-09-24', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(155, 5, 10, 3, '2026-10-01', 'izin', 'Izin keperluan keluarga', '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(156, 5, 10, 3, '2026-10-08', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(157, 5, 10, 3, '2026-10-15', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(158, 5, 10, 3, '2026-10-22', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(159, 5, 10, 3, '2026-10-29', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(160, 5, 10, 3, '2026-11-05', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(161, 6, 7, 3, '2026-09-14', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(162, 6, 7, 3, '2026-09-21', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(163, 6, 7, 3, '2026-09-28', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(164, 6, 7, 3, '2026-10-05', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(165, 6, 7, 3, '2026-10-12', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(166, 6, 7, 3, '2026-10-19', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(167, 6, 7, 3, '2026-10-26', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(168, 6, 7, 3, '2026-11-02', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(169, 6, 8, 3, '2026-09-15', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(170, 6, 8, 3, '2026-09-22', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(171, 6, 8, 3, '2026-09-29', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(172, 6, 8, 3, '2026-10-06', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(173, 6, 8, 3, '2026-10-13', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(174, 6, 8, 3, '2026-10-20', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(175, 6, 8, 3, '2026-10-27', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(176, 6, 8, 3, '2026-11-03', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(177, 6, 9, 3, '2026-09-16', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(178, 6, 9, 3, '2026-09-23', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(179, 6, 9, 3, '2026-09-30', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(180, 6, 9, 3, '2026-10-07', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(181, 6, 9, 3, '2026-10-14', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(182, 6, 9, 3, '2026-10-21', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(183, 6, 9, 3, '2026-10-28', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(184, 6, 9, 3, '2026-11-04', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(185, 6, 10, 3, '2026-09-17', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(186, 6, 10, 3, '2026-09-24', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(187, 6, 10, 3, '2026-10-01', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(188, 6, 10, 3, '2026-10-08', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(189, 6, 10, 3, '2026-10-15', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(190, 6, 10, 3, '2026-10-22', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(191, 6, 10, 3, '2026-10-29', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(192, 6, 10, 3, '2026-11-05', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(193, 7, 7, 3, '2026-09-14', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(194, 7, 7, 3, '2026-09-21', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(195, 7, 7, 3, '2026-09-28', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(196, 7, 7, 3, '2026-10-05', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(197, 7, 7, 3, '2026-10-12', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(198, 7, 7, 3, '2026-10-19', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(199, 7, 7, 3, '2026-10-26', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(200, 7, 7, 3, '2026-11-02', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(201, 7, 8, 3, '2026-09-15', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(202, 7, 8, 3, '2026-09-22', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(203, 7, 8, 3, '2026-09-29', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(204, 7, 8, 3, '2026-10-06', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(205, 7, 8, 3, '2026-10-13', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(206, 7, 8, 3, '2026-10-20', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(207, 7, 8, 3, '2026-10-27', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(208, 7, 8, 3, '2026-11-03', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(209, 7, 9, 3, '2026-09-16', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(210, 7, 9, 3, '2026-09-23', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(211, 7, 9, 3, '2026-09-30', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(212, 7, 9, 3, '2026-10-07', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(213, 7, 9, 3, '2026-10-14', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(214, 7, 9, 3, '2026-10-21', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(215, 7, 9, 3, '2026-10-28', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(216, 7, 9, 3, '2026-11-04', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(217, 7, 10, 3, '2026-09-17', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(218, 7, 10, 3, '2026-09-24', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(219, 7, 10, 3, '2026-10-01', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(220, 7, 10, 3, '2026-10-08', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(221, 7, 10, 3, '2026-10-15', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(222, 7, 10, 3, '2026-10-22', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(223, 7, 10, 3, '2026-10-29', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(224, 7, 10, 3, '2026-11-05', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(225, 8, 7, 3, '2026-09-14', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(226, 8, 7, 3, '2026-09-21', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(227, 8, 7, 3, '2026-09-28', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(228, 8, 7, 3, '2026-10-05', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(229, 8, 7, 3, '2026-10-12', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(230, 8, 7, 3, '2026-10-19', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(231, 8, 7, 3, '2026-10-26', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(232, 8, 7, 3, '2026-11-02', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(233, 8, 8, 3, '2026-09-15', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(234, 8, 8, 3, '2026-09-22', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(235, 8, 8, 3, '2026-09-29', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(236, 8, 8, 3, '2026-10-06', 'alfa', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(237, 8, 8, 3, '2026-10-13', 'alfa', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(238, 8, 8, 3, '2026-10-20', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(239, 8, 8, 3, '2026-10-27', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(240, 8, 8, 3, '2026-11-03', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(241, 8, 9, 3, '2026-09-16', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(242, 8, 9, 3, '2026-09-23', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(243, 8, 9, 3, '2026-09-30', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(244, 8, 9, 3, '2026-10-07', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(245, 8, 9, 3, '2026-10-14', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(246, 8, 9, 3, '2026-10-21', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(247, 8, 9, 3, '2026-10-28', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(248, 8, 9, 3, '2026-11-04', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(249, 8, 10, 3, '2026-09-17', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(250, 8, 10, 3, '2026-09-24', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(251, 8, 10, 3, '2026-10-01', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(252, 8, 10, 3, '2026-10-08', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(253, 8, 10, 3, '2026-10-15', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(254, 8, 10, 3, '2026-10-22', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(255, 8, 10, 3, '2026-10-29', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(256, 8, 10, 3, '2026-11-05', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(257, 9, 7, 3, '2026-09-14', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(258, 9, 7, 3, '2026-09-21', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(259, 9, 7, 3, '2026-09-28', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(260, 9, 7, 3, '2026-10-05', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(261, 9, 7, 3, '2026-10-12', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(262, 9, 7, 3, '2026-10-19', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(263, 9, 7, 3, '2026-10-26', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(264, 9, 7, 3, '2026-11-02', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(265, 9, 8, 3, '2026-09-15', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(266, 9, 8, 3, '2026-09-22', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(267, 9, 8, 3, '2026-09-29', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(268, 9, 8, 3, '2026-10-06', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(269, 9, 8, 3, '2026-10-13', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(270, 9, 8, 3, '2026-10-20', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(271, 9, 8, 3, '2026-10-27', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(272, 9, 8, 3, '2026-11-03', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(273, 9, 9, 3, '2026-09-16', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(274, 9, 9, 3, '2026-09-23', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(275, 9, 9, 3, '2026-09-30', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(276, 9, 9, 3, '2026-10-07', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(277, 9, 9, 3, '2026-10-14', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(278, 9, 9, 3, '2026-10-21', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(279, 9, 9, 3, '2026-10-28', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(280, 9, 9, 3, '2026-11-04', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(281, 9, 10, 3, '2026-09-17', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(282, 9, 10, 3, '2026-09-24', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(283, 9, 10, 3, '2026-10-01', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(284, 9, 10, 3, '2026-10-08', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(285, 9, 10, 3, '2026-10-15', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(286, 9, 10, 3, '2026-10-22', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(287, 9, 10, 3, '2026-10-29', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(288, 9, 10, 3, '2026-11-05', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(289, 10, 7, 3, '2026-09-14', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(290, 10, 7, 3, '2026-09-21', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(291, 10, 7, 3, '2026-09-28', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(292, 10, 7, 3, '2026-10-05', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(293, 10, 7, 3, '2026-10-12', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(294, 10, 7, 3, '2026-10-19', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(295, 10, 7, 3, '2026-10-26', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(296, 10, 7, 3, '2026-11-02', 'alfa', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(297, 10, 8, 3, '2026-09-15', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(298, 10, 8, 3, '2026-09-22', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(299, 10, 8, 3, '2026-09-29', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(300, 10, 8, 3, '2026-10-06', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(301, 10, 8, 3, '2026-10-13', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(302, 10, 8, 3, '2026-10-20', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(303, 10, 8, 3, '2026-10-27', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(304, 10, 8, 3, '2026-11-03', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(305, 10, 9, 3, '2026-09-16', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(306, 10, 9, 3, '2026-09-23', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(307, 10, 9, 3, '2026-09-30', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(308, 10, 9, 3, '2026-10-07', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(309, 10, 9, 3, '2026-10-14', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(310, 10, 9, 3, '2026-10-21', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(311, 10, 9, 3, '2026-10-28', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(312, 10, 9, 3, '2026-11-04', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(313, 10, 10, 3, '2026-09-17', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(314, 10, 10, 3, '2026-09-24', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(315, 10, 10, 3, '2026-10-01', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(316, 10, 10, 3, '2026-10-08', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(317, 10, 10, 3, '2026-10-15', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(318, 10, 10, 3, '2026-10-22', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(319, 10, 10, 3, '2026-10-29', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(320, 10, 10, 3, '2026-11-05', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(321, 11, 7, 3, '2026-09-14', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(322, 11, 7, 3, '2026-09-21', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(323, 11, 7, 3, '2026-09-28', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(324, 11, 7, 3, '2026-10-05', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(325, 11, 7, 3, '2026-10-12', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(326, 11, 7, 3, '2026-10-19', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(327, 11, 7, 3, '2026-10-26', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(328, 11, 7, 3, '2026-11-02', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(329, 11, 8, 3, '2026-09-15', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(330, 11, 8, 3, '2026-09-22', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(331, 11, 8, 3, '2026-09-29', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(332, 11, 8, 3, '2026-10-06', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(333, 11, 8, 3, '2026-10-13', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(334, 11, 8, 3, '2026-10-20', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(335, 11, 8, 3, '2026-10-27', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(336, 11, 8, 3, '2026-11-03', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(337, 11, 9, 3, '2026-09-16', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(338, 11, 9, 3, '2026-09-23', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(339, 11, 9, 3, '2026-09-30', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(340, 11, 9, 3, '2026-10-07', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(341, 11, 9, 3, '2026-10-14', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(342, 11, 9, 3, '2026-10-21', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(343, 11, 9, 3, '2026-10-28', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(344, 11, 9, 3, '2026-11-04', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(345, 11, 10, 3, '2026-09-17', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(346, 11, 10, 3, '2026-09-24', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(347, 11, 10, 3, '2026-10-01', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(348, 11, 10, 3, '2026-10-08', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(349, 11, 10, 3, '2026-10-15', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(350, 11, 10, 3, '2026-10-22', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(351, 11, 10, 3, '2026-10-29', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(352, 11, 10, 3, '2026-11-05', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(353, 12, 7, 3, '2026-09-14', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(354, 12, 7, 3, '2026-09-21', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(355, 12, 7, 3, '2026-09-28', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(356, 12, 7, 3, '2026-10-05', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(357, 12, 7, 3, '2026-10-12', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(358, 12, 7, 3, '2026-10-19', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(359, 12, 7, 3, '2026-10-26', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(360, 12, 7, 3, '2026-11-02', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(361, 12, 8, 3, '2026-09-15', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(362, 12, 8, 3, '2026-09-22', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(363, 12, 8, 3, '2026-09-29', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(364, 12, 8, 3, '2026-10-06', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(365, 12, 8, 3, '2026-10-13', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(366, 12, 8, 3, '2026-10-20', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(367, 12, 8, 3, '2026-10-27', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(368, 12, 8, 3, '2026-11-03', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(369, 12, 9, 3, '2026-09-16', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(370, 12, 9, 3, '2026-09-23', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(371, 12, 9, 3, '2026-09-30', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(372, 12, 9, 3, '2026-10-07', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(373, 12, 9, 3, '2026-10-14', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(374, 12, 9, 3, '2026-10-21', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(375, 12, 9, 3, '2026-10-28', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(376, 12, 9, 3, '2026-11-04', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(377, 12, 10, 3, '2026-09-17', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(378, 12, 10, 3, '2026-09-24', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(379, 12, 10, 3, '2026-10-01', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(380, 12, 10, 3, '2026-10-08', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(381, 12, 10, 3, '2026-10-15', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(382, 12, 10, 3, '2026-10-22', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(383, 12, 10, 3, '2026-10-29', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00'),
(384, 12, 10, 3, '2026-11-05', 'hadir', NULL, '2026-09-15 18:00:00', '2026-09-15 18:00:00');

-- assignments
INSERT INTO `assignments` (`id`, `course_id`, `semester_id`, `judul`, `deskripsi`, `deadline`, `dibuat_oleh`, `created_at`, `updated_at`) VALUES
(1, 7, 3, 'Dokumen SRS Proyek RPL', 'Susun SRS lengkap untuk proyek kelompok: kebutuhan fungsional dan non-fungsional.', '2026-09-26 23:59:00', 2, '2026-09-08 09:00:00', '2026-09-08 09:00:00'),
(2, 7, 3, 'Uji Black-box Aplikasi Demo', 'Rancang kasus uji dan laporan hasilnya pada aplikai demo kelas.', '2026-10-17 23:59:00', 2, '2026-09-29 09:00:00', '2026-09-29 09:00:00'),
(3, 8, 3, 'Praktikum Konfigurasi Routing Statis', 'Konfigurasi dua router dan pengujian koneksi pada laboratorium jaringan.', '2026-10-03 23:59:00', 3, '2026-09-09 09:00:00', '2026-09-09 09:00:00'),
(4, 9, 3, 'Laporan Praktikum Penjadwalan Proses', 'Analisis algoritma penjadwalan FCFS, SJF, dan Round Robin.', '2026-10-10 23:59:00', 4, '2026-09-10 09:00:00', '2026-09-10 09:00:00'),
(5, 9, 3, 'Simulasi Manajemen Memori', 'Simulasi algoritma alokasi memori first-fit, best-fit, dan worst-fit.', '2026-11-07 23:59:00', 4, '2026-10-13 09:00:00', '2026-10-13 09:00:00'),
(6, 10, 3, 'Implementasi Pencarian A* Sederhana', 'Implementasikan pencarian A* pada peta grid sederhana beserta heuristik.', '2026-12-18 23:59:00', 2, '2026-11-02 09:00:00', '2026-11-02 09:00:00');

-- assignment_submissions
INSERT INTO `assignment_submissions` (`id`, `assignment_id`, `student_id`, `status`, `dikumpulkan_at`, `file_path`, `nilai`, `umpan_balik`, `created_at`, `updated_at`) VALUES
(1, 1, 1, 'dinilai', '2026-09-25 21:14:00', 'tugas/a1/mhs-01.pdf', '80.00', 'Sudah tepat waktu, rapi, dan lengkap.', '2026-09-09 09:05:00', '2026-09-09 09:05:00'),
(2, 2, 1, 'dinilai', '2026-10-16 20:41:00', 'tugas/a2/mhs-01.pdf', '93.00', 'Struktur laporan perlu dirapikan.', '2026-09-09 09:05:00', '2026-09-09 09:05:00'),
(3, 3, 1, 'dinilai', '2026-10-02 22:05:00', 'tugas/a3/mhs-01.pdf', '88.00', 'Kerja bagus, analisis lengkap.', '2026-09-09 09:05:00', '2026-09-09 09:05:00'),
(4, 4, 1, 'dinilai', '2026-10-09 21:30:00', 'tugas/a4/mhs-01.pdf', '83.00', 'Perbaiki bagian kesimpulan.', '2026-09-09 09:05:00', '2026-09-09 09:05:00'),
(5, 5, 1, 'dikumpulkan', '2026-11-06 19:58:00', 'tugas/a5/mhs-01.pdf', NULL, NULL, '2026-09-09 09:05:00', '2026-09-09 09:05:00'),
(6, 6, 1, 'belum_dikumpulkan', NULL, NULL, NULL, NULL, '2026-09-09 09:05:00', '2026-09-09 09:05:00'),
(7, 1, 2, 'terlambat', '2026-09-28 10:07:00', 'tugas/a1/mhs-02.pdf', NULL, NULL, '2026-09-09 09:05:00', '2026-09-09 09:05:00'),
(8, 2, 2, 'dikumpulkan', '2026-10-16 20:41:00', 'tugas/a2/mhs-02.pdf', NULL, NULL, '2026-09-09 09:05:00', '2026-09-09 09:05:00'),
(9, 3, 2, 'dinilai', '2026-10-02 22:05:00', 'tugas/a3/mhs-02.pdf', '95.00', 'Perbaiki bagian kesimpulan.', '2026-09-09 09:05:00', '2026-09-09 09:05:00'),
(10, 4, 2, 'dinilai', '2026-10-09 21:30:00', 'tugas/a4/mhs-02.pdf', '90.00', 'Sudah tepat waktu, rapi, dan lengkap.', '2026-09-09 09:05:00', '2026-09-09 09:05:00'),
(11, 5, 2, 'dikumpulkan', '2026-11-06 19:58:00', 'tugas/a5/mhs-02.pdf', NULL, NULL, '2026-09-09 09:05:00', '2026-09-09 09:05:00'),
(12, 6, 2, 'belum_dikumpulkan', NULL, NULL, NULL, NULL, '2026-09-09 09:05:00', '2026-09-09 09:05:00'),
(13, 1, 3, 'dinilai', '2026-09-25 21:14:00', 'tugas/a1/mhs-03.pdf', '94.00', 'Kerja bagus, analisis lengkap.', '2026-09-09 09:05:00', '2026-09-09 09:05:00'),
(14, 2, 3, 'dinilai', '2026-10-16 20:41:00', 'tugas/a2/mhs-03.pdf', '89.00', 'Perbaiki bagian kesimpulan.', '2026-09-09 09:05:00', '2026-09-09 09:05:00'),
(15, 3, 3, 'dinilai', '2026-10-02 22:05:00', 'tugas/a3/mhs-03.pdf', '84.00', 'Sudah tepat waktu, rapi, dan lengkap.', '2026-09-09 09:05:00', '2026-09-09 09:05:00'),
(16, 4, 3, 'dinilai', '2026-10-09 21:30:00', 'tugas/a4/mhs-03.pdf', '79.00', 'Struktur laporan perlu dirapikan.', '2026-09-09 09:05:00', '2026-09-09 09:05:00'),
(17, 5, 3, 'dikumpulkan', '2026-11-06 19:58:00', 'tugas/a5/mhs-03.pdf', NULL, NULL, '2026-09-09 09:05:00', '2026-09-09 09:05:00'),
(18, 6, 3, 'belum_dikumpulkan', NULL, NULL, NULL, NULL, '2026-09-09 09:05:00', '2026-09-09 09:05:00'),
(19, 1, 4, 'belum_dikumpulkan', NULL, NULL, NULL, NULL, '2026-09-09 09:05:00', '2026-09-09 09:05:00'),
(20, 2, 4, 'belum_dikumpulkan', NULL, NULL, NULL, NULL, '2026-09-09 09:05:00', '2026-09-09 09:05:00'),
(21, 3, 4, 'terlambat', '2026-10-05 08:45:00', 'tugas/a3/mhs-04.pdf', NULL, NULL, '2026-09-09 09:05:00', '2026-09-09 09:05:00'),
(22, 4, 4, 'belum_dikumpulkan', NULL, NULL, NULL, NULL, '2026-09-09 09:05:00', '2026-09-09 09:05:00'),
(23, 5, 4, 'belum_dikumpulkan', NULL, NULL, NULL, NULL, '2026-09-09 09:05:00', '2026-09-09 09:05:00'),
(24, 6, 4, 'belum_dikumpulkan', NULL, NULL, NULL, NULL, '2026-09-09 09:05:00', '2026-09-09 09:05:00'),
(25, 1, 5, 'dinilai', '2026-09-25 21:14:00', 'tugas/a1/mhs-05.pdf', '90.00', 'Sudah tepat waktu, rapi, dan lengkap.', '2026-09-09 09:05:00', '2026-09-09 09:05:00'),
(26, 2, 5, 'dinilai', '2026-10-16 20:41:00', 'tugas/a2/mhs-05.pdf', '85.00', 'Struktur laporan perlu dirapikan.', '2026-09-09 09:05:00', '2026-09-09 09:05:00'),
(27, 3, 5, 'dinilai', '2026-10-02 22:05:00', 'tugas/a3/mhs-05.pdf', '80.00', 'Kerja bagus, analisis lengkap.', '2026-09-09 09:05:00', '2026-09-09 09:05:00'),
(28, 4, 5, 'dinilai', '2026-10-09 21:30:00', 'tugas/a4/mhs-05.pdf', '93.00', 'Perbaiki bagian kesimpulan.', '2026-09-09 09:05:00', '2026-09-09 09:05:00'),
(29, 5, 5, 'terlambat', '2026-11-09 23:40:00', 'tugas/a5/mhs-05.pdf', NULL, NULL, '2026-09-09 09:05:00', '2026-09-09 09:05:00'),
(30, 6, 5, 'belum_dikumpulkan', NULL, NULL, NULL, NULL, '2026-09-09 09:05:00', '2026-09-09 09:05:00'),
(31, 1, 6, 'dinilai', '2026-09-25 21:14:00', 'tugas/a1/mhs-06.pdf', '79.00', 'Struktur laporan perlu dirapikan.', '2026-09-09 09:05:00', '2026-09-09 09:05:00'),
(32, 2, 6, 'dinilai', '2026-10-16 20:41:00', 'tugas/a2/mhs-06.pdf', '92.00', 'Kerja bagus, analisis lengkap.', '2026-09-09 09:05:00', '2026-09-09 09:05:00'),
(33, 3, 6, 'dinilai', '2026-10-02 22:05:00', 'tugas/a3/mhs-06.pdf', '87.00', 'Perbaiki bagian kesimpulan.', '2026-09-09 09:05:00', '2026-09-09 09:05:00'),
(34, 4, 6, 'dinilai', '2026-10-09 21:30:00', 'tugas/a4/mhs-06.pdf', '82.00', 'Sudah tepat waktu, rapi, dan lengkap.', '2026-09-09 09:05:00', '2026-09-09 09:05:00'),
(35, 5, 6, 'dikumpulkan', '2026-11-06 19:58:00', 'tugas/a5/mhs-06.pdf', NULL, NULL, '2026-09-09 09:05:00', '2026-09-09 09:05:00'),
(36, 6, 6, 'belum_dikumpulkan', NULL, NULL, NULL, NULL, '2026-09-09 09:05:00', '2026-09-09 09:05:00'),
(37, 1, 7, 'dinilai', '2026-09-25 21:14:00', 'tugas/a1/mhs-07.pdf', '86.00', 'Kerja bagus, analisis lengkap.', '2026-09-09 09:05:00', '2026-09-09 09:05:00'),
(38, 2, 7, 'dinilai', '2026-10-16 20:41:00', 'tugas/a2/mhs-07.pdf', '81.00', 'Perbaiki bagian kesimpulan.', '2026-09-09 09:05:00', '2026-09-09 09:05:00'),
(39, 3, 7, 'dinilai', '2026-10-02 22:05:00', 'tugas/a3/mhs-07.pdf', '94.00', 'Sudah tepat waktu, rapi, dan lengkap.', '2026-09-09 09:05:00', '2026-09-09 09:05:00'),
(40, 4, 7, 'dinilai', '2026-10-09 21:30:00', 'tugas/a4/mhs-07.pdf', '89.00', 'Struktur laporan perlu dirapikan.', '2026-09-09 09:05:00', '2026-09-09 09:05:00'),
(41, 5, 7, 'dikumpulkan', '2026-11-06 19:58:00', 'tugas/a5/mhs-07.pdf', NULL, NULL, '2026-09-09 09:05:00', '2026-09-09 09:05:00'),
(42, 6, 7, 'belum_dikumpulkan', NULL, NULL, NULL, NULL, '2026-09-09 09:05:00', '2026-09-09 09:05:00'),
(43, 1, 8, 'dinilai', '2026-09-25 21:14:00', 'tugas/a1/mhs-08.pdf', '93.00', 'Perbaiki bagian kesimpulan.', '2026-09-09 09:05:00', '2026-09-09 09:05:00'),
(44, 2, 8, 'dinilai', '2026-10-16 20:41:00', 'tugas/a2/mhs-08.pdf', '88.00', 'Sudah tepat waktu, rapi, dan lengkap.', '2026-09-09 09:05:00', '2026-09-09 09:05:00'),
(45, 3, 8, 'dinilai', '2026-10-02 22:05:00', 'tugas/a3/mhs-08.pdf', '83.00', 'Struktur laporan perlu dirapikan.', '2026-09-09 09:05:00', '2026-09-09 09:05:00'),
(46, 4, 8, 'dinilai', '2026-10-09 21:30:00', 'tugas/a4/mhs-08.pdf', '78.00', 'Kerja bagus, analisis lengkap.', '2026-09-09 09:05:00', '2026-09-09 09:05:00'),
(47, 5, 8, 'dikumpulkan', '2026-11-06 19:58:00', 'tugas/a5/mhs-08.pdf', NULL, NULL, '2026-09-09 09:05:00', '2026-09-09 09:05:00'),
(48, 6, 8, 'belum_dikumpulkan', NULL, NULL, NULL, NULL, '2026-09-09 09:05:00', '2026-09-09 09:05:00'),
(49, 1, 9, 'dinilai', '2026-09-25 21:14:00', 'tugas/a1/mhs-09.pdf', '82.00', 'Sudah tepat waktu, rapi, dan lengkap.', '2026-09-09 09:05:00', '2026-09-09 09:05:00'),
(50, 2, 9, 'dinilai', '2026-10-16 20:41:00', 'tugas/a2/mhs-09.pdf', '95.00', 'Struktur laporan perlu dirapikan.', '2026-09-09 09:05:00', '2026-09-09 09:05:00'),
(51, 3, 9, 'dinilai', '2026-10-02 22:05:00', 'tugas/a3/mhs-09.pdf', '90.00', 'Kerja bagus, analisis lengkap.', '2026-09-09 09:05:00', '2026-09-09 09:05:00'),
(52, 4, 9, 'dinilai', '2026-10-09 21:30:00', 'tugas/a4/mhs-09.pdf', '85.00', 'Perbaiki bagian kesimpulan.', '2026-09-09 09:05:00', '2026-09-09 09:05:00'),
(53, 5, 9, 'dikumpulkan', '2026-11-06 19:58:00', 'tugas/a5/mhs-09.pdf', NULL, NULL, '2026-09-09 09:05:00', '2026-09-09 09:05:00'),
(54, 6, 9, 'dikumpulkan', '2026-11-28 20:12:00', 'tugas/a6/mhs-09.pdf', NULL, NULL, '2026-09-09 09:05:00', '2026-09-09 09:05:00'),
(55, 1, 10, 'dikumpulkan', '2026-09-25 21:14:00', 'tugas/a1/mhs-10.pdf', NULL, NULL, '2026-09-09 09:05:00', '2026-09-09 09:05:00'),
(56, 2, 10, 'dinilai', '2026-10-16 20:41:00', 'tugas/a2/mhs-10.pdf', '84.00', 'Kerja bagus, analisis lengkap.', '2026-09-09 09:05:00', '2026-09-09 09:05:00'),
(57, 3, 10, 'dinilai', '2026-10-02 22:05:00', 'tugas/a3/mhs-10.pdf', '79.00', 'Perbaiki bagian kesimpulan.', '2026-09-09 09:05:00', '2026-09-09 09:05:00'),
(58, 4, 10, 'dinilai', '2026-10-09 21:30:00', 'tugas/a4/mhs-10.pdf', '92.00', 'Sudah tepat waktu, rapi, dan lengkap.', '2026-09-09 09:05:00', '2026-09-09 09:05:00'),
(59, 5, 10, 'dikumpulkan', '2026-11-06 19:58:00', 'tugas/a5/mhs-10.pdf', NULL, NULL, '2026-09-09 09:05:00', '2026-09-09 09:05:00'),
(60, 6, 10, 'belum_dikumpulkan', NULL, NULL, NULL, NULL, '2026-09-09 09:05:00', '2026-09-09 09:05:00'),
(61, 1, 11, 'dinilai', '2026-09-25 21:14:00', 'tugas/a1/mhs-11.pdf', '78.00', 'Kerja bagus, analisis lengkap.', '2026-09-09 09:05:00', '2026-09-09 09:05:00'),
(62, 2, 11, 'dinilai', '2026-10-16 20:41:00', 'tugas/a2/mhs-11.pdf', '91.00', 'Perbaiki bagian kesimpulan.', '2026-09-09 09:05:00', '2026-09-09 09:05:00'),
(63, 3, 11, 'dinilai', '2026-10-02 22:05:00', 'tugas/a3/mhs-11.pdf', '86.00', 'Sudah tepat waktu, rapi, dan lengkap.', '2026-09-09 09:05:00', '2026-09-09 09:05:00'),
(64, 4, 11, 'dinilai', '2026-10-09 21:30:00', 'tugas/a4/mhs-11.pdf', '81.00', 'Struktur laporan perlu dirapikan.', '2026-09-09 09:05:00', '2026-09-09 09:05:00'),
(65, 5, 11, 'dikumpulkan', '2026-11-06 19:58:00', 'tugas/a5/mhs-11.pdf', NULL, NULL, '2026-09-09 09:05:00', '2026-09-09 09:05:00'),
(66, 6, 11, 'dikumpulkan', '2026-11-28 20:12:00', 'tugas/a6/mhs-11.pdf', NULL, NULL, '2026-09-09 09:05:00', '2026-09-09 09:05:00'),
(67, 1, 12, 'dinilai', '2026-09-25 21:14:00', 'tugas/a1/mhs-12.pdf', '85.00', 'Perbaiki bagian kesimpulan.', '2026-09-09 09:05:00', '2026-09-09 09:05:00'),
(68, 2, 12, 'dinilai', '2026-10-16 20:41:00', 'tugas/a2/mhs-12.pdf', '80.00', 'Sudah tepat waktu, rapi, dan lengkap.', '2026-09-09 09:05:00', '2026-09-09 09:05:00'),
(69, 3, 12, 'dinilai', '2026-10-02 22:05:00', 'tugas/a3/mhs-12.pdf', '93.00', 'Struktur laporan perlu dirapikan.', '2026-09-09 09:05:00', '2026-09-09 09:05:00'),
(70, 4, 12, 'dinilai', '2026-10-09 21:30:00', 'tugas/a4/mhs-12.pdf', '88.00', 'Kerja bagus, analisis lengkap.', '2026-09-09 09:05:00', '2026-09-09 09:05:00'),
(71, 5, 12, 'dikumpulkan', '2026-11-06 19:58:00', 'tugas/a5/mhs-12.pdf', NULL, NULL, '2026-09-09 09:05:00', '2026-09-09 09:05:00'),
(72, 6, 12, 'belum_dikumpulkan', NULL, NULL, NULL, NULL, '2026-09-09 09:05:00', '2026-09-09 09:05:00');

-- issue_categories
INSERT INTO `issue_categories` (`id`, `nama`, `deskripsi`, `is_aktif`, `created_at`, `updated_at`) VALUES
(1, 'akademik', 'Kendala terkait perkuliahan dan nilai.', 1, '2026-08-02 09:00:00', '2026-08-02 09:00:00'),
(2, 'finansial', 'Kendala biaya pendidikan.', 1, '2026-08-02 09:00:00', '2026-08-02 09:00:00'),
(3, 'kesehatan', 'Kondisi kesehatan fisik atau mental.', 1, '2026-08-02 09:00:00', '2026-08-02 09:00:00'),
(4, 'keluarga', 'Kendala keluarga yang memengaruhi kuliah.', 1, '2026-08-02 09:00:00', '2026-08-02 09:00:00'),
(5, 'karier', 'Kendala pekerjaan dan perencanaan karier.', 1, '2026-08-02 09:00:00', '2026-08-02 09:00:00'),
(6, 'lain-lain', 'Kendala lain di luar kategori baku.', 1, '2026-08-02 09:00:00', '2026-08-02 09:00:00');

-- student_issues
INSERT INTO `student_issues` (`id`, `student_id`, `issue_category_id`, `judul`, `isi`, `status`, `created_at`, `updated_at`) VALUES
(1, 5, 2, 'Kesulitan membayar UKT semester ini', 'Kondisi keluarga sedang sulit sehingga UKT belum bisa dibayar penuh. Mohon info skema cicilan.', 'ditinjau', '2026-11-08 14:20:00', '2026-11-08 14:20:00'),
(2, 3, 3, 'Kesehatan menurun akhir-akhir ini', 'Sering sakit dan kelelahan sehingga konsentrasi kuliah terganggu.', 'baru', '2026-11-25 09:12:00', '2026-11-25 09:12:00'),
(3, 7, 1, 'Kesulitan membagi waktu organisasi dan kuliah', 'Jadwal kepanitiaan bentrok dengan kuliah, nilai mulai terdampak.', 'ditindaklanjuti', '2026-09-30 16:45:00', '2026-09-30 16:45:00'),
(4, 8, 6, 'Jaringan kos tidak stabil saat praktikum', 'Internet kos sering putus sehingga praktikum daring terganggu.', 'selesai', '2026-09-20 11:00:00', '2026-09-20 11:00:00');

-- warning_rules
INSERT INTO `warning_rules` (`id`, `nama`, `jenis`, `ambang_batas`, `deskripsi`, `tingkat_prioritas`, `is_aktif`, `created_at`, `updated_at`) VALUES
(1, 'IPS turun signifikan antarsemester', 'ips_turun', '0.25', 'Memicu bila IPS semester terakhir turun lebih dari 0,25 dibanding semester sebelumnya.', 'sedang', 1, '2026-08-02 09:00:00', '2026-08-02 09:00:00'),
(2, 'IPK kumulatif menurun', 'ipk_turun', '0.15', 'Memicu bila IPK kumulatif turun lebih dari 0,15 dibanding periode sebelumnya.', 'tinggi', 1, '2026-08-02 09:00:00', '2026-08-02 09:00:00'),
(3, 'Kehadiran di bawah batas minimum', 'kehadiran_dibawah_batas', '75.00', 'Memicu bila persentase kehadiran semester berjalan di bawah 75 persen.', 'tinggi', 1, '2026-08-02 09:00:00', '2026-08-02 09:00:00'),
(4, 'Tugas belum dikumpulkan menumpuk', 'tugas_belum_dikumpulkan', '3.00', 'Memicu bila jumlah tugas berstatus belum_dikumpulkan melebihi 3.', 'rendah', 1, '2026-08-02 09:00:00', '2026-08-02 09:00:00'),
(5, 'Keterlambatan pencapaian SKS', 'sks_terlambat', '4.00', 'Memicu bila selisih SKS lulus terhadap target kumulatif melebihi 4 SKS.', 'tinggi', 1, '2026-08-02 09:00:00', '2026-08-02 09:00:00'),
(6, 'Laporan kendala aktif', 'laporan_kendala', '1.00', 'Memicu bila ada laporan kendala mahasiswa berstatus baru atau ditinjau.', 'kritis', 1, '2026-08-02 09:00:00', '2026-08-02 09:00:00');

-- early_warnings
INSERT INTO `early_warnings` (`id`, `warning_rule_id`, `student_id`, `lecturer_id`, `semester_id`, `nilai_terukur`, `deskripsi`, `status`, `created_at`, `updated_at`) VALUES
(1, 1, 1, 1, 2, '2.83', 'IPS turun dari 3,55 ke 2,83 (turun 0,72) pada semester 2025/2026 Genap.', 'ditindaklanjuti', '2026-06-20 08:00:00', '2026-06-20 08:00:00'),
(2, 2, 3, 2, 2, '1.97', 'IPK kumulatif turun dari 2,55 ke 1,97 setelah semester 2025/2026 Genap.', 'baru', '2026-06-25 08:00:00', '2026-06-25 08:00:00'),
(3, 5, 3, 2, 2, '13.00', 'Total SKS lulus 13 dari target kumulatif 24 (selisih 11) setelah dua semester.', 'dilihat', '2026-06-25 08:05:00', '2026-06-25 08:05:00'),
(4, 3, 2, 1, 3, '62.50', 'Persentase kehadiran 62,5 persen pada semester berjalan, di bawah ambang 75.', 'baru', '2026-11-05 08:00:00', '2026-11-05 08:00:00'),
(5, 4, 4, 3, 3, '5.00', 'Lima tugas berstatus belum_dikumpulkan pada semester berjalan.', 'dilihat', '2026-11-28 08:00:00', '2026-11-28 08:00:00'),
(6, 6, 5, 2, NULL, '1.00', 'Terdapat satu laporan kendala finansial aktif berstatus ditinjau.', 'ditindaklanjuti', '2026-11-10 08:00:00', '2026-11-10 08:00:00');

-- mentoring_sessions
INSERT INTO `mentoring_sessions` (`id`, `student_id`, `lecturer_id`, `early_warning_id`, `jadwal`, `metode`, `topik`, `hasil_pembahasan`, `status`, `created_at`, `updated_at`) VALUES
(1, 1, 1, 1, '2026-07-01 10:00:00', 'tatap-muka', 'Evaluasi penurunan IPS', 'Mahasiswa kewalahan dengan tugas berkelompok; disepakati jadwal belajar mingguan.', 'selesai', '2026-06-21 09:00:00', '2026-06-21 09:00:00'),
(2, 2, 1, 4, '2026-11-15 13:30:00', 'tatap-muka', 'Kehadiran di bawah batas', 'Bahas alasan ketidakhadiran; disepakati menghadiri kelas tambahan.', 'selesai', '2026-11-06 09:00:00', '2026-11-06 09:00:00'),
(3, 3, 2, 2, '2026-12-14 09:00:00', 'daring', 'Rencana perbaikan IPK dan SKS', NULL, 'terjadwal', '2026-11-26 09:00:00', '2026-11-26 09:00:00'),
(4, 5, 2, 6, '2026-11-20 15:00:00', 'telepon', 'Pendampingan kendala finansial', 'Dibantu menyusun pengajuan cicilan UKT ke bagian keuangan.', 'selesai', '2026-11-12 09:00:00', '2026-11-12 09:00:00'),
(5, 4, 3, NULL, '2026-12-17 10:00:00', 'tatap-muka', 'Pendampingan rutin', NULL, 'terjadwal', '2026-11-29 09:00:00', '2026-11-29 09:00:00'),
(6, 7, 2, NULL, '2026-10-05 11:00:00', 'daring', 'Manajemen waktu organisasi', 'Sesi dibatalkan karena jadwal bentrok dengan acara kampus.', 'dibatalkan', '2026-09-28 09:00:00', '2026-09-28 09:00:00');

-- mentoring_follow_ups
INSERT INTO `mentoring_follow_ups` (`id`, `mentoring_session_id`, `rincian_tindak_lanjut`, `tenggat`, `status`, `selesai_at`, `created_at`, `updated_at`) VALUES
(1, 1, 'Menyusun jadwal belajar tetap dan laporan kemajuan bulanan ke dosen wali.', '2026-07-15', 'selesai', '2026-07-15 16:00:00', '2026-07-02 09:00:00', '2026-07-02 09:00:00'),
(2, 2, 'Menghadiri kelas tambahan dan melapor kehadiran tiap pekan.', '2026-11-29', 'dikerjakan', NULL, '2026-11-16 09:00:00', '2026-11-16 09:00:00'),
(3, 4, 'Mengajukan skema cicilan UKT ke bagian keuangan.', '2026-11-27', 'selesai', '2026-11-26 09:00:00', '2026-11-21 09:00:00', '2026-11-21 09:00:00'),
(4, 3, 'Menyusun rencana pengambilan ulang mata kuliah semester depan.', '2026-12-20', 'menunggu', NULL, '2026-11-27 09:00:00', '2026-11-27 09:00:00'),
(5, 5, 'Melengkapi lima tugas yang belum dikumpulkan.', '2026-12-16', 'menunggu', NULL, '2026-11-30 09:00:00', '2026-11-30 09:00:00');

-- notifications
INSERT INTO `notifications` (`id`, `penerima_user_id`, `judul`, `pesan`, `tipe`, `dibaca_at`, `created_at`, `updated_at`) VALUES
(1, 2, 'Peringatan dini baru', 'Kehadiran mahasiswa bimbingan Bunga Lestari 62,5 persen, di bawah ambang 75.', 'peringatan', NULL, '2026-11-05 08:01:00', '2026-11-05 08:01:00'),
(2, 3, 'Peringatan dini baru', 'IPK kumulatif Citra Dewi menurun ke 1,97.', 'peringatan', '2026-06-26 08:00:00', '2026-06-25 08:01:00', '2026-06-25 08:01:00'),
(3, 4, 'Peringatan dini baru', 'Lima tugas Dimas Saputra berstatus belum dikumpulkan.', 'peringatan', '2026-11-28 09:00:00', '2026-11-28 08:01:00', '2026-11-28 08:01:00'),
(4, 5, 'Jadwal pendampingan', 'Sesi pendampingan dengan dosen wali: 1 Juli 2026 pukul 10.00, kampus UPI.', 'jadwal', '2026-06-22 09:10:00', '2026-06-21 09:00:00', '2026-06-21 09:00:00'),
(5, 6, 'Undangan pendampingan', 'Sesi pendampingan 15 November 2026 pukul 13.30 bersama dosen wali.', 'jadwal', NULL, '2026-11-06 09:00:00', '2026-11-06 09:00:00'),
(6, 13, 'Informasi akademik', 'Kelas tambahan menjelang UAS dibuka mulai pekan ini; cek jadwal di dasbor.', 'umum', NULL, '2026-11-15 10:00:00', '2026-11-15 10:00:00'),
(7, 17, 'Akses data disetujui', 'Anak Anda (Andi Pratama) menyetujui akses ringkasan akademik, nilai, dan kehadiran.', 'konsentasi', '2026-10-02 10:00:00', '2026-10-01 10:00:00', '2026-10-01 10:00:00'),
(8, 18, 'Akses data dicabut', 'Andi Pratama mencabut persetujuan akses data nilai.', 'konsentasi', NULL, '2026-11-01 09:00:00', '2026-11-01 09:00:00'),
(9, 1, 'Laporan kendala baru', 'Laporan kendala kategori finansial dari mahasiswa menunggu tindak lanjut.', 'laporan', '2026-11-09 08:05:00', '2026-11-08 14:30:00', '2026-11-08 14:30:00'),
(10, 6, 'Peringatan kehadiran', 'Persentase kehadiran Anda semester ini 62,5 persen, di bawah batas minimum 75.', 'peringatan', NULL, '2026-11-05 08:02:00', '2026-11-05 08:02:00');

-- parent_access_consents
INSERT INTO `parent_access_consents` (`id`, `student_id`, `parent_id`, `cakupan_data`, `status`, `disetujui_at`, `dicabut_at`, `created_at`, `updated_at`) VALUES
(1, 1, 1, 'ringkasan_akademik', 'disetujui', '2026-10-01 10:00:00', NULL, '2026-10-01 10:00:00', '2026-10-01 10:00:00'),
(2, 1, 1, 'nilai', 'disetujui', '2026-10-01 10:00:00', NULL, '2026-10-01 10:00:00', '2026-10-01 10:00:00'),
(3, 1, 1, 'kehadiran', 'disetujui', '2026-10-01 10:00:00', NULL, '2026-10-01 10:00:00', '2026-10-01 10:00:00'),
(4, 1, 2, 'ringkasan_akademik', 'disetujui', '2026-10-01 11:00:00', NULL, '2026-10-01 11:00:00', '2026-10-01 11:00:00'),
(5, 1, 2, 'nilai', 'dicabut', '2026-10-01 11:00:00', '2026-11-01 09:00:00', '2026-10-01 11:00:00', '2026-10-01 11:00:00'),
(6, 2, 3, 'ringkasan_akademik', 'disetujui', '2026-10-05 09:00:00', NULL, '2026-10-05 09:00:00', '2026-10-05 09:00:00'),
(7, 2, 3, 'kehadiran', 'disetujui', '2026-10-05 09:00:00', NULL, '2026-10-05 09:00:00', '2026-10-05 09:00:00'),
(8, 2, 3, 'laporan_kendala', 'ditolak', NULL, NULL, '2026-10-05 09:00:00', '2026-10-05 09:00:00'),
(9, 3, 5, 'ringkasan_akademik', 'disetujui', '2026-10-10 08:00:00', NULL, '2026-10-10 08:00:00', '2026-10-10 08:00:00'),
(10, 3, 5, 'nilai', 'disetujui', '2026-10-10 08:00:00', NULL, '2026-10-10 08:00:00', '2026-10-10 08:00:00'),
(11, 3, 5, 'tugas', 'disetujui', '2026-10-10 08:00:00', NULL, '2026-10-10 08:00:00', '2026-10-10 08:00:00'),
(12, 4, 4, 'ringkasan_akademik', 'disetujui', '2026-10-12 09:30:00', NULL, '2026-10-12 09:30:00', '2026-10-12 09:30:00'),
(13, 4, 4, 'pendampingan', 'dicabut', '2026-10-12 09:30:00', '2026-11-10 10:00:00', '2026-10-12 09:30:00', '2026-10-12 09:30:00'),
(14, 10, 6, 'ringkasan_akademik', 'ditolak', NULL, NULL, '2026-10-20 09:00:00', '2026-10-20 09:00:00');

-- ============================================================
-- 4) VERIFIKASI CEKAT (jalankan di phpMyAdmin setelah import)
-- ============================================================
-- jumlah tabel (harus 20):
--   SELECT COUNT(*) FROM information_schema.tables
--    WHERE table_schema = 'siaga_akademik' AND table_type = 'BASE TABLE';
-- jumlah foreign key (harus 31):
--   SELECT COUNT(*) FROM information_schema.referential_constraints
--    WHERE constraint_schema = 'siaga_akademik';
-- relasi terputus tidak ada bila kedua query di atas benar dan data demo lolos import
-- (MySQL menolak INSERT dengan FK tak valid - error 1452 - sehingga import sukses
--  berarti seluruh foreign key dan relasi tersambung).
-- contoh cek relasi dosen wali -> mahasiswa bimbingan:
--   SELECT u.name AS dosen, COUNT(sp.id) AS jumlah_mahasiswa
--    FROM lecturer_profiles lp JOIN users u ON u.id = lp.user_id
--    JOIN student_profiles sp ON sp.supervisor_lecturer_id = lp.id
--    GROUP BY u.name;
-- contoh perhitungan IPK (tidak disimpan kolom, dihitung dari nilai):
--   SELECT sp.nim, ROUND(SUM(cg.bobot_nilai * c.sks) / SUM(c.sks), 2) AS ipk
--    FROM course_grades cg JOIN courses c ON c.id = cg.course_id
--    JOIN academic_records ar ON ar.id = cg.academic_record_id
--    JOIN student_profiles sp ON sp.id = ar.student_id
--    WHERE cg.bobot_nilai IS NOT NULL GROUP BY sp.nim;

-- ============================================================
-- 5) 20+ FUNGSI PENGELOLAAN DATA YANG DIDUKUNG SKEMA INI
-- ============================================================
--  01. Manajemen akun seluruh peran (CRUD)                            -> users
--  02. Profil mahasiswa + NIM unik                                    -> student_profiles
--  03. Profil dosen wali + NIP unik                                   -> lecturer_profiles
--  04. Profil orang tua/wali                                          -> parent_profiles
--  05. Penugasan dosen wali ke mahasiswa (1:N)                        -> student_profiles.supervisor_lecturer_id
--  06. Relasi M:N mahasiswa dengan orang tua + jenis kekerabatan      -> student_parents
--  07. Kalender semester + penandaan semester aktif                   -> semesters
--  08. Master mata kuliah (kode, sks, tingkat, jenis)                 -> courses
--  09. KHS per semester: IPS, SKS diambil, SKS lulus                  -> academic_records
--  10. Nilai per mata kuliah + bobot UPI (A..E)                       -> course_grades
--  11. Perhitungan IPK dari bobot nilai (tanpa kolom redundan)        -> agregasi course_grades
--  12. Presensi per pertemuan (hadir/izin/sakit/alfa)                 -> attendance_records
--  13. Rekap persentase kehadiran per mahasiswa/mata kuliah           -> agregasi attendance_records
--  14. Master tugas + tenggat (deadline)                              -> assignments
--  15. Status pengumpulan tugas per mahasiswa (4 status)              -> assignment_submissions
--  16. Kategori kendala yang dapat dinonaktifkan                      -> issue_categories
--  17. Laporan kendala mahasiswa + status penanganan                  -> student_issues
--  18. Aturan EWS terkonfigurasi admin (6 jenis)                      -> warning_rules
--  19. Pencatatan peringatan dini + bukti konteks                     -> early_warnings
--  20. Jadwal & hasil sesi pendampingan (3 metode)                    -> mentoring_sessions
--  21. Tindak lanjut pendampingan + status                            -> mentoring_follow_ups
--  22. Notifikasi per penerima + status dibaca                        -> notifications
--  23. Konsentasi akses orang tua per 6 cakupan data                  -> parent_access_consents
--  24. Pencabutan/penolakan konsentasi dengan jejak waktu             -> parent_access_consents
--  25. Integritas relasi 31 FK (RESTRICT/CASCADE/SET NULL)            -> seluruh tabel

/*==================================================================*/
/*  Akhir file siaga_akademik.sql - SIAGA Akademik (data seluruhnya fiktif)  */
/*==================================================================*/
