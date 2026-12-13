<?php

namespace Tests\Feature;

use App\Models\StudentProfile;
use App\Models\User;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

/**
 * Menguji endpoint Langkah 4 (Laporan Kendala, Pendampingan, Early Warning, Persetujuan Akses,
 * akses orang tua, Admin, dan Profil). DatabaseTransactions membatalkan semua perubahan setelah tiap tes,
 * sehingga aman dijalankan pada database lokal.
 */
class RemainingApiTest extends TestCase
{
    use DatabaseTransactions;

    private function loginAs(string $email): User
    {
        $user = User::where('email', $email)->firstOrFail();
        Sanctum::actingAs($user);

        return $user;
    }

    public function test_unauthenticated_requests_to_new_endpoints_return_401(): void
    {
        foreach ([
            ['GET', '/api/issue-categories'], ['GET', '/api/issues'], ['GET', '/api/mentoring/advisor'],
            ['GET', '/api/early-warnings'], ['GET', '/api/parent-consents'], ['GET', '/api/admin/dashboard'],
            ['GET', '/api/admin/students'], ['PUT', '/api/profile'], ['GET', '/api/lecturer/progress'],
        ] as [$method, $uri]) {
            $this->json($method, $uri)->assertStatus(401);
        }
    }

    public function test_new_endpoints_enforce_roles(): void
    {
        $this->loginAs('fatihah.azzahra@student.ac.id');
        $this->getJson('/api/issues')->assertStatus(403);
        $this->getJson('/api/early-warnings')->assertStatus(403);
        $this->getJson('/api/lecturer/progress')->assertStatus(403);
        $this->getJson('/api/admin/students')->assertStatus(403);
        $this->getJson('/api/admin/dashboard')->assertStatus(403);

        $this->loginAs('andi.wijaya@dosen.ac.id');
        $this->getJson('/api/issue-categories')->assertStatus(403);
        $this->getJson('/api/early-warnings/me')->assertStatus(403);
        $this->getJson('/api/parent-consents')->assertStatus(403);
        $this->getJson('/api/admin/students')->assertStatus(403);

        $this->loginAs('rina.kartika@gmail.com');
        $this->getJson('/api/issues')->assertStatus(403);
        $this->getJson('/api/mentoring/advisor')->assertStatus(403);
        $this->getJson('/api/admin/courses')->assertStatus(403);
    }

    public function test_student_laporan_kendala_flow(): void
    {
        $this->loginAs('fatihah.azzahra@student.ac.id');

        $categories = $this->getJson('/api/issue-categories')->assertOk()->json();
        $categories = $categories['data'] ?? $categories;
        $this->assertNotEmpty($categories);
        $first = $categories[0];
        $name = is_array($first) ? ($first['nama'] ?? $first['label'] ?? $first['name'] ?? reset($first)) : $first;

        $this->postJson('/api/issues', [
            'kategori' => $name,
            'judul' => 'Kendala uji otomatis',
            'deskripsi' => 'Ini adalah deskripsi kendala untuk pengujian otomatis aplikasi.',
        ])->assertCreated()->assertJsonPath('data.judul', 'Kendala uji otomatis');

        $mine = $this->getJson('/api/issues/me')->assertOk()->json('data');
        $this->assertContains('Kendala uji otomatis', array_column($mine, 'judul'));

        // Dosen wali melihat dan memperbarui laporan masuk.
        $this->loginAs('andi.wijaya@dosen.ac.id');
        $incoming = $this->getJson('/api/issues')->assertOk()->json('data');
        $this->assertNotEmpty($incoming);
        $target = collect($incoming)->firstWhere('judul', 'Kendala uji otomatis') ?? $incoming[0];
        $this->patchJson('/api/issues/' . $target['id'], ['status' => 'Diproses'])->assertOk();
    }

