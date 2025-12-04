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
    const { data: species, error } = await supabaseAdmin
      .from("species")
      .select("*")
      .eq("id", id)
      .single();

    if (error || !species) {
      return NextResponse.json(
        { error: "Especie no encontrada" },
        { status: 404 }
      );
    }

    return NextResponse.json(species);
  } catch (error) {
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
