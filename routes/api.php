<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\CursoController;
use App\Http\Controllers\HabilidadController;
use App\Http\Controllers\PerfilController;
use App\Http\Controllers\ProyectoController;
use Illuminate\Support\Facades\Route;

// --- RUTAS PÚBLICAS ---
Route::post('/login', [AuthController::class, 'login']);

Route::get('/perfiles', [PerfilController::class, 'index']);
Route::get('/perfiles/{id}', [PerfilController::class, 'show']);

Route::get('/cursos', [CursoController::class, 'index']);
Route::get('/habilidades', [HabilidadController::class, 'index']);
Route::get('/proyectos', [ProyectoController::class, 'index']);

// --- RUTAS PROTEGIDAS CON JWT ---
Route::middleware('auth:api')->group(function () {
    // Autenticación
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);

    // Perfil propio
    Route::put('/perfiles/{id}', [PerfilController::class, 'update']);

    // CRUD Cursos
    Route::post('/cursos', [CursoController::class, 'store']);
    Route::put('/cursos/{id}', [CursoController::class, 'update']);
    Route::delete('/cursos/{id}', [CursoController::class, 'destroy']);

    // CRUD Habilidades
    Route::post('/habilidades', [HabilidadController::class, 'store']);
    Route::put('/habilidades/{id}', [HabilidadController::class, 'update']);
    Route::delete('/habilidades/{id}', [HabilidadController::class, 'destroy']);

    // CRUD Proyectos (con límite de 2 por perfil)
    Route::post('/proyectos', [ProyectoController::class, 'store']);
    Route::put('/proyectos/{id}', [ProyectoController::class, 'update']);
    Route::delete('/proyectos/{id}', [ProyectoController::class, 'destroy']);
});