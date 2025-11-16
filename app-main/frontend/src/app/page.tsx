import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4 sm:p-8">
      <div className="max-w-4xl w-full">
        <div className="text-center mb-8 sm:mb-12">
          <h1 className="text-3xl sm:text-5xl font-bold text-gray-900 dark:text-white mb-4">
            Interface Professeur
          </h1>
          <p className="text-lg sm:text-xl text-gray-600 dark:text-gray-300">
            Système de Gestion de Présence
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Students List Card */}
          <Link href="/students">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8 hover:shadow-xl transition-shadow cursor-pointer group border border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-center w-16 h-16 bg-cyan-100 dark:bg-cyan-900/30 rounded-full mb-6 group-hover:bg-cyan-200 dark:group-hover:bg-cyan-900/50 transition-colors">
                <svg className="w-8 h-8 text-cyan-600 dark:text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
                Liste des Étudiants
              </h2>
              <p className="text-gray-600 dark:text-gray-300">
                Consulter la liste complète des étudiants avec filtrage par filière
              </p>
            </div>
          </Link>

          {/* Create Session Card */}
          <Link href="/create-session">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8 hover:shadow-xl transition-shadow cursor-pointer group border border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-center w-16 h-16 bg-cyan-100 dark:bg-cyan-900/30 rounded-full mb-6 group-hover:bg-cyan-200 dark:group-hover:bg-cyan-900/50 transition-colors">
                <svg className="w-8 h-8 text-cyan-600 dark:text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
                Créer une Séance
              </h2>
              <p className="text-gray-600 dark:text-gray-300">
                Générer un QR code pour une nouvelle séance de cours
              </p>
            </div>
          </Link>
        </div>

        <div className="mt-12 text-center">
          <p className="text-gray-600 dark:text-gray-400 text-sm">
            Created by Aymen Samoudi
          </p>
        </div>
      </div>
    </div>
  );
}
