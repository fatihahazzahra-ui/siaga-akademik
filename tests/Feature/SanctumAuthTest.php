<?php

namespace Tests\Feature;

use Tests\TestCase;

class SanctumAuthTest extends TestCase
{
    private function spaHeaders(): array
    {
        return [
            'Accept' => 'application/json',
            'Origin' => 'http://localhost',
            'Referer' => 'http://localhost/',
        ];
    }

    public function test_unauthenticated_me_returns_401(): void
    {
        $this->withHeaders($this->spaHeaders())
            ->getJson('/api/me')
            ->assertStatus(401);
    }

    public function test_invalid_credentials_returns_422(): void
    {
        $this->withHeaders($this->spaHeaders())
            ->get('/sanctum/csrf-cookie')
            ->assertNoContent();

        $this->withHeaders($this->spaHeaders())
            ->postJson('/api/login', [
                'email' => 'fatihah.azzahra@student.ac.id',
                'password' => 'salah123',
            ])
            ->assertStatus(422);
    }

    public function test_fatihah_can_login_fetch_me_and_logout_with_sanctum_cookie(): void
    {
        $this->withHeaders($this->spaHeaders())
            ->get('/sanctum/csrf-cookie')
            ->assertNoContent();

        $loginRes = $this->withHeaders($this->spaHeaders())
            ->postJson('/api/login', [
                'email' => 'fatihah.azzahra@student.ac.id',
                'password' => 'password',
            ])
            ->assertOk()
            ->assertJsonPath('user.role', 'mahasiswa')
            ->assertJsonPath('user.nim', '2506499');

        $this->assertEquals(3.9, (float) $loginRes->json('user.ipk'));

        $meRes = $this->withHeaders($this->spaHeaders())
            ->getJson('/api/me')
            ->assertOk()
            ->assertJsonPath('email', 'fatihah.azzahra@student.ac.id')
            ->assertJsonPath('role', 'mahasiswa')
            ->assertJsonPath('nim', '2506499');

        $this->assertEquals(3.9, (float) $meRes->json('ipk'));

        $this->withHeaders($this->spaHeaders())
            ->getJson('/api/student/access-check')
            ->assertOk()
            ->assertJsonPath('role', 'mahasiswa');

        $this->withHeaders($this->spaHeaders())
            ->getJson('/api/lecturer/access-check')
            ->assertStatus(403);

        $this->withHeaders($this->spaHeaders())
            ->getJson('/api/admin/access-check')
            ->assertStatus(403);

        $this->withHeaders($this->spaHeaders())
            ->postJson('/api/logout')
            ->assertOk();

        $this->app['auth']->forgetGuards();

        $this->withHeaders($this->spaHeaders())
            ->getJson('/api/me')
            ->assertStatus(401);
    }

    public function test_all_roles_map_to_frontend_names_and_enforce_route_guards(): void
    {
        $cases = [
            ['email' => 'andi.wijaya@dosen.ac.id', 'role' => 'dosen', 'allowed' => '/api/lecturer/access-check', 'denied' => '/api/student/access-check'],
            ['email' => 'rina.kartika@gmail.com', 'role' => 'orangtua', 'allowed' => '/api/parent/access-check', 'denied' => '/api/admin/access-check'],
            ['email' => 'admin@demo.siaga', 'role' => 'admin', 'allowed' => '/api/admin/access-check', 'denied' => '/api/parent/access-check'],
        ];

        foreach ($cases as $case) {
            // Mulai dari aplikasi segar tiap peran, seperti browser baru yang login.
            $this->refreshApplication();

            $this->withHeaders($this->spaHeaders())
                ->get('/sanctum/csrf-cookie')
                ->assertNoContent();

            $this->withHeaders($this->spaHeaders())
                ->postJson('/api/login', [
                    'email' => $case['email'],
                    'password' => 'password',
                ])
                ->assertOk()
                ->assertJsonPath('user.role', $case['role']);

            $this->withHeaders($this->spaHeaders())
                ->getJson('/api/me')
                ->assertOk()
                ->assertJsonPath('role', $case['role']);

            $this->withHeaders($this->spaHeaders())
                ->getJson($case['allowed'])
                ->assertOk()
                ->assertJsonPath('role', $case['role']);

            $this->withHeaders($this->spaHeaders())
                ->getJson($case['denied'])
                ->assertStatus(403);

            $this->withHeaders($this->spaHeaders())
                ->postJson('/api/logout')
                ->assertOk();

            $this->app['auth']->forgetGuards();
        }
    }
}
