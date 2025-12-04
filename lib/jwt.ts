import jwt from "jsonwebtoken";

const JWT_SECRET =
  process.env.JWT_SECRET || "default_secret_change_in_production";

export interface TokenPayload {
  userId: string;
  email: string;
  role: string;
}

export interface TokenData extends TokenPayload {
  tokenId: string;
  requestCount: number;
  requestLimit: number;
}

/**
 * Genera un JWT token
 */
export function generateToken(
  payload: TokenPayload,
  expiresIn: string = "24h"
): string {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return jwt.sign(payload, JWT_SECRET, { expiresIn } as any);
}

/**
 * Verifica y decodifica un JWT token
 */
export function verifyToken(token: string): TokenPayload {
  try {
    return jwt.verify(token, JWT_SECRET) as TokenPayload;
  } catch (error) {
    throw new Error("Token inválido o expirado");
  }
}

/**
 * Extrae el token del header Authorization
 */
export function extractTokenFromHeader(authorization?: string): string | null {
  if (!authorization || !authorization.startsWith("Bearer ")) {
    return null;
  }
  return authorization.substring(7);
}
