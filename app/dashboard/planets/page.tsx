'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import Link from 'next/link';

interface Planet {
  id: number;
  name: string;
  climate: string;
  terrain: string;
  population: string;
  diameter: string;
}

export default function PlanetsPage() {
  const router = useRouter();
  const { user, token, isLoading: authLoading } = useAuth();
  const [planets, setPlanets] = useState<Planet[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!authLoading && !user) router.push('/login');
  }, [user, authLoading, router]);

  useEffect(() => {
    if (token) loadPlanets();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, page]);

  const loadPlanets = async () => {
    try {
      setIsLoading(true);
      setError('');
      const response = await fetch(`/api/v1/planets?page=${page}&limit=10`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!response.ok) throw new Error((await response.json()).error);
      const data = await response.json();
      setPlanets(data.results);
      setTotalPages(Math.ceil(data.count / 10));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error al cargar planetas');
    } finally {
      setIsLoading(false);
    }
  };

  if (authLoading || !user) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <Link href="/dashboard" className="text-blue-600 hover:text-blue-700">← Volver</Link>
          <h1 className="text-2xl font-bold text-gray-900 mt-2">Planetas</h1>
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">{error}</div>}
        {isLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Cargando planetas...</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {planets.map((planet) => (
                <div key={planet.id} className="bg-white rounded-xl shadow-md p-6 border border-gray-200 hover:shadow-xl transition">
                  <h2 className="text-xl font-bold text-gray-900 mb-4">{planet.name}</h2>
                  <div className="space-y-2 text-sm">
                    <div><span className="text-gray-600">Clima:</span> <span className="ml-2 font-medium text-gray-900">{planet.climate}</span></div>
                    <div><span className="text-gray-600">Terreno:</span> <span className="ml-2 font-medium text-gray-900">{planet.terrain}</span></div>
                    <div><span className="text-gray-600">Población:</span> <span className="ml-2 font-medium text-gray-900">{planet.population}</span></div>
                    <div><span className="text-gray-600">Diámetro:</span> <span className="ml-2 font-medium text-gray-900">{planet.diameter} km</span></div>
                  </div>
                </div>
              ))}
            </div>
            {totalPages > 1 && (
              <div className="mt-8 flex justify-center gap-2">
                <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 text-gray-900">Anterior</button>
                <span className="px-4 py-2 text-gray-900">Página {page} de {totalPages}</span>
                <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 text-gray-900">Siguiente</button>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
