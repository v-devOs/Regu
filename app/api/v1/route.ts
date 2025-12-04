import { NextRequest, NextResponse } from "next/server";

/**
 * GET /api/v1
 * Retorna los endpoints disponibles de la API
 */
export async function GET(request: NextRequest) {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";

  return NextResponse.json({
    films: `${baseUrl}/api/v1/films/`,
    people: `${baseUrl}/api/v1/people/`,
    planets: `${baseUrl}/api/v1/planets/`,
    species: `${baseUrl}/api/v1/species/`,
    starships: `${baseUrl}/api/v1/starships/`,
    vehicles: `${baseUrl}/api/v1/vehicles/`,
  });
}
