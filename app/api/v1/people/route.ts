import { NextRequest, NextResponse } from "next/server";
import { authenticateRequest } from "@/lib/auth-middleware";
import { supabaseAdmin } from "@/lib/supabase";

/**
 * GET /api/v1/people
 * Lista todas las personas con paginación
 */
export async function GET(request: NextRequest) {
  try {
    const authResult = await authenticateRequest(request);

    if (!authResult.success) {
      return NextResponse.json(
        { error: authResult.error },
        { status: authResult.status }
      );
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const offset = (page - 1) * limit;

    const { count } = await supabaseAdmin
      .from("people")
      .select("*", { count: "exact", head: true });

    const { data: people, error } = await supabaseAdmin
      .from("people")
      .select("*")
      .range(offset, offset + limit - 1)
      .order("id", { ascending: true });

    if (error) {
      return NextResponse.json(
        { error: "Error al obtener people" },
        { status: 500 }
      );
    }

    const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";
    const totalPages = Math.ceil((count || 0) / limit);

    return NextResponse.json({
      count: count || 0,
      next:
        page < totalPages
          ? `${baseUrl}/api/v1/people?page=${page + 1}&limit=${limit}`
          : null,
      previous:
        page > 1
          ? `${baseUrl}/api/v1/people?page=${page - 1}&limit=${limit}`
          : null,
      results: people,
    });
  } catch (error) {
    console.error("Error en people API:", error);
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
