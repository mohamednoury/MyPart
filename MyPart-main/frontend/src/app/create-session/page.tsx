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

    setLoading(true);
    try {
      const response = await fetch('/api/classes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          filiere: selectedFilieres.join(', '), // Join multiple filieres
          teacher_id: parseInt(teacherId),
          course_name: courseName,
          student_ids: [], // Empty array - all students from selected filières can attend
        }),
      });

      const data = await response.json();
      
      if (response.ok) {
        setQrCode(data.qrcode);
        setSessionInfo(data);
      } else {
        alert('Erreur: ' + data.error);
      }
    } catch (error) {
      console.error('Error creating session:', error);
      alert('Erreur lors de la création de la séance');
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
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-4 sm:py-6 lg:py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8 sm:mb-12">
          <div className="inline-flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 bg-cyan-100 dark:bg-cyan-900/30 rounded-full mb-4">
            <svg className="w-7 h-7 sm:w-8 sm:h-8 text-cyan-600 dark:text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
            </svg>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Créer une Séance
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Générez un QR code pour une nouvelle séance de cours
          </p>
        </div>

        {!qrCode ? (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 sm:p-8 border border-gray-200 dark:border-gray-700 mx-auto max-w-lg">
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
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all"
                  placeholder="Ex: Base de données, Algorithmique..."
                />
              </div>

              {/* Filiere Multi-Selection */}
              <div>
                <label className="flex items-center text-sm font-semibold text-gray-700 dark:text-gray-200 mb-3">
                  <div className="flex items-center justify-center w-8 h-8 bg-cyan-100 dark:bg-cyan-900/30 rounded-lg mr-3">
                    <svg className="w-5 h-5 text-cyan-600 dark:text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                    </svg>
                  </div>
                  Filières
                  <span className="ml-1 text-red-500">*</span>
                </label>
                <div className="space-y-2 p-4 border border-gray-300 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-800 max-h-64 overflow-auto">
                  {filieres.length === 0 ? (
                    <p className="text-gray-500 dark:text-gray-400 text-sm">Chargement des filières...</p>
                  ) : (
                    filieres.map((filiere) => (
                      <label
                        key={filiere}
                        className="flex items-center p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer transition-colors group"
                      >
                        <input
                          type="checkbox"
                          checked={selectedFilieres.includes(filiere)}
                          onChange={() => toggleFiliere(filiere)}
                          className="w-5 h-5 text-cyan-600 border-gray-300 dark:border-gray-500 rounded focus:ring-2 focus:ring-cyan-500 dark:bg-gray-700 cursor-pointer"
                        />
                        <span className="ml-3 text-gray-700 dark:text-gray-200 font-medium group-hover:text-cyan-600 dark:group-hover:text-cyan-400">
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
                className="w-full bg-cyan-600 hover:bg-cyan-700 dark:bg-cyan-600 dark:hover:bg-cyan-700 text-white py-4 px-6 rounded-lg disabled:bg-gray-400 dark:disabled:bg-gray-500 disabled:cursor-not-allowed font-semibold text-lg shadow-lg transition-colors flex items-center justify-center"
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
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 sm:p-8 border border-gray-200 dark:border-gray-700">
            <div className="text-center mb-6">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full mb-4">
                <svg className="w-8 h-8 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
              <div className="bg-cyan-50 dark:bg-cyan-950 border border-cyan-200 dark:border-cyan-800 rounded-lg p-4">
                <div className="flex items-center justify-center mb-2">
                  <svg className="w-5 h-5 text-cyan-600 dark:text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />
                  </svg>
                </div>
                <p className="text-xs font-medium text-cyan-900 dark:text-cyan-200 mb-1 text-center">ID Séance</p>
                <p className="text-lg font-bold text-cyan-700 dark:text-cyan-300 text-center">#{sessionInfo?.class_id}</p>
              </div>

              <div className="bg-purple-50 dark:bg-purple-950 border border-purple-200 dark:border-purple-800 rounded-lg p-4">
                <div className="flex items-center justify-center mb-2">
                  <svg className="w-5 h-5 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                  </svg>
                </div>
                <p className="text-xs font-medium text-purple-900 dark:text-purple-200 mb-1 text-center">Filière</p>
                <p className="text-sm font-bold text-purple-700 dark:text-purple-300 text-center">{sessionInfo?.filiere}</p>
              </div>

              <div className="bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 rounded-lg p-4">
                <div className="flex items-center justify-center mb-2">
                  <svg className="w-5 h-5 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <p className="text-xs font-medium text-green-900 dark:text-green-200 mb-1 text-center">Date</p>
                <p className="text-xs font-bold text-green-700 dark:text-green-300 text-center">
                  {sessionInfo?.datetime ? new Date(sessionInfo.datetime).toLocaleDateString('fr-FR', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric'
                  }) : ''}
                  <br />
                  <span className="text-xs text-green-700 dark:text-green-300">
                    {sessionInfo?.datetime ? new Date(sessionInfo.datetime).toLocaleTimeString('fr-FR', {
                      hour: '2-digit',
                      minute: '2-digit'
                    }) : ''}
                  </span>
                </p>
              </div>
            </div>

            {/* QR Code */}
            <div className="flex justify-center p-6 bg-gray-100 dark:bg-gray-900 rounded-xl mb-6">
              <div className="bg-white p-4 rounded-xl shadow-2xl">
                <img 
                  src={qrCode} 
                  alt="QR Code de la séance" 
                  className="w-64 h-64 object-contain"
                />
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3">
              <a
                href={qrCode}
                download={`qrcode-session-${sessionInfo?.class_id}.png`}
                className="flex w-full bg-green-600 hover:bg-green-700 dark:bg-green-600 dark:hover:bg-green-700 text-white py-3.5 px-6 rounded-lg font-semibold justify-center items-center transition-all shadow-md hover:shadow-lg"
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Télécharger le QR Code
              </a>

              <button
                onClick={handleReset}
                className="w-full bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200 py-3.5 px-6 rounded-lg font-semibold transition-all flex items-center justify-center shadow-sm hover:shadow-md"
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