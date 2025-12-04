import { NextRequest, NextResponse } from "next/server";
import { authenticateRequest, requireAdmin } from "@/lib/auth-middleware";
import { swapiClient } from "@/lib/swapi-client";

/**
 * POST /api/sync
 * Sincroniza datos de SWAPI a la base de datos
 * Requiere autenticación y permisos de administrador
 */
export async function POST(request: NextRequest) {
  try {
    // Autenticar request
    const authResult = await authenticateRequest(request);

    if (!authResult.success) {
      return NextResponse.json(
        { error: authResult.error },
        { status: authResult.status }
      );
    }

    // Verificar que sea administrador
    if (!requireAdmin(authResult.data)) {
      return NextResponse.json(
        { error: "Acceso denegado. Se requieren permisos de administrador" },
        { status: 403 }
      );
    }

    // Obtener parámetros opcionales
    const body = await request.json().catch(() => ({}));
    const { resources = "all" } = body;

    let results: Record<string, number>;

    if (resources === "all") {
      // Sincronizar todos los recursos
      results = await swapiClient.syncAll();
    } else {
      // Sincronizar recursos específicos
      results = {} as Record<string, number>;
      if (resources.includes("films")) {
        results["films"] = await swapiClient.syncFilms();
      }
      if (resources.includes("people")) {
        results["people"] = await swapiClient.syncPeople();
      }
      if (resources.includes("planets")) {
        results["planets"] = await swapiClient.syncPlanets();
      }
      if (resources.includes("species")) {
        results["species"] = await swapiClient.syncSpecies();
      }
      if (resources.includes("starships")) {
        results["starships"] = await swapiClient.syncStarships();
      }
      if (resources.includes("vehicles")) {
        results["vehicles"] = await swapiClient.syncVehicles();
      }
    }

    return NextResponse.json({
      message: "Sincronización completada exitosamente",
      results,
    });
  } catch (error) {
    console.error("Error en sincronización:", error);
    return NextResponse.json(
      { error: "Error al sincronizar datos" },
      { status: 500 }
    );
  }
}
