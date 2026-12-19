<?php

namespace Database\Seeders;

use App\Models\Curso;
use App\Models\Habilidad;
use App\Models\Perfil;
use App\Models\Proyecto;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $formacionGeneral = 'Estudiante de Ingeniería Civil Informática';
        $habilidadesPermitidas = ['Python', 'C', 'Java', 'PHP', 'Laravel'];

        // --- INTEGRANTE 1: DANIEL RIQUELME ---
        $daniel = User::create([
            'name' => 'Daniel Riquelme',
            'email' => 'danielriquelme@alumnos.upla.cl',
            'password' => Hash::make('Daniel123'),
        ]);

        $perfilDaniel = Perfil::create([
            'user_id' => $daniel->id,
            'formacion_academica' => $formacionGeneral,
        ]);

        $this->sembrarDatosIntegrante($perfilDaniel->id, $habilidadesPermitidas);

        // --- INTEGRANTE 2: PAMELA NÚÑEZ ---
        $pamela = User::create([
            'name' => 'Pamela Núñez',
            'email' => 'pamelanunez@alumnos.upla.cl',
            'password' => Hash::make('Pamela123'),
        ]);

        $perfilPamela = Perfil::create([
            'user_id' => $pamela->id,
            'formacion_academica' => $formacionGeneral,
        ]);

        $this->sembrarDatosIntegrante($perfilPamela->id, $habilidadesPermitidas);
    }

    private function sembrarDatosIntegrante(int $perfilId, array $habilidadesPermitidas): void
    {
        foreach ($habilidadesPermitidas as $nombre) {
            Habilidad::create([
                'perfil_id' => $perfilId,
                'nombre' => $nombre,
            ]);
        }

        Curso::insert([
            [
                'perfil_id' => $perfilId,
                'nombre' => '1er y 2do Semestre Completos (UPLA)',
                'institucion' => 'Universidad de Playa Ancha',
                'anio' => 2024,
            ],
            [
                'perfil_id' => $perfilId,
                'nombre' => '3er Semestre Completo y Mitad del 4to Semestre',
                'institucion' => 'Universidad de Playa Ancha',
                'anio' => 2025,
            ],
            [
                'perfil_id' => $perfilId,
                'nombre' => 'Idioma Inglés y Fundamentos (JavaScript / PSeInt)',
                'institucion' => 'Formación Complementaria',
                'anio' => 2025,
            ],
        ]);

        Proyecto::insert([
            [
                'perfil_id' => $perfilId,
                'titulo' => 'Laravel Sitio Web',
                'descripcion' => 'Aplicación web desarrollada con Laravel.',
            ],
            [
                'perfil_id' => $perfilId,
                'titulo' => 'Laravel API',
                'descripcion' => 'API REST desarrollada con Laravel y autenticación JWT.',
            ],
            [
                'perfil_id' => $perfilId,
                'titulo' => 'Proyecto de Bachiller',
                'descripcion' => 'Proyecto académico de bachillerato en informática.',
            ],
        ]);
    }
}