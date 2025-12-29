"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle, XCircle, Loader2, User, BookOpen } from "lucide-react";
import {
  getStudentId,
  getStoredStudentInfo,
  storeStudentInfo,
  clearStudentData,
} from "@/lib/studentUtils";

interface AttendanceResponse {
  message: string;
  student: {
    student_id: number;
    firstname: string;
    lastname: string;
    filiere: string;
  };
  session: {
    class_id: number;
    class_name: string;
    filiere: string;
    datetime: string;
  };
}

export default function AttendPage() {
  const searchParams = useSearchParams();
  const qrcode = searchParams.get("qrcode");
  const studentId = getStudentId(searchParams);
  
  const [inputStudentId, setInputStudentId] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [attendanceData, setAttendanceData] = useState<AttendanceResponse | null>(null);
  const [autoSubmitting, setAutoSubmitting] = useState(false);

  // Auto-submit if student ID is available
  useEffect(() => {
    if (studentId && qrcode && !success && !error && !autoSubmitting) {
      setAutoSubmitting(true);
      handleSubmit(studentId, qrcode);
    }
  }, [studentId, qrcode, success, error, autoSubmitting]);

  // Initialize student ID from storage if available
  useEffect(() => {
    if (!studentId && !inputStudentId) {
      const stored = getStudentId(searchParams);
      if (stored) {
        setInputStudentId(String(stored));
      }
    }
  }, [searchParams, studentId, inputStudentId]);

  useEffect(() => {
    if (!qrcode) {
      setError("QR code invalide - code manquant");
    }
  }, [qrcode]);

  const handleSubmit = async (id?: number, code?: string) => {
    const finalId = id || parseInt(inputStudentId);
    const finalCode = code || qrcode;

    if (!finalId || isNaN(finalId)) {
      setError("Veuillez entrer un ID étudiant valide");
      setAutoSubmitting(false);
      return;
    }

    if (!finalCode) {
      setError("QR code invalide");
      setAutoSubmitting(false);
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const response = await fetch("/api/attend", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          qrcode: finalCode,
          student_id: finalId,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        // Store student info for future sessions
        storeStudentInfo({
          id: data.student.student_id,
          firstname: data.student.firstname,
          lastname: data.student.lastname,
          filiere: data.student.filiere,
          timestamp: Date.now(),
        });

        setSuccess(true);
        setAttendanceData(data);
        setError(null);
      } else {
        setError(data.error || "Échec de l'enregistrement de la présence");
        setSuccess(false);
      }
    } catch (err) {
      console.error("Error marking attendance:", err);
      setError("Erreur de connexion au serveur");
      setSuccess(false);
    } finally {
      setLoading(false);
      setAutoSubmitting(false);
    }
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSubmit();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        {/* Card */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 dark:bg-blue-900 rounded-full mb-4">
              <BookOpen className="w-8 h-8 text-blue-600 dark:text-blue-300" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              Marquer Présence
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Scannez le QR code pour enregistrer votre présence
            </p>
          </div>

          {/* Success State */}
          {success && attendanceData && (
            <div className="mb-6 p-6 bg-green-50 dark:bg-green-900/20 border-2 border-green-200 dark:border-green-800 rounded-xl">
              <div className="flex items-center mb-4">
                <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400 mr-3" />
                <h2 className="text-xl font-semibold text-green-900 dark:text-green-100">
                  Présence Confirmée!
                </h2>
              </div>
              <div className="space-y-3 text-sm">
                <div className="flex items-start">
                  <User className="w-4 h-4 text-green-600 dark:text-green-400 mr-2 mt-0.5" />
                  <div>
                    <p className="font-medium text-green-900 dark:text-green-100">
                      {attendanceData.student.firstname} {attendanceData.student.lastname}
                    </p>
                    <p className="text-green-700 dark:text-green-300">
                      {attendanceData.student.filiere}
                    </p>
                  </div>
                </div>
                <div className="flex items-start">
                  <BookOpen className="w-4 h-4 text-green-600 dark:text-green-400 mr-2 mt-0.5" />
                  <div>
                    <p className="font-medium text-green-900 dark:text-green-100">
                      {attendanceData.session.class_name}
                    </p>
                    <p className="text-green-700 dark:text-green-300">
                      {attendanceData.session.filiere}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Error State */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border-2 border-red-200 dark:border-red-800 rounded-xl">
              <div className="flex items-center">
                <XCircle className="w-6 h-6 text-red-600 dark:text-red-400 mr-3 flex-shrink-0" />
                <p className="text-red-800 dark:text-red-200 text-sm">{error}</p>
              </div>
            </div>
          )}

          {/* Form */}
          {!success && (
            <form onSubmit={onSubmit} className="space-y-6">
              <div>
                <label
                  htmlFor="studentId"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
                >
                  ID Étudiant
                </label>
                <input
                  type="number"
                  id="studentId"
                  value={inputStudentId}
                  onChange={(e) => setInputStudentId(e.target.value)}
                  placeholder={studentId ? `${studentId} (détecté)` : "Entrez votre ID"}
                  className="w-full px-4 py-3 border-2 border-gray-300 dark:border-gray-600 rounded-xl focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all"
                  disabled={loading || !qrcode || autoSubmitting}
                  required
                />
                {studentId && !inputStudentId && (
                  <p className="text-xs text-green-600 dark:text-green-400 mt-1">
                    ✓ ID détecté: {studentId}
                  </p>
                )}
              </div>

              {qrcode && (
                <div className="text-xs text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-900 p-3 rounded-lg">
                  <span className="font-medium">QR Code:</span>{" "}
                  <span className="font-mono">{qrcode.substring(0, 20)}...</span>
                </div>
              )}

              {autoSubmitting ? (
                <div className="w-full py-4 px-6 bg-blue-600 text-white font-semibold rounded-xl shadow-lg flex items-center justify-center">
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Enregistrement automatique en cours...
                </div>
              ) : (
                <button
                  type="submit"
                  disabled={loading || !qrcode}
                  className="w-full py-4 px-6 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 disabled:transform-none transition-all duration-200 flex items-center justify-center"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Enregistrement...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-5 h-5 mr-2" />
                      Confirmer Présence
                    </>
                  )}
                </button>
              )}
            </form>
          )}

          {/* Success - Show Another Action */}
          {success && (
            <button
              onClick={() => {
                setSuccess(false);
                setAttendanceData(null);
                setInputStudentId("");
                setError(null);
              }}
              className="w-full py-3 px-6 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200"
            >
              Marquer un autre étudiant
            </button>
          )}
        </div>

        {/* Footer */}
        <p className="text-center text-sm text-gray-600 dark:text-gray-400 mt-6">
          Système de Gestion Scolaire
        </p>
      </div>
    </div>
  );
}
