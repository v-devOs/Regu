'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import Link from 'next/link';

export default function DashboardPage() {
  const router = useRouter();
  const { user, tokenInfo, logout, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/login');
    }
  }, [user, isLoading, router]);

  if (isLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Cargando...</p>
        </div>
      </div>
    );
  }

  const resources = [
    { name: 'Películas', path: '/dashboard/films', icon: '🎬', description: 'Explora las películas de Star Wars' },
    { name: 'Personajes', path: '/dashboard/people', icon: '👥', description: 'Conoce los personajes' },
    { name: 'Planetas', path: '/dashboard/planets', icon: '🌍', description: 'Descubre los planetas' },
    { name: 'Especies', path: '/dashboard/species', icon: '🧬', description: 'Aprende sobre las especies' },
    { name: 'Naves', path: '/dashboard/starships', icon: '🚀', description: 'Explora las naves espaciales' },
    { name: 'Vehículos', path: '/dashboard/vehicles', icon: '🚗', description: 'Descubre los vehículos' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Star Wars API</h1>
              <p className="text-sm text-gray-600">Bienvenido, {user.name}</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm text-gray-600">Rol: <span className="font-semibold text-gray-900">{user.role}</span></p>
                {tokenInfo && (
                  <p className="text-xs text-gray-500">
                    Peticiones: {tokenInfo.requestCount}/{tokenInfo.requestLimit}
                  </p>
                )}
              </div>
              <button
                onClick={logout}
                className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition"
              >
                Cerrar sesión
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* User Info Card */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Información del Usuario</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <p className="text-sm text-gray-600">Correo</p>
              <p className="font-medium text-gray-900">{user.email}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Último acceso</p>
              <p className="font-medium text-gray-900">
                {user.last_access ? new Date(user.last_access).toLocaleString('es-ES') : 'Primer acceso'}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Tipo de cuenta</p>
              <p className="font-medium text-gray-900">
                {user.role === 'admin' ? 'Administrador' : 'Usuario'}
              </p>
            </div>
          </div>
        </div>

        {/* Admin Section */}
        {user.role === 'admin' && (
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 mb-8">
            <h2 className="text-xl font-semibold text-blue-900 mb-4">Panel de Administrador</h2>
            <Link
              href="/dashboard/sync"
              className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition"
            >
              Sincronizar datos de SWAPI
            </Link>
          </div>
        )}

        {/* Resources Grid */}
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Recursos Disponibles</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {resources.map((resource) => (
              <Link
                key={resource.path}
                href={resource.path}
                className="bg-white rounded-xl shadow-md p-6 hover:shadow-xl transition-shadow border border-gray-200 hover:border-blue-500"
              >
                <div className="text-4xl mb-4">{resource.icon}</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">{resource.name}</h3>
                <p className="text-gray-600 text-sm">{resource.description}</p>
              </Link>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
