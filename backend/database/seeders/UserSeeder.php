<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use App\Models\Vehicle;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        // Admin felhasználó
        $admin = User::create([
            'name' => 'Admin User',
            'email' => 'admin@delivery.com',
            'password' => Hash::make('password123'),
            'role' => 'admin',
        ]);

        // Fuvarozó 1
        $driver1 = User::create([
            'name' => 'Kovács János',
            'email' => 'janos@delivery.com',
            'password' => Hash::make('password123'),
            'role' => 'driver',
        ]);

        Vehicle::create([
            'brand' => 'Ford',
            'model' => 'Transit',
            'license_plate' => 'ABC-123',
            'user_id' => $driver1->id,
        ]);

        // Fuvarozó 2
        $driver2 = User::create([
            'name' => 'Nagy Péter',
            'email' => 'peter@delivery.com',
            'password' => Hash::make('password123'),
            'role' => 'driver',
        ]);

        Vehicle::create([
            'brand' => 'Mercedes',
            'model' => 'Sprinter',
            'license_plate' => 'XYZ-789',
            'user_id' => $driver2->id,
        ]);
    }
}