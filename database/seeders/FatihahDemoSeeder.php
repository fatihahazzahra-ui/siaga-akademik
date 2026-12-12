<?php

namespace Database\Seeders;

use App\Models\AcademicRecord;
use App\Models\Course;
use App\Models\CourseGrade;
use App\Models\LecturerProfile;
use App\Models\ParentAccessConsent;
use App\Models\ParentProfile;
use App\Models\Semester;
use App\Models\StudentParent;
use App\Models\StudentProfile;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class FatihahDemoSeeder extends Seeder
{
    public function run(): void
    {
        DB::transaction(function () {
            $passwordHash = Hash::make('password');

            $lecturerUser = User::create([
                'name' => 'Dr. Andi Wijaya, S.Kom., M.T.',
                'email' => 'andi.wijaya@dosen.ac.id',
                'email_verified_at' => now(),
                'password' => $passwordHash,
                'role' => 'dosen_wali',
            ]);

            $lecturerProfile = LecturerProfile::create([
                'user_id' => $lecturerUser->id,
                'nip' => '198503122010011002',
                'jabatan_akademik' => 'Lektor',
                'program_studi' => 'Ilmu Komputer',
                'telepon' => '0811-2233-4455',
                'alamat' => 'Gedung Dekanat R.204, Bandung',
            ]);

            $studentUser = User::create([
                'name' => 'Fatihah Az Zahra El Fahmy',
                'email' => 'fatihah.azzahra@student.ac.id',
                'email_verified_at' => now(),
                'password' => $passwordHash,
                'role' => 'mahasiswa',
            ]);

            $studentProfile = StudentProfile::create([
                'user_id' => $studentUser->id,
                'nim' => '2506499',
                'angkatan' => 2023,
                'program_studi' => 'Ilmu Komputer',
                'status' => 'aktif',
                'jenis_kelamin' => 'P',
                'tanggal_lahir' => '2005-05-14',
                'telepon' => '0812-3456-7890',
                'alamat' => 'Jl. Setiabudi No. 18, Bandung',
                'supervisor_lecturer_id' => $lecturerProfile->id,
            ]);

            $parentUser = User::create([
                'name' => 'Rina Kartika',
                'email' => 'rina.kartika@gmail.com',
                'email_verified_at' => now(),
                'password' => $passwordHash,
                'role' => 'orang_tua',
            ]);

            $parentProfile = ParentProfile::create([
                'user_id' => $parentUser->id,
                'pekerjaan' => 'Wiraswasta',
                'telepon' => '0813-9988-7766',
                'alamat' => 'Jl. Setiabudi No. 18, Bandung',
            ]);

            StudentParent::create([
                'student_id' => $studentProfile->id,
                'parent_id' => $parentProfile->id,
                'hubungan' => 'ibu',
            ]);

            // Tambahkan izin akses default orang tua Fatihah
            foreach (['ringkasan_akademik', 'nilai', 'kehadiran', 'tugas', 'pendampingan'] as $scope) {
                ParentAccessConsent::create([
                    'student_id' => $studentProfile->id,
                    'parent_id' => $parentProfile->id,
                    'cakupan_data' => $scope,
                    'status' => 'disetujui',
                    'disetujui_at' => now(),
                ]);
            }

            // Semester terdahulu untuk angkatan 2023
            $sem2425Ganjil = Semester::firstOrCreate(
                ['tahun_ajaran' => '2024/2025', 'ganjil_genap' => 'Ganjil'],
                [
                    'tanggal_mulai' => '2024-09-02',
                    'tanggal_selesai' => '2024-12-20',
                    'is_aktif' => false,
                ]
            );

            $sem2425Genap = Semester::firstOrCreate(
                ['tahun_ajaran' => '2024/2025', 'ganjil_genap' => 'Genap'],
                [
                    'tanggal_mulai' => '2025-02-17',
                    'tanggal_selesai' => '2025-06-13',
                    'is_aktif' => false,
                ]
            );

            $sem2526Ganjil = Semester::where('tahun_ajaran', '2025/2026')
                ->where('ganjil_genap', 'Ganjil')
                ->firstOrFail();

            $sem2526Genap = Semester::where('tahun_ajaran', '2025/2026')
                ->where('ganjil_genap', 'Genap')
                ->firstOrFail();

            $sem2627Ganjil = Semester::where('tahun_ajaran', '2026/2027')
                ->where('ganjil_genap', 'Ganjil')
                ->firstOrFail();

            // Mata kuliah tambahan Ilmu Komputer untuk semester 4 & berjalan
            $mkWeb = Course::firstOrCreate(
                ['kode' => 'ILKOM202403'],
                [
                    'nama' => 'Pemrograman Web',
                    'sks' => 3,
                    'semester_tingkat' => 4,
                    'program_studi' => 'Ilmu Komputer',
                    'jenis' => 'wajib',
                    'deskripsi' => 'Pengembangan aplikasi web modern sisi klien dan server.',
                ]
            );

            $mkKalkulus = Course::firstOrCreate(
                ['kode' => 'ILKOM202404'],
                [
                    'nama' => 'Kalkulus Lanjut',
                    'sks' => 2,
                    'semester_tingkat' => 4,
                    'program_studi' => 'Ilmu Komputer',
                    'jenis' => 'wajib',
                    'deskripsi' => 'Diferensial, integral, dan deret untuk komputasi ilmiah.',
                ]
            );

            $mkKeamanan = Course::firstOrCreate(
                ['kode' => 'ILKOM202405'],
                [
                    'nama' => 'Keamanan Informasi',
                    'sks' => 4,
                    'semester_tingkat' => 4,
                    'program_studi' => 'Ilmu Komputer',
                    'jenis' => 'pilihan',
                    'deskripsi' => 'Kriptografi dasar, keamanan jaringan, dan manajemen risiko.',
                ]
            );

            $mkMl = Course::firstOrCreate(
                ['kode' => 'ILKOM202501'],
                [
                    'nama' => 'Pembelajaran Mesin',
                    'sks' => 3,
                    'semester_tingkat' => 5,
                    'program_studi' => 'Ilmu Komputer',
                    'jenis' => 'pilihan',
                    'deskripsi' => 'Supervised, unsupervised learning, dan evaluasi model.',
                ]
            );

            $mkCloud = Course::firstOrCreate(
                ['kode' => 'ILKOM202502'],
                [
                    'nama' => 'Komputasi Awan',
                    'sks' => 3,
                    'semester_tingkat' => 5,
                    'program_studi' => 'Ilmu Komputer',
                    'jenis' => 'pilihan',
                    'deskripsi' => 'Virtualisasi, kontainerisasi, dan arsitektur layanan awan.',
                ]
            );

            // Total SKS ternilai = 40 SKS:
            //   32 SKS nilai A (4.00) = 128.00
            //    8 SKS nilai AB (3.50) = 28.00 (20% dari 40 SKS)
            //   IPK = 156.00 / 40 = 3.90
            $coursesByCode = Course::pluck('id', 'kode');

            $recordsData = [
                [
                    'semester_id' => $sem2425Ganjil->id,
                    'ips' => 3.85,
                    'sks_diambil' => 10,
                    'sks_lulus' => 10,
                    'status' => 'selesai',
                    'grades' => [
                        ['course_id' => $coursesByCode['ILKOM202101'], 'nilai_huruf' => 'A', 'bobot_nilai' => 4.00, 'status' => 'lulus'],   // 4 SKS
                        ['course_id' => $coursesByCode['ILKOM202102'], 'nilai_huruf' => 'AB', 'bobot_nilai' => 3.50, 'status' => 'lulus'],  // 3 SKS
                        ['course_id' => $coursesByCode['ILKOM202103'], 'nilai_huruf' => 'A', 'bobot_nilai' => 4.00, 'status' => 'lulus'],   // 3 SKS
                    ],
                ],
                [
                    'semester_id' => $sem2425Genap->id,
                    'ips' => 3.83,
                    'sks_diambil' => 9,
                    'sks_lulus' => 9,
                    'status' => 'selesai',
                    'grades' => [
                        ['course_id' => $coursesByCode['ILKOM202201'], 'nilai_huruf' => 'A', 'bobot_nilai' => 4.00, 'status' => 'lulus'],   // 4 SKS
                        ['course_id' => $coursesByCode['ILKOM202202'], 'nilai_huruf' => 'AB', 'bobot_nilai' => 3.50, 'status' => 'lulus'],  // 3 SKS
                        ['course_id' => $coursesByCode['ILKOM202203'], 'nilai_huruf' => 'A', 'bobot_nilai' => 4.00, 'status' => 'lulus'],   // 2 SKS
                    ],
                ],
                [
                    'semester_id' => $sem2526Ganjil->id,
                    'ips' => 4.00,
                    'sks_diambil' => 12,
                    'sks_lulus' => 12,
                    'status' => 'selesai',
                    'grades' => [
                        ['course_id' => $coursesByCode['ILKOM202301'], 'nilai_huruf' => 'A', 'bobot_nilai' => 4.00, 'status' => 'lulus'],   // 3 SKS
                        ['course_id' => $coursesByCode['ILKOM202302'], 'nilai_huruf' => 'A', 'bobot_nilai' => 4.00, 'status' => 'lulus'],   // 3 SKS
                        ['course_id' => $coursesByCode['ILKOM202303'], 'nilai_huruf' => 'A', 'bobot_nilai' => 4.00, 'status' => 'lulus'],   // 3 SKS
                        ['course_id' => $coursesByCode['ILKOM202304'], 'nilai_huruf' => 'A', 'bobot_nilai' => 4.00, 'status' => 'lulus'],   // 3 SKS
                    ],
                ],
                [
                    'semester_id' => $sem2526Genap->id,
                    'ips' => 3.89,
                    'sks_diambil' => 9,
                    'sks_lulus' => 9,
                    'status' => 'selesai',
                    'grades' => [
                        ['course_id' => $mkWeb->id, 'nilai_huruf' => 'A', 'bobot_nilai' => 4.00, 'status' => 'lulus'],       // 3 SKS
                        ['course_id' => $mkKalkulus->id, 'nilai_huruf' => 'AB', 'bobot_nilai' => 3.50, 'status' => 'lulus'], // 2 SKS
                        ['course_id' => $mkKeamanan->id, 'nilai_huruf' => 'A', 'bobot_nilai' => 4.00, 'status' => 'lulus'],  // 4 SKS
                    ],
                ],
                [
                    'semester_id' => $sem2627Ganjil->id,
                    'ips' => null,
                    'sks_diambil' => 6,
                    'sks_lulus' => null,
                    'status' => 'berjalan',
                    'grades' => [
                        ['course_id' => $mkMl->id, 'nilai_huruf' => null, 'bobot_nilai' => null, 'status' => 'berjalan'],
                        ['course_id' => $mkCloud->id, 'nilai_huruf' => null, 'bobot_nilai' => null, 'status' => 'berjalan'],
                    ],
                ],
            ];

            foreach ($recordsData as $recordData) {
                $record = AcademicRecord::create([
                    'student_id' => $studentProfile->id,
                    'semester_id' => $recordData['semester_id'],
                    'ips' => $recordData['ips'],
                    'sks_diambil' => $recordData['sks_diambil'],
                    'sks_lulus' => $recordData['sks_lulus'],
                    'status' => $recordData['status'],
                ]);

                foreach ($recordData['grades'] as $grade) {
                    CourseGrade::create([
                        'academic_record_id' => $record->id,
                        'course_id' => $grade['course_id'],
                        'nilai_huruf' => $grade['nilai_huruf'],
                        'bobot_nilai' => $grade['bobot_nilai'],
                        'status' => $grade['status'],
                    ]);
                }
            }
        });
    }
}
