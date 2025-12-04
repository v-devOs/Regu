import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-linear-to-br from-gray-900 via-gray-800 to-black flex items-center justify-center px-4">
      <main className="text-center max-w-4xl mx-auto text-white">
        <h1 className="text-6xl font-bold mb-6">
          Star Wars API
        </h1>
        <p className="text-xl text-gray-300 mb-12 max-w-2xl mx-auto">
          Aplicación web completa que consume información desde SWAPI, la almacena en Supabase y expone una API propia con autenticación y control de permisos.
        </p>
        <div className="flex gap-4 justify-center">
          <Link
            href="/login"
            className="bg-blue-600 text-white px-8 py-4 rounded-lg hover:bg-blue-700 transition text-lg font-semibold"
          >
            Iniciar sesión
          </Link>
          <Link
            href="/dashboard"
            className="bg-gray-700 text-white px-8 py-4 rounded-lg hover:bg-gray-600 transition text-lg font-semibold"
          >
            Ver Dashboard
          </Link>
        </div>

        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-gray-800 bg-opacity-50 p-6 rounded-lg">
            <div className="text-4xl mb-4">🔐</div>
            <h3 className="text-xl font-semibold mb-2">Autenticación segura</h3>
            <p className="text-gray-400">Sistema de tokens JWT con límites de peticiones</p>
          </div>
          <div className="bg-gray-800 bg-opacity-50 p-6 rounded-lg">
            <div className="text-4xl mb-4">🌌</div>
            <h3 className="text-xl font-semibold mb-2">Datos de Star Wars</h3>
            <p className="text-gray-400">Acceso a películas, personajes, planetas y más</p>
          </div>
          <div className="bg-gray-800 bg-opacity-50 p-6 rounded-lg">
            <div className="text-4xl mb-4">⚡</div>
            <h3 className="text-xl font-semibold mb-2">API REST completa</h3>
            <p className="text-gray-400">Endpoints protegidos con paginación</p>
          </div>
        </div>
      </main>
    </div>
  );
}
