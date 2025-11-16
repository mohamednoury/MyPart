"use client";

import { useState, useEffect } from "react";
import { Session } from "@/lib/mockData";
import { Student } from "@/types";
import {
  Calendar,
  Clock,
  Users,
  Eye,
  Trash2,
  Power,
  PowerOff,
  Search,
  Download,
} from "lucide-react";

export default function SessionsPage() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedSession, setSelectedSession] = useState<Session | null>(null);
  const [showQRModal, setShowQRModal] = useState(false);
  const [showStudentsModal, setShowStudentsModal] = useState(false);
  const [studentsList, setStudentsList] = useState<Student[]>([]);
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [studentsError, setStudentsError] = useState<string | null>(null);

  const openStudentsModal = async (session: Session) => {
    setSelectedSession(session);
    setShowStudentsModal(true);
    setStudentsList([]);
    setStudentsLoading(true);
    try {
      const res = await fetch(`/api/sessions/${session.session_id}/attendees`);
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setStudentsError(
          data.error || "Erreur lors du chargement des étudiants"
        );
        setStudentsList([]);
      } else {
        const data = await res.json();
        setStudentsList(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error(err);
      setStudentsError("Erreur lors du chargement des étudiants");
      setStudentsList([]);
    } finally {
      setStudentsLoading(false);
    }
  };

  const fetchSessions = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/sessions');
      const data = await response.json();
      
      if (!response.ok) {
        console.error('API error:', data);
        alert(`Error loading sessions: ${data.error || 'Unknown error'}`);
        setSessions([]);
        return;
      }
      
      if (Array.isArray(data)) {
        setSessions(data);
      } else {
        console.error('Unexpected response format:', data);
        setSessions([]);
      }
    } catch (error) {
      console.error('Error fetching sessions:', error);
      alert('Failed to connect to the server. Check console for details.');
      setSessions([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSessions();
  }, []);

  const handleDeleteSession = async () => {
    if (!selectedSession) return;

    try {
      const response = await fetch(`/api/sessions/${selectedSession.session_id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setShowDeleteModal(false);
        setSelectedSession(null);
        fetchSessions();
      } else {
        const data = await response.json();
        alert(data.error || 'Error deleting session');
      }
    } catch (error) {
      console.error('Error deleting session:', error);
      alert('Failed to delete session');
    }
  };

  const openDeleteModal = (session: Session) => {
    setSelectedSession(session);
    setShowDeleteModal(true);
  };

  const openQRModal = (session: Session) => {
    setSelectedSession(session);
    setShowQRModal(true);
  };

  const handleToggleStatus = async (session: Session) => {
    try {
      const response = await fetch(`/api/sessions/${session.session_id}/toggle`, {
        method: 'PATCH',
      });

      if (response.ok) {
        // Update local state optimistically
        setSessions(prev => prev.map(s => 
          s.session_id === session.session_id 
            ? { ...s, is_active: !s.is_active }
            : s
        ));
      } else {
        const data = await response.json();
        alert(data.error || 'Error toggling session status');
      }
    } catch (error) {
      console.error('Error toggling status:', error);
      alert('Failed to toggle session status');
    }
  };

  function formatDateTime(datetime: string) {
    const date = new Date(datetime);
    return {
      date: date.toLocaleDateString("fr-FR", {
        year: "numeric",
        month: "long",
        day: "numeric",
      }),
      time: date.toLocaleTimeString("fr-FR", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
  }

  // Filter sessions based on search query
  const filteredSessions = sessions.filter(session => {
    const query = searchQuery.toLowerCase();
    return (
      session.course_name.toLowerCase().includes(query) ||
      session.filiere.toLowerCase().includes(query) ||
      session.teacher_name.toLowerCase().includes(query) ||
      session.session_id.toLowerCase().includes(query)
    );
  });

  // Calculate statistics
  const activeSessions = sessions.filter(s => s.is_active).length;
  const completedSessions = sessions.filter(s => !s.is_active).length;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
        {/* Header */}
        <div className="mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-2">
            Séances de Cours
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Gérez toutes les séances crées
          </p>
        </div>

        {/* Stats Cards */}
        {!loading && sessions.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 mb-6">
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg border border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total des Séances</p>
                  <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">{sessions.length}</p>
                </div>
                <div className="h-12 w-12 bg-cyan-100 dark:bg-cyan-900/30 rounded-lg flex items-center justify-center">
                  <Calendar className="text-cyan-600 dark:text-cyan-400" size={24} />
                </div>
              </div>
            </div>

     

           
          </div>
        )}

        {/* Search Bar */}
        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Rechercher par cours, filière, professeur..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-all"
            />
          </div>
        </div>

        {/* Results Count */}
        {searchQuery && (
          <div className="mb-4 text-sm text-gray-600 dark:text-gray-400">
            Affichage de {filteredSessions.length} sur {sessions.length} séances
          </div>
        )}

        {/* Sessions Table */}
        {loading && (
          <div className="text-center py-12">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-cyan-600 border-r-transparent"></div>
            <p className="mt-4 text-gray-600 dark:text-gray-400">Chargement des séances...</p>
          </div>
        )}
        {!loading && filteredSessions.length === 0 && (
          <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl">
            <Calendar className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <p className="text-gray-600 dark:text-gray-400">
              {searchQuery ? 'Aucune session trouvée' : 'Aucune session crée'}
            </p>
            {!searchQuery && (
              <p className="text-sm text-gray-500 dark:text-gray-500 mt-2">
                Créez une nouvelle séance depuis la page &ldquo;Créer une séance&rdquo;
              </p>
            )}
          </div>
        )}
        {!loading && filteredSessions.length > 0 && (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden border border-gray-200 dark:border-gray-700">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-100 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600">
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                      Cours
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                      Filière
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider hidden sm:table-cell">
                      Date
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider hidden md:table-cell">
                      Heure
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider hidden lg:table-cell">
                      Professeur
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider hidden xl:table-cell">
                      Statut
                    </th>
                    <th className="px-6 py-4 text-right text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700 bg-white dark:bg-gray-800">
                  {filteredSessions.map((session) => {
                    const { date, time } = formatDateTime(session.datetime);
                    return (
                      <tr 
                        key={session.session_id}
                        className="bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors group"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center">
                            <div className="h-10 w-10 shrink-0 bg-cyan-600 rounded-lg flex items-center justify-center text-white font-bold shadow-md">
                              {session.course_name.charAt(0).toUpperCase()}
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900 dark:text-white">
                                {session.course_name}
                              </div>
                              <div className="text-sm text-gray-500 dark:text-gray-400 md:hidden">
                                {session.filiere}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-600">
                            <Users size={12} className="mr-1" />
                            {session.filiere}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900 dark:text-white hidden sm:table-cell">
                          <div className="flex items-center">
                            <Calendar size={16} className="mr-2 text-gray-400" />
                            {date}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900 dark:text-white hidden md:table-cell">
                          <div className="flex items-center">
                            <Clock size={16} className="mr-2 text-gray-400" />
                            {time}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400 hidden lg:table-cell">
                          {session.teacher_name}
                        </td>
                        <td className="px-6 py-4 hidden xl:table-cell">
                          <button
                            onClick={() => handleToggleStatus(session)}
                            className="group/status relative"
                            title={session.is_active ? 'Cliquez pour terminer la session' : 'Cliquez pour réactiver la session'}
                          >
                            {session.is_active ? (
                              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 hover:bg-green-200 dark:hover:bg-green-800 transition-all cursor-pointer">
                                <Power size={12} className="mr-1" />
                                Active
                              </span>
                            ) : (
                              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 transition-all cursor-pointer">
                                <PowerOff size={12} className="mr-1" />
                                Terminée
                              </span>
                            )}
                          </button>
                        </td>
                        <td className="px-6 py-4 text-right text-sm font-medium">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => openQRModal(session)}
                              className="p-2 bg-cyan-600 hover:bg-cyan-700 dark:bg-cyan-600 dark:hover:bg-cyan-700 text-white rounded-lg transition-colors"
                              title="Voir QR Code"
                            >
                              <Eye size={18} />
                            </button>
                            <button
                              onClick={() => openStudentsModal(session)}
                              className="p-2 bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-600 dark:hover:bg-emerald-700 text-white rounded-lg transition-colors"
                              title="Voir les étudiants présents"
                            >
                              <Users size={18} />
                            </button>
                            <button
                              onClick={() => openDeleteModal(session)}
                              className="p-2 bg-red-600 hover:bg-red-700 dark:bg-red-600 dark:hover:bg-red-700 text-white rounded-lg transition-colors"
                              title="Supprimer"
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Delete Modal */}
        {showDeleteModal && selectedSession && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <button
              type="button"
              aria-label="Fermer le modal de suppression"
              onKeyDown={(e) => { if (e.key === 'Escape') setShowDeleteModal(false); }}
              className="absolute inset-0 bg-black/50 dark:bg-black/70"
              onClick={() => setShowDeleteModal(false)}
            />
            <div className="relative bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-6 md:p-8 max-w-md w-full">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                Confirmer la suppression
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                Êtes-vous sûr de vouloir supprimer la session &ldquo;{selectedSession.course_name}&rdquo; ?
                Cette action est irréversible.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="flex-1 px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                >
                  Annuler
                </button>
                <button
                  onClick={handleDeleteSession}
                  className="flex-1 px-4 py-2 bg-red-600 dark:bg-red-600 text-white rounded-lg hover:bg-red-700 dark:hover:bg-red-700 transition-colors"
                >
                  Supprimer
                </button>
              </div>
            </div>
          </div>
        )}

        {/* QR Code Modal */}
        {showQRModal && selectedSession && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <button
              type="button"
              aria-label="Fermer le modal du QR code"
              onKeyDown={(e) => { if (e.key === 'Escape') setShowQRModal(false); }}
              className="absolute inset-0 bg-black/50 dark:bg-black/70"
              onClick={() => setShowQRModal(false)}
            />
            <div style={{ width: '15cm' }} className="relative bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-6 md:p-8 max-w-lg w-full">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                QR Code - {selectedSession.course_name}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
                {selectedSession.filiere} • {formatDateTime(selectedSession.datetime).date}
              </p>
              
              {/* QR Code Display */}
              <div className="flex justify-center p-8 bg-gray-100 dark:bg-gray-900 rounded-xl mb-6">
                <div className="bg-white dark:bg-white p-6 rounded-2xl shadow-2xl">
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
                    <rect x="90" y="10" width="10" height="10" fill="black"/>
                    <rect x="110" y="10" width="10" height="10" fill="black"/>
                    <rect x="130" y="10" width="10" height="10" fill="black"/>
                    <rect x="150" y="10" width="10" height="10" fill="black"/>
                    <rect x="170" y="10" width="10" height="10" fill="black"/>
                    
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
                    
                    {/* Center pattern */}
                    <rect x="120" y="120" width="40" height="40" fill="black"/>
                    <rect x="130" y="130" width="20" height="20" fill="white"/>
                    
                    {/* More random blocks */}
                    <rect x="90" y="200" width="10" height="10" fill="black"/>
                    <rect x="110" y="200" width="10" height="10" fill="black"/>
                    <rect x="130" y="200" width="10" height="10" fill="black"/>
                    <rect x="150" y="200" width="10" height="10" fill="black"/>
                    
                    {/* Demo label */}
                    <text x="140" y="145" fontSize="12" fontWeight="bold" fill="#0891B2" textAnchor="middle">DEMO</text>
                  </svg>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setShowQRModal(false)}
                  className="flex-1 px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                >
                  Fermer
                </button>
                <button
                  onClick={() => {
                    const link = document.createElement('a');
                    link.download = `qr-${selectedSession.course_name.replaceAll(' ', '-')}.png`;
                    link.href = selectedSession.qrcode;
                    link.click();
                  }}
                  className="flex-1 px-4 py-2 bg-cyan-600 text-white rounded-lg hover:bg-cyan-700 transition-colors flex items-center justify-center gap-2"
                >
                  <Download size={18} />
                  Télécharger
                </button>
              </div>
            </div>
          </div>
        )}
        {showStudentsModal && selectedSession && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <button
              type="button"
              aria-label="Fermer le modal des étudiants"
              onKeyDown={(e) => { if (e.key === 'Escape') setShowStudentsModal(false); }}
              className="absolute inset-0 bg-black/50 dark:bg-black/70"
              onClick={() => setShowStudentsModal(false)}
            />
            <div className="relative bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-6 md:p-8 w-[17cm]
">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                Étudiants présents - {selectedSession.course_name}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                {selectedSession.filiere} • {formatDateTime(selectedSession.datetime).date}
              </p>
              {studentsLoading && (
                <div className="text-center py-8">
                  <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-cyan-600 border-r-transparent" />
                  <p className="mt-4 text-gray-600 dark:text-gray-400">Chargement des étudiants...</p>
                </div>
              )}
              {!studentsLoading && studentsError && (
                <div className="text-center py-8 text-red-600 dark:text-red-400">{studentsError}</div>
              )}
              {!studentsLoading && !studentsError && studentsList.length === 0 && (
                <div className="text-center py-8 text-gray-600 dark:text-gray-400">Aucun étudiant inscrit pour cette session.</div>
              )}
              {!studentsLoading && !studentsError && studentsList.length > 0 && (
                <div style={{ width: '15cm' }} className="overflow-x-auto max-h-72">
                  <table className="w-full text-sm" style={{ width: '15cm' }}>
                    <thead>
                      <tr className="bg-gray-100 dark:bg-gray-700">
                        <th className="px-4 py-2 text-left">Nom</th>
                        <th className="px-4 py-2 text-left">Prénom</th>
                        <th className="px-4 py-2 text-left">Email</th>
                        <th className="px-4 py-2 text-left">Filière</th>
                      </tr>
                    </thead>
                    <tbody>
                      {studentsList.map((student) => (
                        <tr
                          key={student.student_id}
                          className="border-b border-gray-200 dark:border-gray-700"
                        >
                          <td className="px-4 py-2">{student.lastname}</td>
                          <td className="px-4 py-2">{student.firstname}</td>
                          <td className="px-4 py-2">{student.email}</td>
                          <td className="px-4 py-2">{student.filiere}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setShowStudentsModal(false)}
                  className="flex-1 px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                >
                  Fermer
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
