<?php

namespace App\Http\Controllers;

use App\Models\Habilidad;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class HabilidadController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(Habilidad::all());
    }

    public function store(Request $request): JsonResponse
    {
        $perfil = auth('api')->user()->perfil;

        if (!$perfil) {
            return response()->json(['message' => 'El usuario no tiene perfil asociado'], 404);
        }

        $validated = $request->validate([
            'nombre' => 'required|string|max:100',
        ]);

        $habilidad = Habilidad::create([
            'perfil_id' => $perfil->id,
            'nombre' => $validated['nombre'],
        ]);

        return response()->json($habilidad, 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $habilidad = Habilidad::find($id);

        if (!$habilidad) {
            return response()->json(['message' => 'Habilidad no encontrada'], 404);
        }

        $perfil = auth('api')->user()->perfil;
        if (!$perfil || (int) $habilidad->perfil_id !== (int) $perfil->id) {
            return response()->json(['message' => 'No autorizado para modificar esta habilidad'], 403);
        }

        $validated = $request->validate([
            'nombre' => 'required|string|max:100',
        ]);

        $habilidad->update($validated);

        return response()->json($habilidad);
    }

    public function destroy(int $id): JsonResponse
    {
        $habilidad = Habilidad::find($id);

        if (!$habilidad) {
            return response()->json(['message' => 'Habilidad no encontrada'], 404);
        }

        $perfil = auth('api')->user()->perfil;
        if (!$perfil || (int) $habilidad->perfil_id !== (int) $perfil->id) {
            return response()->json(['message' => 'No autorizado para eliminar esta habilidad'], 403);
        }

        $habilidad->delete();

        return response()->json(['message' => 'Habilidad eliminada correctamente']);
    }
}