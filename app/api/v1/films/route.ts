import { NextRequest, NextResponse } from "next/server";
import { authenticateRequest } from "@/lib/auth-middleware";
import { supabaseAdmin } from "@/lib/supabase";

/**
 * GET /api/v1/films
 * Lista todas las películas con paginación
 */
export async function GET(request: NextRequest) {
  try {
    // Autenticar request
    const authResult = await authenticateRequest(request);

    if (!authResult.success) {
      return NextResponse.json(
        { error: authResult.error },
        { status: authResult.status }
      );
    }

    // Obtener parámetros de paginación
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const offset = (page - 1) * limit;

    // Obtener total de registros
    const { count } = await supabaseAdmin
      .from("films")
      .select("*", { count: "exact", head: true });

    // Obtener registros paginados
    const { data: films, error } = await supabaseAdmin
      .from("films")
      .select("*")
      .range(offset, offset + limit - 1)
      .order("episode_id", { ascending: true });

    if (error) {
      console.error("Error al obtener films:", error);
      return NextResponse.json(
        { error: "Error al obtener las películas" },
        { status: 500 }
      );
    }

    const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";
    const totalPages = Math.ceil((count || 0) / limit);

    return NextResponse.json({
      count: count || 0,
      next:
        page < totalPages
          ? `${baseUrl}/api/v1/films?page=${page + 1}&limit=${limit}`
          : null,
      previous:
        page > 1
          ? `${baseUrl}/api/v1/films?page=${page - 1}&limit=${limit}`
          : null,
      results: films,
    });
  } catch (error) {
    console.error("Error en films API:", error);
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