    public function test_student_pendampingan_flow(): void
    {
        $this->loginAs('fatihah.azzahra@student.ac.id');

        $this->getJson('/api/mentoring/advisor')->assertOk();
        $this->getJson('/api/mentoring/history')->assertOk();

        $created = $this->postJson('/api/mentoring/schedules', [
            'tanggal' => now()->addDays(3)->toDateString(),
            'jam' => '10.00',
            'topik' => 'Konsultasi uji otomatis',
            'via' => 'Tatap Muka',
        ])->assertCreated()->json('data');

        $list = $this->getJson('/api/mentoring/schedules')->assertOk()->json('data');
        $this->assertNotEmpty($list);

        $this->deleteJson('/api/mentoring/schedules/' . ($created['id'] ?? $list[0]['id']))->assertSuccessful();

        $this->loginAs('andi.wijaya@dosen.ac.id');
        $this->getJson('/api/mentoring/lecturer-schedules')->assertOk();
    }

    public function test_early_warning_for_lecturer_student_and_admin(): void
    {
        // Dosen wali yang memiliki peringatan pada data contoh.
        $this->loginAs('dosen.rina@demo.siaga');
        $rows = $this->getJson('/api/early-warnings')->assertOk()->json('data');
        $this->assertNotEmpty($rows);
        $this->assertEqualsCanonicalizing(
            ['id', 'nim', 'nama', 'kategori', 'prioritas', 'alasan', 'tanggal', 'status', 'rekomendasi'],
            array_keys($rows[0])
        );

        $id = $rows[0]['id'];
        $this->patchJson('/api/early-warnings/' . $id, ['status' => 'Diproses'])
            ->assertOk()->assertJsonPath('data.status', 'Diproses');
        $this->patchJson('/api/early-warnings/' . $id, ['status' => 'Selesai'])
            ->assertOk()->assertJsonPath('data.status', 'Selesai');
        $this->patchJson('/api/early-warnings/' . $id, ['status' => 'Ngawur'])->assertStatus(422);

        $this->loginAs('admin@demo.siaga');
        $this->getJson('/api/early-warnings')->assertOk();

        $this->loginAs('fatihah.azzahra@student.ac.id');
        $mine = $this->getJson('/api/early-warnings/me')->assertOk()->json('data');
        $this->assertIsArray($mine);
        foreach ($mine as $row) {
            $this->assertIsArray($row['rekomendasi']);
        }
    }

    public function test_lecturer_progress_chart_data(): void
    {
        $this->loginAs('andi.wijaya@dosen.ac.id');
        $data = $this->getJson('/api/lecturer/progress')->assertOk()->json('data');

        $this->assertEqualsCanonicalizing(['labels', 'rataIPK', 'aman', 'perhatian'], array_keys($data));
        $this->assertNotEmpty($data['labels']);
        $this->assertCount(count($data['labels']), $data['rataIPK']);
        $this->assertCount(count($data['labels']), $data['aman']);
        $this->assertCount(count($data['labels']), $data['perhatian']);
    }

    public function test_parent_consent_controls_what_parent_can_see(): void
    {
        $this->loginAs('fatihah.azzahra@student.ac.id');

        $items = $this->getJson('/api/parent-consents')->assertOk()->json('data');
        $this->assertCount(6, $items);

        // Izinkan semua, lalu orang tua dapat melihat data.
        $all = array_map(static fn (array $i): array => ['id' => $i['id'], 'allowed' => true], $items);
        $this->putJson('/api/parent-consents', ['items' => $all])->assertOk();

        $this->loginAs('rina.kartika@gmail.com');
        $this->getJson('/api/academic/semesters')->assertOk();
        $this->assertNotEmpty($this->getJson('/api/academic/semesters')->json('data'));

        // Cabut izin "IPK & IPS" (iz1 = ringkasan akademik) -> data riwayat semester kosong.
        $this->loginAs('fatihah.azzahra@student.ac.id');
        $revoked = array_map(static fn (array $i): array => ['id' => $i['id'], 'allowed' => $i['id'] !== 'iz1'], $items);
        $after = $this->putJson('/api/parent-consents', ['items' => $revoked])->assertOk()->json('data');
        $this->assertFalse(collect($after)->firstWhere('id', 'iz1')['allowed']);
        $this->assertTrue(collect($after)->firstWhere('id', 'iz2')['allowed']);

        $this->loginAs('rina.kartika@gmail.com');
        $this->assertSame([], $this->getJson('/api/academic/semesters')->assertOk()->json('data'));
    }

