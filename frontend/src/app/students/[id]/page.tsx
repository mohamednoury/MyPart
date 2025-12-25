'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Student } from '@/types';
import Link from 'next/link';
import { use } from 'react';

// Next.js 15+ Params type definition
interface Props {
  params: Promise<{ id: string }>;
}

export default function StudentProfilePage({ params }: Props) {
  const router = useRouter();
  // Unwrap params using React.use()
  const resolvedParams = use(params);
  const studentId = resolvedParams.id;
  
  const [student, setStudent] = useState<Student | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  
  const [formData, setFormData] = useState({
    firstname: '',
    lastname: '',
    email: '',
    filiere: ''
  });
  const [filieres, setFilieres] = useState<string[]>([]);

  useEffect(() => {
    if (studentId) {
      fetchFilieres();
      fetchStudent();
    }
  }, [studentId]);

  const fetchFilieres = async () => {
    try {
      const response = await fetch('/api/filieres');
      const data = await response.json();
      if (response.ok && Array.isArray(data)) {
        setFilieres(data.map((item: { filiere: string }) => item.filiere));
      }
    } catch (error) {
      console.error(error);
    }
  };

  const fetchStudent = async () => {
    try {
      const response = await fetch(`/api/students/${studentId}`);
      const data = await response.json();
      if (response.ok) {
        setStudent(data);
        setFormData({
          firstname: data.firstname,
          lastname: data.lastname,
          email: data.email,
          filiere: data.filiere
        });
      } else {
        router.push('/students');
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async () => {
    try {
      const response = await fetch(`/api/students/${studentId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (response.ok) {
        const updatedStudent = await response.json();
        setStudent(updatedStudent);
        setIsEditing(false);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleDelete = async () => {
    if (!confirm(`Êtes-vous sûr de vouloir supprimer cet étudiant ?`)) return;
    try {
      const response = await fetch(`/api/students/${studentId}`, {
        method: 'DELETE'
      });
      if (response.ok) {
        router.push('/students');
      }
    } catch (error) {
      console.error(error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="animate-spin h-8 w-8 border-4 border-cyan-600 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (!student) return null;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 md:p-8">
      <div className="max-w-5xl mx-auto">
        <div className="mb-6">
          <Link 
            href="/students"
            className="inline-flex items-center gap-2 text-cyan-600 dark:text-cyan-400 hover:underline mb-4"
          >
            ← Retour à la liste
          </Link>
        </div>

        {/* Profile Header Card */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 mb-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-cyan-600 flex items-center justify-center text-white text-2xl font-bold shadow-sm">
                {student.firstname.charAt(0).toUpperCase()}
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                  {student.firstname} {student.lastname}
                </h1>
                <div className="flex items-center gap-3 mt-1">
                  <span className="px-2.5 py-0.5 bg-cyan-100 dark:bg-cyan-900/30 text-cyan-700 dark:text-cyan-400 rounded-full text-sm font-medium border border-cyan-200 dark:border-cyan-800">
                    ID: {student.student_id}
                  </span>
                  <span className="px-2.5 py-0.5 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-full text-sm font-medium border border-gray-200 dark:border-gray-600">
                    {student.filiere}
                  </span>
                </div>
              </div>
            </div>
            
            {!isEditing && (
              <div className="flex gap-3">
                <button
                  onClick={() => setIsEditing(true)}
                  className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
                >
                  Modifier
                </button>
                <button
                  onClick={handleDelete}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
                >
                  Supprimer
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Details Card */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          {isEditing ? (
             <div className="space-y-6">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">Modifier les informations</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Edit Fields */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Prénom</label>
                    <input
                      value={formData.firstname}
                      onChange={(e) => setFormData({ ...formData, firstname: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Nom</label>
                    <input
                      value={formData.lastname}
                      onChange={(e) => setFormData({ ...formData, lastname: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Email</label>
                    <input
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Filière</label>
                    <select
                      value={formData.filiere}
                      onChange={(e) => setFormData({ ...formData, filiere: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    >
                      {filieres.map(f => <option key={f} value={f}>{f}</option>)}
                    </select>
                  </div>
                </div>
                <div className="flex gap-4 pt-4">
                  <button onClick={handleUpdate} className="px-6 py-2 bg-cyan-600 text-white rounded-lg">Sauvegarder</button>
                  <button onClick={() => setIsEditing(false)} className="px-6 py-2 bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg">Annuler</button>
                </div>
             </div>
          ) : (
             <div className="space-y-6">
               <h2 className="text-xl font-bold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700 pb-3">
                 Informations personnelles
               </h2>
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {/* Info Box: Prénom (Cyan) */}
                  <div className="p-4 rounded-xl bg-cyan-50 dark:bg-cyan-900/10 border border-cyan-200 dark:border-cyan-800">
                    <span className="text-xs font-bold text-cyan-600 dark:text-cyan-400 uppercase tracking-wide">Prénom</span>
                    <p className="mt-1 text-lg font-bold text-gray-900 dark:text-white">{student.firstname}</p>
                  </div>
                  
                  {/* Info Box: Nom (Green) */}
                  <div className="p-4 rounded-xl bg-green-50 dark:bg-green-900/10 border border-green-200 dark:border-green-800">
                    <span className="text-xs font-bold text-green-600 dark:text-green-400 uppercase tracking-wide">Nom</span>
                    <p className="mt-1 text-lg font-bold text-gray-900 dark:text-white">{student.lastname}</p>
                  </div>

                  {/* Info Box: Filière (Blue) */}
                  <div className="p-4 rounded-xl bg-blue-50 dark:bg-blue-900/10 border border-blue-200 dark:border-blue-800">
                    <span className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wide">Filière</span>
                    <p className="mt-1 text-lg font-bold text-gray-900 dark:text-white">{student.filiere}</p>
                  </div>

                  {/* Info Box: Email (Orange) - Spans 2 cols */}
                  <div className="p-4 rounded-xl bg-orange-50 dark:bg-orange-900/10 border border-orange-200 dark:border-orange-800 sm:col-span-2">
                    <span className="text-xs font-bold text-orange-600 dark:text-orange-400 uppercase tracking-wide">Email</span>
                    <p className="mt-1 text-lg font-bold text-gray-900 dark:text-white break-all">{student.email}</p>
                  </div>
                  
                   {/* Info Box: ID (Gray) */}
                   <div className="p-4 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                    <span className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wide">ID Étudiant</span>
                    <p className="mt-1 text-lg font-bold text-gray-900 dark:text-white">#{student.student_id}</p>
                  </div>
               </div>
             </div>
          )}
        </div>
      </div>
    </div>
  );
}