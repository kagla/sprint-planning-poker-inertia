<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Room extends Model
{
    protected $fillable = ['code', 'name', 'created_by', 'status'];

    public function participants(): HasMany
    {
        return $this->hasMany(Participant::class);
    }

    public function stories(): HasMany
    {
        return $this->hasMany(Story::class);
    }
}
