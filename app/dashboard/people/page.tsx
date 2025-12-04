'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import Link from 'next/link';

interface Person {
  id: number;
  name: string;
  height: string;
  mass: string;
  hair_color: string;
  skin_color: string;
  eye_color: string;
  birth_year: string;
  gender: string;
}

interface PaginatedResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: Person[];
}

export default function PeoplePage() {
  const router = useRouter();
  const { user, token, isLoading: authLoading } = useAuth();
  const [people, setPeople] = useState<Person[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (token) {
      loadPeople();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, page]);

  const loadPeople = async () => {
    try {
      setIsLoading(true);
      setError('');

      const response = await fetch(`/api/v1/people?page=${page}&limit=10`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Error al cargar personajes');
      }

      const data: PaginatedResponse = await response.json();
      setPeople(data.results);
      setTotalPages(Math.ceil(data.count / 10));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar personajes');
    } finally {
      setIsLoading(false);
    }
  };

  if (authLoading || !user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-4">
            <Link href="/dashboard" className="text-blue-600 hover:text-blue-700">
              ← Volver
            </Link>
            <h1 className="text-2xl font-bold text-gray-900">Personajes</h1>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {isLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Cargando personajes...</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {people.map((person) => (
                <div key={person.id} className="bg-white rounded-xl shadow-md p-6 border border-gray-200 hover:shadow-xl transition">
                  <h2 className="text-xl font-bold text-gray-900 mb-4">{person.name}</h2>
                  <div className="space-y-2 text-sm">
                    <div>
                      <span className="text-gray-600">Altura:</span>
                      <span className="ml-2 font-medium text-gray-900">{person.height} cm</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Peso:</span>
                      <span className="ml-2 font-medium text-gray-900">{person.mass} kg</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Color de cabello:</span>
                      <span className="ml-2 font-medium text-gray-900">{person.hair_color}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Color de ojos:</span>
                      <span className="ml-2 font-medium text-gray-900">{person.eye_color}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Año de nacimiento:</span>
                      <span className="ml-2 font-medium text-gray-900">{person.birth_year}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Género:</span>
                      <span className="ml-2 font-medium text-gray-900">{person.gender}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Paginación */}
            {totalPages > 1 && (
              <div className="mt-8 flex justify-center gap-2">
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed text-gray-900"
                >
                  Anterior
                </button>
                <span className="px-4 py-2 text-gray-900">
                  Página {page} de {totalPages}
                </span>
                <button
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed text-gray-900"
                >
                  Siguiente
                </button>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
