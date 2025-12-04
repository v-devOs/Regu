import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import bcrypt from "bcryptjs";
import { generateToken } from "@/lib/jwt";

/**
 * POST /api/auth/login
 * Inicia sesión y genera un token de acceso
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password } = body;

    // Validaciones
    if (!email || !password) {
      return NextResponse.json(
        { error: "Email y contraseña son requeridos" },
        { status: 400 }
      );
    }

    // Buscar usuario
    const { data: user, error: userError } = await supabaseAdmin
      .from("users")
      .select("*")
      .eq("email", email)
      .single();

    if (userError || !user) {
      return NextResponse.json(
        { error: "Credenciales inválidas" },
        { status: 401 }
      );
    }

    // Verificar contraseña
    const passwordMatch = await bcrypt.compare(password, user.password_hash);

    if (!passwordMatch) {
      return NextResponse.json(
        { error: "Credenciales inválidas" },
        { status: 401 }
      );
    }

    // Generar JWT token
    const token = generateToken(
      {
        userId: user.id,
        email: user.email,
        role: user.role,
      },
      "24h" // Token válido por 24 horas
    );

    // Guardar token en la base de datos
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 24);

    const { data: tokenData, error: tokenError } = await supabaseAdmin
      .from("api_tokens")
      .insert({
        user_id: user.id,
        token: token,
        request_count: 0,
        request_limit: 100, // Límite de 100 peticiones por token
        expires_at: expiresAt.toISOString(),
        created_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (tokenError) {
      console.error("Error al crear token:", tokenError);
      return NextResponse.json(
        { error: "Error al generar el token" },
        { status: 500 }
      );
    }

    // Actualizar último acceso
    await supabaseAdmin
      .from("users")
      .update({ last_access: new Date().toISOString() })
      .eq("id", user.id);

    // Retornar token y datos del usuario
    const { password_hash, ...userWithoutPassword } = user;

    return NextResponse.json({
      message: "Login exitoso",
      token: token,
      user: userWithoutPassword,
      tokenInfo: {
        expiresAt: expiresAt.toISOString(),
        requestLimit: 100,
        requestCount: 0,
      },
    });
  } catch (error) {
    console.error("Error en login:", error);
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
