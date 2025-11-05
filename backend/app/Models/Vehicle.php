<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Vehicle extends Model
{
    use HasFactory;

    protected $fillable = [
        'brand',
        'model',
        'license_plate',
        'user_id',
    ];

    // Kapcsolat a fuvarozóval
    public function user()
    {
        return $this->belongsTo(User::class);
    }
}