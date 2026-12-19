<?php

namespace App\Http\Controllers;

use App\Models\Curso;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CursoController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(Curso::all());
    }

    public function store(Request $request): JsonResponse
    {
        $perfil = auth('api')->user()->perfil;

        if (!$perfil) {
            return response()->json(['message' => 'El usuario no tiene perfil asociado'], 404);
        }

        $validated = $request->validate([
            'nombre' => 'required|string|max:150',
            'institucion' => 'required|string|max:150',
            'anio' => 'required|integer|min:1950|max:2100',
        ]);

        $curso = Curso::create([
            'perfil_id' => $perfil->id,
            'nombre' => $validated['nombre'],
            'institucion' => $validated['institucion'],
            'anio' => $validated['anio'],
        ]);

        return response()->json($curso, 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $curso = Curso::find($id);

        if (!$curso) {
            return response()->json(['message' => 'Curso no encontrado'], 404);
        }

        $perfil = auth('api')->user()->perfil;
        if (!$perfil || (int) $curso->perfil_id !== (int) $perfil->id) {
            return response()->json(['message' => 'No autorizado para modificar este curso'], 403);
        }

        $validated = $request->validate([
            'nombre' => 'sometimes|required|string|max:150',
            'institucion' => 'sometimes|required|string|max:150',
            'anio' => 'sometimes|required|integer|min:1950|max:2100',
        ]);

        $curso->update($validated);

        return response()->json($curso);
    }

    public function destroy(int $id): JsonResponse
    {
        $curso = Curso::find($id);

        if (!$curso) {
            return response()->json(['message' => 'Curso no encontrado'], 404);
        }

        $perfil = auth('api')->user()->perfil;
        if (!$perfil || (int) $curso->perfil_id !== (int) $perfil->id) {
            return response()->json(['message' => 'No autorizado para eliminar este curso'], 403);
        }

        $curso->delete();

        return response()->json(['message' => 'Curso eliminado correctamente']);
    }
}