<?php

namespace Database\Factories;

use App\Models\Vehicle;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class VehicleFactory extends Factory
{
    protected $model = Vehicle::class;

    public function definition(): array
    {
        return [
            'brand' => fake()->randomElement(['Ford', 'Mercedes', 'Volkswagen', 'Renault', 'Peugeot']),
            'model' => fake()->randomElement(['Transit', 'Sprinter', 'Crafter', 'Master', 'Boxer']),
            'license_plate' => strtoupper(fake()->bothify('???-###')),
            'user_id' => User::factory(),
        ];
    }
}