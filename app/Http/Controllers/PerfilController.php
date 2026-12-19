<?php

namespace App\Http\Controllers;

use App\Models\Perfil;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PerfilController extends Controller
{
    public function index(): JsonResponse
    {
        $perfiles = Perfil::with(['user', 'cursos', 'habilidades', 'proyectos'])->get();

        return response()->json($perfiles);
    }

    public function show(int $id): JsonResponse
    {
        $perfil = Perfil::with(['user', 'cursos', 'habilidades', 'proyectos'])->find($id);

        if (!$perfil) {
            return response()->json(['message' => 'Perfil no encontrado'], 404);
        }

        return response()->json($perfil);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $perfil = Perfil::find($id);

        if (!$perfil) {
            return response()->json(['message' => 'Perfil no encontrado'], 404);
        }

        $user = auth('api')->user();
        if ((int) $perfil->user_id !== (int) $user->id) {
            return response()->json(['message' => 'No tienes permiso para editar este perfil'], 403);
        }

        $validated = $request->validate([
            'formacion_academica' => 'required|string|max:255',
        ]);

        $perfil->update($validated);

        return response()->json([
            'message' => 'Perfil actualizado correctamente',
            'perfil' => $perfil->load(['user', 'cursos', 'habilidades', 'proyectos']),
        ]);
    }
}