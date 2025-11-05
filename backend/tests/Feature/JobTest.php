<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;
use App\Models\User;
use App\Models\Job;
use App\Models\Vehicle;
use PHPUnit\Framework\Attributes\Test;

class JobTest extends TestCase
{
    use RefreshDatabase;

    #[Test]
    public function admin_can_create_job()
{
    $admin = User::factory()->create(['role' => 'admin']);
    $driver = User::factory()->create(['role' => 'driver']);
    
    Vehicle::factory()->create(['user_id' => $driver->id]);

    $token = $admin->createToken('test-token')->plainTextToken;

    $response = $this->withHeaders([
        'Authorization' => 'Bearer ' . $token,
    ])->postJson('/api/jobs', [
        'pickup_address' => 'Budapest, Váci utca 10.',
        'delivery_address' => 'Debrecen, Piac utca 25.',
        'recipient_name' => 'Szabó Mária',
        'recipient_phone' => '+36301234567',
        'user_id' => $driver->id,
    ]);


    $response->assertStatus(201);

    $this->assertDatabaseHas('delivery_jobs', [
        'pickup_address' => 'Budapest, Váci utca 10.',
        'recipient_name' => 'Szabó Mária',
    ]);
}

    #[Test]
    public function driver_cannot_create_job()
    {
        $driver = User::factory()->create(['role' => 'driver']);
        $token = $driver->createToken('test-token')->plainTextToken;

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
        ])->postJson('/api/jobs', [
            'pickup_address' => 'Budapest, Váci utca 10.',
            'delivery_address' => 'Debrecen, Piac utca 25.',
            'recipient_name' => 'Szabó Mária',
            'recipient_phone' => '+36301234567',
        ]);

        $response->assertStatus(403);
    }

    #[Test]
    public function admin_can_update_job()
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $job = Job::factory()->create();

        $token = $admin->createToken('test-token')->plainTextToken;

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
        ])->putJson("/api/jobs/{$job->id}", [
            'recipient_name' => 'Nagy Péter',
        ]);

        $response->assertStatus(200);
        
        $this->assertDatabaseHas('delivery_jobs', [
            'id' => $job->id,
            'recipient_name' => 'Nagy Péter',
        ]);
    }

    #[Test]
    public function admin_can_delete_job()
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $job = Job::factory()->create();

        $token = $admin->createToken('test-token')->plainTextToken;

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
        ])->deleteJson("/api/jobs/{$job->id}");

        $response->assertStatus(200);
        
        $this->assertDatabaseMissing('delivery_jobs', [
            'id' => $job->id,
        ]);
    }

    #[Test]
    public function driver_can_update_own_job_status()
    {
        $driver = User::factory()->create(['role' => 'driver']);
        $job = Job::factory()->create([
            'user_id' => $driver->id,
            'status' => 'assigned'
        ]);

        $token = $driver->createToken('test-token')->plainTextToken;

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
        ])->patchJson("/api/jobs/{$job->id}/status", [
            'status' => 'in_progress',
        ]);

        $response->assertStatus(200);
        
        $this->assertDatabaseHas('delivery_jobs', [
            'id' => $job->id,
            'status' => 'in_progress',
        ]);
    }

    #[Test]
    public function driver_cannot_update_other_driver_job_status()
    {
        $driver1 = User::factory()->create(['role' => 'driver']);
        $driver2 = User::factory()->create(['role' => 'driver']);
        
        $job = Job::factory()->create([
            'user_id' => $driver1->id,
            'status' => 'assigned'
        ]);

        $token = $driver2->createToken('test-token')->plainTextToken;

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
        ])->patchJson("/api/jobs/{$job->id}/status", [
            'status' => 'in_progress',
        ]);

        $response->assertStatus(403);
    }

    #[Test]
    public function driver_can_only_see_own_jobs()
    {
        $driver1 = User::factory()->create(['role' => 'driver']);
        $driver2 = User::factory()->create(['role' => 'driver']);

        Job::factory()->create(['user_id' => $driver1->id]);
        Job::factory()->create(['user_id' => $driver1->id]);
        Job::factory()->create(['user_id' => $driver2->id]);

        $token = $driver1->createToken('test-token')->plainTextToken;

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
        ])->getJson('/api/jobs');

        $response->assertStatus(200)
                 ->assertJsonCount(2);
    }

    #[Test]
    public function admin_can_see_all_jobs()
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $driver1 = User::factory()->create(['role' => 'driver']);
        $driver2 = User::factory()->create(['role' => 'driver']);

        Job::factory()->create(['user_id' => $driver1->id]);
        Job::factory()->create(['user_id' => $driver2->id]);
        Job::factory()->create(['user_id' => $driver1->id]);

        $token = $admin->createToken('test-token')->plainTextToken;

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
        ])->getJson('/api/jobs');

        $response->assertStatus(200)
                 ->assertJsonCount(3);
    }
}