    public function test_admin_dashboard_shape(): void
    {
        $this->loginAs('admin@demo.siaga');
        $data = $this->getJson('/api/admin/dashboard')->assertOk()->json('data');

        $this->assertEqualsCanonicalizing(['aktivitasSistem', 'aktivitasTerbaru', 'statistikPengguna'], array_keys($data));
        $this->assertCount(7, $data['aktivitasSistem']);
        $this->assertEqualsCanonicalizing(['labels', 'mahasiswa', 'dosen', 'orangTua'], array_keys($data['statistikPengguna']));
        $this->assertCount(6, $data['statistikPengguna']['labels']);
    }

    public function test_admin_can_manage_students(): void
    {
        $this->loginAs('admin@demo.siaga');

        $list = $this->getJson('/api/admin/students')->assertOk()->json('data');
        $fatihah = collect($list)->firstWhere('nim', '2506499');
        $this->assertNotNull($fatihah);
        $this->assertEquals(3.9, (float) $fatihah['ipk']);

        $dosen = $fatihah['dosenWali'];

        $this->postJson('/api/admin/students', [
            'nim' => '9900001', 'nama' => 'Mahasiswa Uji', 'angkatan' => '2024',
            'prodi' => 'Ilmu Komputer', 'dosenWali' => $dosen,
        ])->assertCreated()->assertJsonPath('data.nim', '9900001');

        $this->postJson('/api/admin/students', [
            'nim' => '9900001', 'nama' => 'Dobel', 'angkatan' => '2024',
            'prodi' => 'Ilmu Komputer', 'dosenWali' => $dosen,
        ])->assertStatus(422);

        $this->postJson('/api/admin/students', [
            'nim' => '9900002', 'nama' => 'Prodi Salah', 'angkatan' => '2024',
            'prodi' => 'Teknik Informatika', 'dosenWali' => $dosen,
        ])->assertStatus(422);

        $this->putJson('/api/admin/students/9900001', [
            'nim' => '9900001', 'nama' => 'Mahasiswa Uji Ubah', 'angkatan' => '2023',
            'prodi' => 'Pendidikan Ilmu Komputer', 'dosenWali' => $dosen,
        ])->assertOk()->assertJsonPath('data.nama', 'Mahasiswa Uji Ubah')->assertJsonPath('data.angkatan', '2023');

        $this->deleteJson('/api/admin/students/9900001')->assertOk();
        $this->assertNull(StudentProfile::where('nim', '9900001')->first());
    }

