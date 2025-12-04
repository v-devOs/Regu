import { NextRequest, NextResponse } from "next/server";
import { authenticateRequest } from "@/lib/auth-middleware";
import { supabaseAdmin } from "@/lib/supabase";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authResult = await authenticateRequest(request);
    if (!authResult.success) {
      return NextResponse.json(
        { error: authResult.error },
        { status: authResult.status }
      );
    }

    const { id } = await params;
    const { data: planet, error } = await supabaseAdmin
      .from("planets")
      .select("*")
      .eq("id", id)
      .single();

    if (error || !planet) {
      return NextResponse.json(
        { error: "Planeta no encontrado" },
        { status: 404 }
      );
    }

    return NextResponse.json(planet);
  } catch (error) {
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
