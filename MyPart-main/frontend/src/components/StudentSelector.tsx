/**
 * Student selector component for QR code generation
 * Teachers can select a student to generate a pre-filled attendance QR code
 */

import { useState, useEffect } from "react";
import { Student } from "@/types";
import { ChevronDown, Loader2 } from "lucide-react";

interface StudentSelectorProps {
  onStudentSelect: (studentId: number | null) => void;
  selectedStudentId: number | null;
  disabled?: boolean;
}

export default function StudentSelector({
  onStudentSelect,
  selectedStudentId,
  disabled = false,
}: StudentSelectorProps) {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/students");
      if (response.ok) {
        const data = await response.json();
        setStudents(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      console.error("Error fetching students:", error);
    } finally {
      setLoading(false);
    }
  };

  const selectedStudent = students.find((s) => s.student_id === selectedStudentId);

  const filteredStudents = students.filter(
    (student) =>
      student.firstname.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.lastname.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.student_id.toString().includes(searchQuery)
  );

  return (
    <div className="relative">
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
        Étudiant (Optionnel)
      </label>
      <div className="text-xs text-gray-500 dark:text-gray-400 mb-2">
        Sélectionnez un étudiant pour générer un QR code pré-rempli
      </div>

      {/* Dropdown Button */}
      <button
        type="button"
        onClick={() => setShowDropdown(!showDropdown)}
        disabled={disabled}
        className="w-full px-4 py-3 border-2 border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-left flex items-center justify-between focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 dark:text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <span className="truncate">
          {loading ? (
            <span className="flex items-center">
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Chargement...
            </span>
          ) : selectedStudent ? (
            <span>
              {selectedStudent.firstname} {selectedStudent.lastname} (ID:{" "}
              {selectedStudent.student_id})
            </span>
          ) : (
            <span className="text-gray-500 dark:text-gray-400">
              Sélectionnez un étudiant...
            </span>
          )}
        </span>
        <ChevronDown className="w-5 h-5 text-gray-400" />
      </button>

      {/* Dropdown Menu */}
      {showDropdown && (
        <>
          {/* Backdrop */}
          <button
            type="button"
            className="fixed inset-0 z-40"
            onClick={() => setShowDropdown(false)}
          />

          {/* Dropdown Content */}
          <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-gray-700 border-2 border-gray-300 dark:border-gray-600 rounded-xl shadow-xl z-50">
            {/* Search Input */}
            <div className="p-3 border-b border-gray-200 dark:border-gray-600">
              <input
                type="text"
                placeholder="Rechercher par nom ou ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-600 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all"
              />
            </div>

            {/* Student List */}
            <div className="max-h-60 overflow-y-auto">
              {filteredStudents.length === 0 ? (
                <div className="p-4 text-center text-gray-500 dark:text-gray-400">
                  Aucun étudiant trouvé
                </div>
              ) : (
                filteredStudents.map((student) => (
                  <button
                    key={student.student_id}
                    type="button"
                    onClick={() => {
                      onStudentSelect(student.student_id);
                      setShowDropdown(false);
                      setSearchQuery("");
                    }}
                    className={`w-full px-4 py-3 text-left hover:bg-blue-50 dark:hover:bg-blue-900/30 transition-colors border-b border-gray-100 dark:border-gray-600 last:border-b-0 ${
                      selectedStudentId === student.student_id
                        ? "bg-blue-100 dark:bg-blue-900/50"
                        : ""
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">
                          {student.firstname} {student.lastname}
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          {student.filiere}
                        </p>
                      </div>
                      <span className="text-xs font-mono text-gray-600 dark:text-gray-300">
                        ID: {student.student_id}
                      </span>
                    </div>
                  </button>
                ))
              )}
            </div>

            {/* Clear Selection */}
            {selectedStudentId && (
              <div className="p-2 border-t border-gray-200 dark:border-gray-600">
                <button
                  type="button"
                  onClick={() => {
                    onStudentSelect(null);
                    setShowDropdown(false);
                    setSearchQuery("");
                  }}
                  className="w-full px-3 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                >
                  Effacer la sélection
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