    public function test_admin_can_manage_lecturers_parents_semesters_and_courses(): void
    {
        $this->loginAs('admin@demo.siaga');

        // Dosen
        $this->postJson('/api/admin/lecturers', [
            'nip' => '199001012020011999', 'nama' => 'Dr. Uji Coba, M.Kom.',
            'email' => 'uji.coba@dosen.ac.id', 'prodi' => 'Ilmu Komputer',
        ])->assertCreated()->assertJsonPath('data.mahasiswa', 0);
        $this->putJson('/api/admin/lecturers/199001012020011999', [
            'nip' => '199001012020011999', 'nama' => 'Dr. Uji Coba Baru, M.Kom.',
            'email' => 'uji.coba@dosen.ac.id', 'prodi' => 'Ilmu Komputer',
        ])->assertOk()->assertJsonPath('data.nama', 'Dr. Uji Coba Baru, M.Kom.');
        $this->deleteJson('/api/admin/lecturers/199001012020011999')->assertOk();

        // Orang tua
        $parent = $this->postJson('/api/admin/parents', [
            'nama' => 'Orang Tua Uji', 'email' => 'ortu.uji@gmail.com', 'anak' => 'Fatihah Az Zahra El Fahmy (2506499)',
        ])->assertCreated()->assertJsonPath('data.status', 'Terhubung')->json('data');
        $this->assertStringStartsWith('ORT-', $parent['id']);
        $this->postJson('/api/admin/parents', [
            'nama' => 'Tanpa Anak', 'email' => 'tanpa.anak@gmail.com', 'anak' => 'Tidak Ada (0000000)',
        ])->assertStatus(422);
        $this->deleteJson('/api/admin/parents/' . $parent['id'])->assertOk();

        // Semester
        $sem = $this->postJson('/api/admin/semesters', [
            'nama' => 'Semester Ganjil 2030/2031', 'mulai' => '7 Sep 2030', 'selesai' => '23 Jan 2031', 'status' => 'Aktif',
        ])->assertCreated()->assertJsonPath('data.mulai', '7 Sep 2030')->assertJsonPath('data.status', 'Aktif')->json('data');
        $this->postJson('/api/admin/semesters', [
            'nama' => 'Semester Ganjil 2030/2031', 'mulai' => '7 Sep 2030', 'selesai' => '23 Jan 2031', 'status' => 'Selesai',
        ])->assertStatus(422);
        $this->postJson('/api/admin/semesters', [
            'nama' => 'Semester Salah', 'mulai' => 'bukan tanggal', 'selesai' => '23 Jan 2031', 'status' => 'Selesai',
        ])->assertStatus(422);
        $this->putJson('/api/admin/semesters/' . $sem['id'], [
            'nama' => 'Semester Ganjil 2030/2031', 'mulai' => '8 Sep 2030', 'selesai' => '24 Jan 2031', 'status' => 'Selesai',
        ])->assertOk()->assertJsonPath('data.status', 'Selesai');
        $this->deleteJson('/api/admin/semesters/' . $sem['id'])->assertOk();

        // Mata kuliah
        $this->postJson('/api/admin/courses', [
            'kode' => 'UJI101', 'nama' => 'Mata Kuliah Uji', 'sks' => '3', 'semester' => '5', 'prodi' => 'Ilmu Komputer',
        ])->assertCreated()->assertJsonPath('data.sks', 3)->assertJsonPath('data.semester', 5);
        $this->putJson('/api/admin/courses/UJI101', [
            'kode' => 'UJI101', 'nama' => 'Mata Kuliah Uji Ubah', 'sks' => '4', 'semester' => '5', 'prodi' => 'Ilmu Komputer',
        ])->assertOk()->assertJsonPath('data.nama', 'Mata Kuliah Uji Ubah');
        $this->deleteJson('/api/admin/courses/UJI101')->assertOk();
        $this->getJson('/api/admin/courses')->assertOk();
        $this->getJson('/api/admin/semesters')->assertOk();
        $this->getJson('/api/admin/lecturers')->assertOk();
        $this->getJson('/api/admin/parents')->assertOk();
    }

    public function test_profile_update(): void
    {
        $user = $this->loginAs('fatihah.azzahra@student.ac.id');

        $this->putJson('/api/profile', [
            'name' => 'Fatihah Az Zahra El Fahmy',
            'email' => 'fatihah.azzahra@student.ac.id',
            'phone' => '0812-3456-7890',
        ])->assertOk()->assertJsonPath('user.phone', '0812-3456-7890');

        $this->putJson('/api/profile', ['email' => 'admin@demo.siaga'])->assertStatus(422);

        $this->assertSame($user->id, User::where('email', 'fatihah.azzahra@student.ac.id')->value('id'));
    }
}
