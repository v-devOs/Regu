import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { extractTokenFromHeader, verifyToken } from "@/lib/jwt";

export interface AuthenticatedRequest {
  user: {
    userId: string;
    email: string;
    role: string;
  };
  token: {
    tokenId: string;
    requestCount: number;
    requestLimit: number;
  };
}

/**
 * Middleware para proteger rutas de API
 * Verifica el token JWT y los límites de peticiones
 */
export async function authenticateRequest(
  request: Request
): Promise<
  | { success: true; data: AuthenticatedRequest }
  | { success: false; error: string; status: number }
> {
  try {
    // Extraer token del header
    const authorization = request.headers.get("Authorization");
    const token = extractTokenFromHeader(authorization || "");

    if (!token) {
      return {
        success: false,
        error: "Token no proporcionado",
        status: 401,
      };
    }

    // Verificar JWT
    let decoded;
    try {
      decoded = verifyToken(token);
    } catch (error) {
      return {
        success: false,
        error: "Token inválido o expirado",
        status: 401,
      };
    }

    // Verificar token en la base de datos
    const { data: tokenData, error: tokenError } = await supabaseAdmin
      .from("api_tokens")
      .select("*")
      .eq("token", token)
      .single();

    if (tokenError || !tokenData) {
      return {
        success: false,
        error: "Token no encontrado en la base de datos",
        status: 401,
      };
    }

    // Verificar expiración
    if (new Date(tokenData.expires_at) < new Date()) {
      return {
        success: false,
        error: "Token expirado",
        status: 401,
      };
    }

    // Verificar límite de peticiones
    if (tokenData.request_count >= tokenData.request_limit) {
      return {
        success: false,
        error: "Límite de peticiones alcanzado",
        status: 429,
      };
    }

    // Incrementar contador de peticiones
    await supabaseAdmin
      .from("api_tokens")
      .update({ request_count: tokenData.request_count + 1 })
      .eq("id", tokenData.id);

    // Actualizar último acceso del usuario
    await supabaseAdmin
      .from("users")
      .update({ last_access: new Date().toISOString() })
      .eq("id", decoded.userId);

    return {
      success: true,
      data: {
        user: {
          userId: decoded.userId,
          email: decoded.email,
          role: decoded.role,
        },
        token: {
          tokenId: tokenData.id,
          requestCount: tokenData.request_count + 1,
          requestLimit: tokenData.request_limit,
        },
      },
    };
  } catch (error) {
    console.error("Error en autenticación:", error);
    return {
      success: false,
      error: "Error interno del servidor",
      status: 500,
    };
  }
}

/**
 * Middleware para verificar rol de administrador
 */
export function requireAdmin(authData: AuthenticatedRequest): boolean {
  return authData.user.role === "admin";
}
