import { NextRequest, NextResponse } from "next/server";
import { authenticateRequest } from "@/lib/auth-middleware";
import { supabaseAdmin } from "@/lib/supabase";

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
      .from("starships")
      .select("*", { count: "exact", head: true });
    const { data: starships, error } = await supabaseAdmin
      .from("starships")
      .select("*")
      .range(offset, offset + limit - 1)
      .order("id", { ascending: true });

    if (error) {
      return NextResponse.json(
        { error: "Error al obtener starships" },
        { status: 500 }
      );
    }

    const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";
    const totalPages = Math.ceil((count || 0) / limit);

    return NextResponse.json({
      count: count || 0,
      next:
        page < totalPages
          ? `${baseUrl}/api/v1/starships?page=${page + 1}&limit=${limit}`
          : null,
      previous:
        page > 1
          ? `${baseUrl}/api/v1/starships?page=${page - 1}&limit=${limit}`
          : null,
      results: starships,
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
