'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import Link from 'next/link';

interface Vehicle {
  id: number;
  name: string;
  model: string;
  manufacturer: string;
  vehicle_class: string;
  crew: string;
}

export default function VehiclesPage() {
  const router = useRouter();
  const { user, token, isLoading: authLoading } = useAuth();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!authLoading && !user) router.push('/login');
  }, [user, authLoading, router]);

  useEffect(() => {
    if (token) loadVehicles();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, page]);

  const loadVehicles = async () => {
    try {
      setIsLoading(true);
      setError('');
      const response = await fetch(`/api/v1/vehicles?page=${page}&limit=10`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!response.ok) throw new Error((await response.json()).error);
      const data = await response.json();
      setVehicles(data.results);
      setTotalPages(Math.ceil(data.count / 10));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error al cargar vehículos');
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
          <h1 className="text-2xl font-bold text-gray-900 mt-2">Vehículos</h1>
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">{error}</div>}
        {isLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Cargando vehículos...</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {vehicles.map((vehicle) => (
                <div key={vehicle.id} className="bg-white rounded-xl shadow-md p-6 border border-gray-200 hover:shadow-xl transition">
                  <h2 className="text-xl font-bold text-gray-900 mb-4">{vehicle.name}</h2>
                  <div className="space-y-2 text-sm">
                    <div><span className="text-gray-600">Modelo:</span> <span className="ml-2 font-medium text-gray-900">{vehicle.model}</span></div>
                    <div><span className="text-gray-600">Fabricante:</span> <span className="ml-2 font-medium text-gray-900">{vehicle.manufacturer}</span></div>
                    <div><span className="text-gray-600">Clase:</span> <span className="ml-2 font-medium text-gray-900">{vehicle.vehicle_class}</span></div>
                    <div><span className="text-gray-600">Tripulación:</span> <span className="ml-2 font-medium text-gray-900">{vehicle.crew}</span></div>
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
