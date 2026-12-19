<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Perfil extends Model
{
    protected $table = 'perfiles';
    public $timestamps = false;

    protected $fillable = [
        'user_id',
        'formacion_academica',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function cursos(): HasMany
    {
        return $this->hasMany(Curso::class, 'perfil_id');
    }

    public function habilidades(): HasMany
    {
        return $this->hasMany(Habilidad::class, 'perfil_id');
    }

    public function proyectos(): HasMany
    {
        return $this->hasMany(Proyecto::class, 'perfil_id');
    }
}