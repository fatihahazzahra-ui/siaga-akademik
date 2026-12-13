<?php

namespace Tests\Feature;

use App\Models\User;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AcademicApiTest extends TestCase
{
    public function test_unauthenticated_academic_and_monitoring_endpoints_return_401(): void
    {
        $endpoints = [
            ['GET', '/api/academic/semesters'],
            ['GET', '/api/academic/courses'],
            ['GET', '/api/academic/assignments'],
            ['GET', '/api/lecturer/students'],
            ['GET', '/api/notifications'],
            ['PATCH', '/api/notifications/1/read'],
            ['POST', '/api/notifications/read-all'],
        ];

        foreach ($endpoints as [$method, $uri]) {
            $this->json($method, $uri)->assertStatus(401);
        }
    }

    public function test_role_authorization_is_enforced_on_academic_and_lecturer_endpoints(): void
    {
        $lecturer = User::where('email', 'andi.wijaya@dosen.ac.id')->firstOrFail();
        $parent = User::where('email', 'rina.kartika@gmail.com')->firstOrFail();
        $admin = User::where('email', 'admin@demo.siaga')->firstOrFail();
        $student = User::where('email', 'fatihah.azzahra@student.ac.id')->firstOrFail();

        // Dosen & admin tidak boleh membuka endpoint akademik mahasiswa.
        foreach ([$lecturer, $admin] as $nonStudent) {
            Sanctum::actingAs($nonStudent);
            $this->getJson('/api/academic/semesters')->assertStatus(403);
            $this->getJson('/api/academic/courses')->assertStatus(403);
            $this->getJson('/api/academic/assignments')->assertStatus(403);
        }

        // Orang tua boleh membuka data akademik anaknya (dibatasi persetujuan akses).
        Sanctum::actingAs($parent);
        $this->getJson('/api/academic/semesters')->assertOk();
        $this->getJson('/api/academic/courses')->assertOk();
        $this->getJson('/api/academic/assignments')->assertOk();

        foreach ([$student, $parent] as $nonAdvisor) {
            Sanctum::actingAs($nonAdvisor);
            $this->getJson('/api/lecturer/students')->assertStatus(403);
        }
    }

    public function test_fatihah_dashboard_and_monitoring_endpoints_return_expected_shape_and_calculated_ipk(): void
    {
        $fatihah = User::where('email', 'fatihah.azzahra@student.ac.id')->firstOrFail();
        Sanctum::actingAs($fatihah);

        // /api/me -> IPK 3.90, IPS 3.89 (semester 2025/2026 Genap)
        $me = $this->getJson('/api/me')
            ->assertOk()
            ->assertJsonPath('nim', '2506499')
            ->assertJsonPath('role', 'mahasiswa')
            ->assertJsonPath('status', 'Aman');

        $this->assertEquals(3.9, (float) $me->json('ipk'));
        $this->assertEquals(3.89, (float) $me->json('ips'));

        // /api/academic/semesters -> 5 semester kronologis dengan IPK kumulatif akhir 3.90
        $semRes = $this->getJson('/api/academic/semesters')
            ->assertOk()
            ->assertJsonCount(5, 'data');

        $semesters = $semRes->json('data');
        $this->assertSame(['semester', 'ips', 'ipk', 'sks', 'status'], array_keys($semesters[0]));
        $this->assertSame('2024/2025 Ganjil', $semesters[0]['semester']);
        $this->assertEquals(3.85, $semesters[0]['ips']);
        $this->assertEquals(3.85, $semesters[0]['ipk']);
        $this->assertSame('Selesai', $semesters[0]['status']);

        $this->assertSame('2025/2026 Genap', $semesters[3]['semester']);
        $this->assertEquals(3.89, $semesters[3]['ips']);
        $this->assertEquals(3.9, $semesters[3]['ipk']);

        $this->assertSame('2026/2027 Ganjil', $semesters[4]['semester']);
        $this->assertNull($semesters[4]['ips']);
        $this->assertEquals(3.9, $semesters[4]['ipk']);
        $this->assertSame('Berjalan', $semesters[4]['status']);

        // /api/academic/courses default -> semester berjalan (2026/2027 Ganjil)
        $activeCoursesRes = $this->getJson('/api/academic/courses')
            ->assertOk()
            ->assertJsonCount(2, 'data');

        $activeCourses = $activeCoursesRes->json('data');
        $this->assertSame(
            ['kode', 'nama', 'sks', 'nilai', 'bobot', 'kehadiran', 'dosen', 'status'],
            array_keys($activeCourses[0])
        );
        $this->assertSame('ILKOM202501', $activeCourses[0]['kode']);
        $this->assertSame('Berjalan', $activeCourses[0]['status']);

        // /api/academic/courses?semester=2025/2026 Genap -> 3 mata kuliah bernilai
        $completedCoursesRes = $this->getJson('/api/academic/courses?semester=' . urlencode('2025/2026 Genap'))
            ->assertOk()
            ->assertJsonCount(3, 'data');

        $completedCourses = $completedCoursesRes->json('data');
        $this->assertSame('ILKOM202403', $completedCourses[0]['kode']);
        $this->assertSame('A', $completedCourses[0]['nilai']);
        $this->assertEquals(4.0, $completedCourses[0]['bobot']);
        $this->assertSame('Lulus', $completedCourses[0]['status']);

        // /api/academic/assignments
        $this->getJson('/api/academic/assignments')
            ->assertOk()
            ->assertJsonStructure(['data']);

        // /api/notifications
        $this->getJson('/api/notifications')
            ->assertOk()
            ->assertJsonStructure(['data' => ['mahasiswa']]);
    }

    public function test_student_with_attendance_and_assignments_returns_exact_mock_shape(): void
    {
        $andi = User::where('email', 'mahasiswa.andi@demo.siaga')->firstOrFail();
        Sanctum::actingAs($andi);

        $coursesRes = $this->getJson('/api/academic/courses')
            ->assertOk();
        $courses = $coursesRes->json('data');
        $this->assertNotEmpty($courses);
        $this->assertSame(
            ['kode', 'nama', 'sks', 'nilai', 'bobot', 'kehadiran', 'dosen', 'status'],
            array_keys($courses[0])
        );

        $tugasRes = $this->getJson('/api/academic/assignments')
            ->assertOk();
        $tugas = $tugasRes->json('data');
        $this->assertCount(6, $tugas);
        $this->assertSame(
            ['id', 'judul', 'mk', 'deadline', 'sisaHari', 'status', 'prioritas'],
            array_keys($tugas[0])
        );
    }

    public function test_lecturer_and_admin_can_fetch_supervised_students_with_calculated_ipk(): void
    {
        $advisor = User::where('email', 'andi.wijaya@dosen.ac.id')->firstOrFail();
        Sanctum::actingAs($advisor);

        $lecturerRes = $this->getJson('/api/lecturer/students')
            ->assertOk()
            ->assertJsonCount(1, 'data');

        $rows = $lecturerRes->json('data');
        $this->assertSame(['nim', 'nama', 'ipk', 'sks', 'kehadiran', 'status', 'angkatan'], array_keys($rows[0]));
        $this->assertSame('2506499', $rows[0]['nim']);
        $this->assertEquals(3.9, $rows[0]['ipk']);
        $this->assertSame('6/24', $rows[0]['sks']);
        $this->assertSame('Aman', $rows[0]['status']);

        $admin = User::where('email', 'admin@demo.siaga')->firstOrFail();
        Sanctum::actingAs($admin);

        $this->getJson('/api/lecturer/students')
            ->assertOk()
            ->assertJsonCount(13, 'data');
    }
}
