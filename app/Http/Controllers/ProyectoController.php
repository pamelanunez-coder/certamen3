<?php

namespace App\Http\Controllers;

use App\Models\Proyecto;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProyectoController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(Proyecto::all());
    }

    public function store(Request $request): JsonResponse
    {
        $perfil = auth('api')->user()->perfil;

        if (!$perfil) {
            return response()->json(['message' => 'El usuario no tiene perfil asociado'], 404);
        }

        $cantidadActual = Proyecto::where('perfil_id', $perfil->id)->count();
        if ($cantidadActual >= 2) {
            return response()->json([
                'message' => 'Solo se permiten máximo 2 proyectos por persona',
            ], 422);
        }

        $validated = $request->validate([
            'titulo' => 'required|string|max:150',
            'descripcion' => 'required|string',
        ]);

        $proyecto = Proyecto::create([
            'perfil_id' => $perfil->id,
            'titulo' => $validated['titulo'],
            'descripcion' => $validated['descripcion'],
        ]);

        return response()->json($proyecto, 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $proyecto = Proyecto::find($id);

        if (!$proyecto) {
            return response()->json(['message' => 'Proyecto no encontrado'], 404);
        }

        $perfil = auth('api')->user()->perfil;
        if (!$perfil || (int) $proyecto->perfil_id !== (int) $perfil->id) {
            return response()->json(['message' => 'No autorizado para modificar este proyecto'], 403);
        }

        $validated = $request->validate([
            'titulo' => 'sometimes|required|string|max:150',
            'descripcion' => 'sometimes|required|string',
        ]);

        $proyecto->update($validated);

        return response()->json($proyecto);
    }

    public function destroy(int $id): JsonResponse
    {
        $proyecto = Proyecto::find($id);

        if (!$proyecto) {
            return response()->json(['message' => 'Proyecto no encontrado'], 404);
        }

        $perfil = auth('api')->user()->perfil;
        if (!$perfil || (int) $proyecto->perfil_id !== (int) $perfil->id) {
            return response()->json(['message' => 'No autorizado para eliminar este proyecto'], 403);
        }

        $proyecto->delete();

        return response()->json(['message' => 'Proyecto eliminado correctamente']);
    }
}