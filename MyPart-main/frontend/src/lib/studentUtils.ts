/**
 * Student identification utilities
 * Manages how student ID is detected and stored
 */

const STUDENT_ID_KEY = 'student_id';
const STUDENT_INFO_KEY = 'student_info';

export interface StudentInfo {
  id: number;
  firstname: string;
  lastname: string;
  filiere: string;
  timestamp: number; // When the ID was set
}

/**
 * Get student ID from URL parameters
 */
export function getStudentIdFromUrl(searchParams: URLSearchParams): number | null {
  const id = searchParams.get('student_id');
  return id ? parseInt(id) : null;
}

/**
 * Get student ID from localStorage
 */
export function getStoredStudentId(): number | null {
  if (typeof window === 'undefined') return null;
  
  const stored = localStorage.getItem(STUDENT_ID_KEY);
  return stored ? parseInt(stored) : null;
}

/**
 * Get stored student info from localStorage
 */
export function getStoredStudentInfo(): StudentInfo | null {
  if (typeof window === 'undefined') return null;
  
  const stored = localStorage.getItem(STUDENT_INFO_KEY);
  if (!stored) return null;
  
  try {
    return JSON.parse(stored);
  } catch {
    return null;
  }
}

/**
 * Store student ID in localStorage
 */
export function storeStudentId(id: number): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STUDENT_ID_KEY, String(id));
}

/**
 * Store full student info in localStorage
 */
export function storeStudentInfo(info: StudentInfo): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STUDENT_INFO_KEY, JSON.stringify(info));
}

/**
 * Get student ID from any available source (URL > localStorage)
 * Returns null if not found anywhere
 */
export function getStudentId(searchParams: URLSearchParams): number | null {
  // First priority: URL parameter
  const urlId = getStudentIdFromUrl(searchParams);
  if (urlId) {
    storeStudentId(urlId);
    return urlId;
  }
  
  // Second priority: localStorage
  return getStoredStudentId();
}

/**
 * Clear student ID and info from storage
 */
export function clearStudentData(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(STUDENT_ID_KEY);
  localStorage.removeItem(STUDENT_INFO_KEY);
}
