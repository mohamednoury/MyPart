'use client';

import { useState, useEffect } from 'react';
import { SessionInfo } from '@/types';

export default function CreateSessionPage() {
  const [filieres, setFilieres] = useState<string[]>([]);
  const [selectedFilieres, setSelectedFilieres] = useState<string[]>([]);
  const [courseName, setCourseName] = useState<string>('');
  const [qrCode, setQrCode] = useState<string>('');
  const [sessionInfo, setSessionInfo] = useState<SessionInfo | null>(null);
  const [loading, setLoading] = useState(false);
  
  // TODO: Get teacher ID from session/auth - hardcoded for now
  const teacherId = '1';

  const fetchFilieres = async () => {
    try {
      const response = await fetch('/api/filieres');
      const data = await response.json();
      if (Array.isArray(data)) {
        setFilieres(data.map((item: { filiere: string }) => item.filiere));
      } else {
        console.error('Unexpected response format:', data);
        setFilieres([]);
      }
    } catch (error) {
      console.error('Error fetching filieres:', error);
      setFilieres([]);
    }
  };

  useEffect(() => {
    fetchFilieres();
  }, []);

  const handleCreateSession = async () => {
    if (selectedFilieres.length === 0) {
      alert('Veuillez sélectionner au moins une filière');
      return;
    }

    ///

    setLoading(true);

    //
    try {
      const response = await fetch('/api/classes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          filiere: selectedFilieres.join(', '), // Join multiple filieres
          teacher_id: parseInt(teacherId),
          class_name: courseName,
          student_ids: [], // Empty array - all students from selected filières can attend
        }),
      });

      const data = await response.json();
      
      if (response.ok) {
        setQrCode(data.qrcode);
        setSessionInfo(data);
      } else {
        const errorMsg = data.details || data.error || 'Erreur inconnue';
        console.error('API Error:', data);
        alert(`Erreur: ${errorMsg}\n\nDétails: ${JSON.stringify(data, null, 2)}`);
      }
    } catch (error) {
      console.error('Error creating session:', error);
      const errorMsg = error instanceof Error ? error.message : 'Erreur inconnue';
      alert(`Erreur lors de la création de la séance:\n${errorMsg}`);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setQrCode('');
    setSessionInfo(null);
    setSelectedFilieres([]);
    setCourseName('');
  };
  
  const toggleFiliere = (filiere: string) => {
    setSelectedFilieres(prev => 
      prev.includes(filiere) 
        ? prev.filter(f => f !== filiere)
        : [...prev, filiere]
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 dark:bg-blue-900 rounded-full mb-4">
            <svg className="w-8 h-8 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Créer une Séance
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Générez un QR code pour une nouvelle séance de cours
          </p>
        </div>

        {!qrCode ? (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8 border border-transparent dark:border-gray-700">
            <div className="space-y-6">
              {/* Course Name */}
              <div>
                <label htmlFor="courseName" className="flex items-center text-sm font-semibold text-gray-700 dark:text-gray-200 mb-3">
                  <div className="flex items-center justify-center w-8 h-8 bg-green-50 dark:bg-green-900 rounded-lg mr-3">
                    <svg className="w-5 h-5 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  Nom du Cours
                  <span className="ml-2 text-xs text-gray-500 dark:text-gray-400 font-normal">(optionnel)</span>
                </label>
                <input
                  type="text"
                  id="courseName"
                  value={courseName}
                  onChange={(e) => setCourseName(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                  placeholder="Ex: Base de données, Algorithmique..."
                />
              </div>

              {/* Filiere Multi-Selection */}
              <div>
                <label className="flex items-center text-sm font-semibold text-gray-700 dark:text-gray-200 mb-3">
                  <div className="flex items-center justify-center w-8 h-8 bg-purple-50 dark:bg-purple-900 rounded-lg mr-3">
                    <svg className="w-5 h-5 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                    </svg>
                  </div>
                  Filières
                  <span className="ml-1 text-red-500">*</span>
                </label>
                <div className="space-y-2 p-4 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700/50">
                  {filieres.length === 0 ? (
                    <p className="text-gray-500 dark:text-gray-400 text-sm">Chargement des filières...</p>
                  ) : (
                    filieres.map((filiere) => (
                      <label
                        key={filiere}
                        className="flex items-center p-3 rounded-lg hover:bg-white dark:hover:bg-gray-700 cursor-pointer transition-colors group"
                      >
                        <input
                          type="checkbox"
                          checked={selectedFilieres.includes(filiere)}
                          onChange={() => toggleFiliere(filiere)}
                          className="w-5 h-5 text-purple-600 border-gray-300 dark:border-gray-500 rounded focus:ring-2 focus:ring-purple-500 dark:bg-gray-600 cursor-pointer"
                        />
                        <span className="ml-3 text-gray-700 dark:text-gray-200 font-medium group-hover:text-purple-600 dark:group-hover:text-purple-400">
                          {filiere}
                        </span>
                      </label>
                    ))
                  )}
                </div>
                <p className="mt-2 text-xs text-gray-500 dark:text-gray-400 flex items-start">
                  <svg className="w-4 h-4 mr-1 mt-0.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Sélectionnez une ou plusieurs filières. Tous les étudiants des filières sélectionnées pourront scanner le QR code.
                </p>
              </div>

              {/* Create Button */}
              <button
                onClick={handleCreateSession}
                disabled={loading || selectedFilieres.length === 0}
                className="w-full bg-linear-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white py-4 px-6 rounded-lg disabled:from-gray-400 disabled:to-gray-400 disabled:cursor-not-allowed font-semibold text-lg shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin h-5 w-5 mr-3" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Création en cours...
                  </>
                ) : (
                  <>
                    <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
                    </svg>
                    Générer le QR Code
                  </>
                )}
              </button>
            </div>
          </div>
        ) : (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8 border border-transparent dark:border-gray-700">
            <div className="text-center mb-6">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 dark:bg-green-900 rounded-full mb-4">
                <svg className="w-10 h-10 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                Séance Créée avec Succès!
              </h2>
              <p className="text-gray-600 dark:text-gray-400">
                Partagez ce QR code avec vos étudiants
              </p>
            </div>

            {/* Session Info Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div className="bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                <div className="flex items-center mb-2">
                  <svg className="w-5 h-5 text-blue-600 dark:text-blue-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />
                  </svg>
                  <span className="text-sm font-medium text-blue-900 dark:text-blue-200">ID Séance</span>
                </div>
                <p className="text-lg font-bold text-blue-700 dark:text-blue-300">{sessionInfo?.class_id}</p>
              </div>

              <div className="bg-purple-50 dark:bg-purple-900/30 border border-purple-200 dark:border-purple-800 rounded-lg p-4">
                <div className="flex items-center mb-2">
                  <svg className="w-5 h-5 text-purple-600 dark:text-purple-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                  </svg>
                  <span className="text-sm font-medium text-purple-900 dark:text-purple-200">Filière</span>
                </div>
                <p className="text-lg font-bold text-purple-700 dark:text-purple-300">{sessionInfo?.filiere}</p>
              </div>

              <div className="bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800 rounded-lg p-4 md:col-span-2">
                <div className="flex items-center mb-2">
                  <svg className="w-5 h-5 text-green-600 dark:text-green-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <span className="text-sm font-medium text-green-900 dark:text-green-200">Date et Heure</span>
                </div>
                <p className="text-lg font-bold text-green-700 dark:text-green-300">
                  {sessionInfo?.datetime ? new Date(sessionInfo.datetime).toLocaleString('fr-FR', {
                    dateStyle: 'full',
                    timeStyle: 'short'
                  }) : ''}
                </p>
              </div>
            </div>

            {/* QR Code */}
            <div className="flex justify-center p-8 bg-linear-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 rounded-xl mb-6">
              <div className="bg-white p-6 rounded-2xl shadow-2xl">
                {/* Fake QR Code SVG */}
                <svg width="280" height="280" viewBox="0 0 280 280" xmlns="http://www.w3.org/2000/svg" className="rounded-lg">
                  {/* Background */}
                  <rect width="280" height="280" fill="white"/>
                  
                  {/* QR Code Pattern (Fake) */}
                  {/* Top-left corner square */}
                  <rect x="10" y="10" width="70" height="70" fill="black"/>
                  <rect x="20" y="20" width="50" height="50" fill="white"/>
                  <rect x="30" y="30" width="30" height="30" fill="black"/>
                  
                  {/* Top-right corner square */}
                  <rect x="200" y="10" width="70" height="70" fill="black"/>
                  <rect x="210" y="20" width="50" height="50" fill="white"/>
                  <rect x="220" y="30" width="30" height="30" fill="black"/>
                  
                  {/* Bottom-left corner square */}
                  <rect x="10" y="200" width="70" height="70" fill="black"/>
                  <rect x="20" y="210" width="50" height="50" fill="white"/>
                  <rect x="30" y="220" width="30" height="30" fill="black"/>
                  
                  {/* Random pattern blocks to simulate QR code */}
                  {/* Row 1 */}
                  <rect x="90" y="10" width="10" height="10" fill="black"/>
                  <rect x="110" y="10" width="10" height="10" fill="black"/>
                  <rect x="130" y="10" width="10" height="10" fill="black"/>
                  <rect x="150" y="10" width="10" height="10" fill="black"/>
                  <rect x="170" y="10" width="10" height="10" fill="black"/>
                  
                  {/* Row 2 */}
                  <rect x="90" y="30" width="10" height="10" fill="black"/>
                  <rect x="120" y="30" width="10" height="10" fill="black"/>
                  <rect x="140" y="30" width="10" height="10" fill="black"/>
                  <rect x="160" y="30" width="10" height="10" fill="black"/>
                  <rect x="180" y="30" width="10" height="10" fill="black"/>
                  
                  {/* Middle section */}
                  <rect x="10" y="90" width="10" height="10" fill="black"/>
                  <rect x="30" y="90" width="10" height="10" fill="black"/>
                  <rect x="50" y="90" width="10" height="10" fill="black"/>
                  <rect x="90" y="90" width="10" height="10" fill="black"/>
                  <rect x="110" y="90" width="10" height="10" fill="black"/>
                  <rect x="130" y="90" width="10" height="10" fill="black"/>
                  <rect x="150" y="90" width="10" height="10" fill="black"/>
                  <rect x="170" y="90" width="10" height="10" fill="black"/>
                  <rect x="190" y="90" width="10" height="10" fill="black"/>
                  <rect x="210" y="90" width="10" height="10" fill="black"/>
                  <rect x="230" y="90" width="10" height="10" fill="black"/>
                  <rect x="250" y="90" width="10" height="10" fill="black"/>
                  
                  <rect x="20" y="110" width="10" height="10" fill="black"/>
                  <rect x="40" y="110" width="10" height="10" fill="black"/>
                  <rect x="60" y="110" width="10" height="10" fill="black"/>
                  <rect x="100" y="110" width="10" height="10" fill="black"/>
                  <rect x="120" y="110" width="10" height="10" fill="black"/>
                  <rect x="140" y="110" width="10" height="10" fill="black"/>
                  <rect x="160" y="110" width="10" height="10" fill="black"/>
                  <rect x="180" y="110" width="10" height="10" fill="black"/>
                  <rect x="220" y="110" width="10" height="10" fill="black"/>
                  <rect x="240" y="110" width="10" height="10" fill="black"/>
                  <rect x="260" y="110" width="10" height="10" fill="black"/>
                  
                  {/* Center pattern */}
                  <rect x="120" y="120" width="40" height="40" fill="black"/>
                  <rect x="130" y="130" width="20" height="20" fill="white"/>
                  
                  {/* More random blocks */}
                  <rect x="10" y="170" width="10" height="10" fill="black"/>
                  <rect x="30" y="170" width="10" height="10" fill="black"/>
                  <rect x="50" y="170" width="10" height="10" fill="black"/>
                  <rect x="90" y="170" width="10" height="10" fill="black"/>
                  <rect x="110" y="170" width="10" height="10" fill="black"/>
                  <rect x="170" y="170" width="10" height="10" fill="black"/>
                  <rect x="190" y="170" width="10" height="10" fill="black"/>
                  <rect x="210" y="170" width="10" height="10" fill="black"/>
                  <rect x="230" y="170" width="10" height="10" fill="black"/>
                  <rect x="250" y="170" width="10" height="10" fill="black"/>
                  
                  <rect x="90" y="200" width="10" height="10" fill="black"/>
                  <rect x="110" y="200" width="10" height="10" fill="black"/>
                  <rect x="130" y="200" width="10" height="10" fill="black"/>
                  <rect x="150" y="200" width="10" height="10" fill="black"/>
                  
                  <rect x="90" y="220" width="10" height="10" fill="black"/>
                  <rect x="120" y="220" width="10" height="10" fill="black"/>
                  <rect x="140" y="220" width="10" height="10" fill="black"/>
                  <rect x="180" y="220" width="10" height="10" fill="black"/>
                  
                  <rect x="90" y="240" width="10" height="10" fill="black"/>
                  <rect x="110" y="240" width="10" height="10" fill="black"/>
                  <rect x="130" y="240" width="10" height="10" fill="black"/>
                  <rect x="170" y="240" width="10" height="10" fill="black"/>
                  
                  <rect x="90" y="260" width="10" height="10" fill="black"/>
                  <rect x="120" y="260" width="10" height="10" fill="black"/>
                  <rect x="150" y="260" width="10" height="10" fill="black"/>
                  <rect x="180" y="260" width="10" height="10" fill="black"/>
                </svg>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3">
              <a
                href={qrCode}
                download={`qrcode-session-${sessionInfo?.class_id}.png`}
                className="flex w-full bg-green-600 hover:bg-green-700 text-white py-3 px-6 rounded-lg font-semibold justify-center items-center transition-colors shadow-md hover:shadow-lg"
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Télécharger le QR Code
              </a>

              <button
                onClick={handleReset}
                className="w-full bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 py-3 px-6 rounded-lg font-semibold transition-colors flex items-center justify-center"
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                Créer une Nouvelle Séance
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
