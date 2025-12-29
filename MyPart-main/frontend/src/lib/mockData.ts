// Mock data for demo purposes
// Replace with real API calls once Flask backend is ready

export interface Student {
  student_id: number;
  firstname: string;
  lastname: string;
  email: string;
  filiere: string;
}

export interface Filiere {
  filiere: string;
}

export interface Session {
  session_id: string;
  class_id: number;
  course_name: string;
  qrcode: string;
  datetime: string;
  filiere: string;
  teacher_id: number;
  teacher_name: string;
  is_active: boolean;
}

// Demo students data
let mockStudents: Student[] = [
  // Informatique
  { student_id: 1, firstname: "Ahmed", lastname: "Tazi", email: "ahmed.tazi@student.ma", filiere: "Informatique" },
  { student_id: 2, firstname: "Salma", lastname: "Idrissi", email: "salma.idrissi@student.ma", filiere: "Informatique" },
  { student_id: 3, firstname: "Hassan", lastname: "Berrada", email: "hassan.berrada@student.ma", filiere: "Informatique" },
  { student_id: 4, firstname: "Nadia", lastname: "Alaoui", email: "nadia.alaoui@student.ma", filiere: "Informatique" },
  { student_id: 5, firstname: "Omar", lastname: "Fassi", email: "omar.fassi@student.ma", filiere: "Informatique" },
  
  // Gestion
  { student_id: 6, firstname: "Zineb", lastname: "Benjelloun", email: "zineb.benjelloun@student.ma", filiere: "Gestion" },
  { student_id: 7, firstname: "Karim", lastname: "Mekouar", email: "karim.mekouar@student.ma", filiere: "Gestion" },
  { student_id: 8, firstname: "Imane", lastname: "Lahlou", email: "imane.lahlou@student.ma", filiere: "Gestion" },
  { student_id: 9, firstname: "Rachid", lastname: "Chraibi", email: "rachid.chraibi@student.ma", filiere: "Gestion" },
  
  // Marketing
  { student_id: 10, firstname: "Leila", lastname: "Othmani", email: "leila.othmani@student.ma", filiere: "Marketing" },
  { student_id: 11, firstname: "Amine", lastname: "Sefrioui", email: "amine.sefrioui@student.ma", filiere: "Marketing" },
  { student_id: 12, firstname: "Samira", lastname: "Kettani", email: "samira.kettani@student.ma", filiere: "Marketing" },
  
  // Finance
  { student_id: 13, firstname: "Mehdi", lastname: "Cherkaoui", email: "mehdi.cherkaoui@student.ma", filiere: "Finance" },
  { student_id: 14, firstname: "Amal", lastname: "Tounsi", email: "amal.tounsi@student.ma", filiere: "Finance" },
  { student_id: 15, firstname: "Hamza", lastname: "Sekkat", email: "hamza.sekkat@student.ma", filiere: "Finance" },
];

// Get unique filieres
const mockFilieres: Filiere[] = [
  { filiere: "Finance" },
  { filiere: "Gestion" },
  { filiere: "Informatique" },
  { filiere: "Marketing" },
];

// Demo sessions storage
let mockSessions: Session[] = [];

// Simple QR code generation (demo)
function generateDemoQRCode(sessionId: string): string {
  // Return a simple colored square as demo QR code
  // In production, this would be a real QR code from Flask
  const canvas = `<svg width="300" height="300" xmlns="http://www.w3.org/2000/svg">
    <rect width="300" height="300" fill="#1e40af"/>
    <text x="150" y="130" text-anchor="middle" fill="white" font-size="16" font-weight="bold">DEMO QR CODE</text>
    <text x="150" y="160" text-anchor="middle" fill="white" font-size="12">${sessionId}</text>
    <text x="150" y="190" text-anchor="middle" fill="white" font-size="10">Replace with real Flask API</text>
  </svg>`;
  
  return `data:image/svg+xml;base64,${btoa(canvas)}`;
}

// Mock API functions
export const mockApi = {
  // Get students (with optional filiere filter)
  getStudents: async (filiere?: string): Promise<Student[]> => {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 300));
    
    if (filiere) {
      return mockStudents.filter(s => s.filiere === filiere);
    }
    return mockStudents;
  },

  // Get filieres
  getFilieres: async (): Promise<Filiere[]> => {
    await new Promise(resolve => setTimeout(resolve, 200));
    return mockFilieres;
  },

  // Create class session
  createClass: async (data: {
    teacher_id: number;
    filiere: string;
    student_ids: number[];
    course_name?: string;
  }) => {
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const sessionId = `session_${Date.now()}_${Math.random().toString(36).substring(7)}`;
    const qrcode = generateDemoQRCode(sessionId);
    const classId = Math.floor(Math.random() * 1000) + 1;
    
    // Store the session
    const newSession: Session = {
      session_id: sessionId,
      class_id: classId,
      course_name: data.course_name || 'Unnamed Course',
      qrcode,
      datetime: new Date().toISOString(),
      filiere: data.filiere,
      teacher_id: data.teacher_id,
      teacher_name: 'Prof. Demo',
      is_active: true,
    };
    
    mockSessions = [...mockSessions, newSession];
    
    return {
      class_id: classId,
      qrcode,
      datetime: new Date().toISOString(),
      filiere: data.filiere,
      session_id: sessionId,
    };
  },

  // Health check
  health: async () => {
    await new Promise(resolve => setTimeout(resolve, 100));
    return {
      status: 'ok',
      backend: 'Mock Data (Demo Mode)',
      studentCount: mockStudents.length,
      teacherCount: 3,
      message: 'Using demo data. Replace with Flask API when ready.',
    };
  },

  // Get single student by ID
  getStudent: async (id: number): Promise<Student | null> => {
    await new Promise(resolve => setTimeout(resolve, 200));
    const student = mockStudents.find(s => s.student_id === id);
    return student || null;
  },

  // Create student
  createStudent: async (data: {
    firstname: string;
    lastname: string;
    email: string;
    filiere: string;
  }): Promise<Student> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    
    const newId = Math.max(...mockStudents.map(s => s.student_id), 0) + 1;
    const newStudent: Student = {
      student_id: newId,
      ...data
    };
    
    // Mutate the array instead of reassigning
    mockStudents = [...mockStudents, newStudent];
    return newStudent;
  },

  // Update student
  updateStudent: async (id: number, data: {
    firstname: string;
    lastname: string;
    email: string;
    filiere: string;
  }): Promise<Student | null> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    
    const index = mockStudents.findIndex(s => s.student_id === id);
    if (index === -1) return null;
    
    const updatedStudent = {
      student_id: id,
      ...data
    };
    
    // Create new array with updated student
    mockStudents = [
      ...mockStudents.slice(0, index),
      updatedStudent,
      ...mockStudents.slice(index + 1)
    ];
    
    return updatedStudent;
  },

  // Delete student
  deleteStudent: async (id: number): Promise<boolean> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    
    const index = mockStudents.findIndex(s => s.student_id === id);
    if (index === -1) return false;
    
    // Create new array without the deleted student
    mockStudents = [
      ...mockStudents.slice(0, index),
      ...mockStudents.slice(index + 1)
    ];
    return true;
  },

  // Get all sessions
  getSessions: async (): Promise<Session[]> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    return [...mockSessions].reverse(); // Return newest first
  },

  // Get single session by ID
  getSession: async (sessionId: string): Promise<Session | null> => {
    await new Promise(resolve => setTimeout(resolve, 200));
    const session = mockSessions.find(s => s.session_id === sessionId);
    return session || null;
  },

  // Delete session
  deleteSession: async (sessionId: string): Promise<boolean> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    
    const index = mockSessions.findIndex(s => s.session_id === sessionId);
    if (index === -1) return false;
    
    mockSessions = [
      ...mockSessions.slice(0, index),
      ...mockSessions.slice(index + 1)
    ];
    return true;
  },

  // Toggle session active status
  toggleSessionStatus: async (sessionId: string): Promise<Session | null> => {
    await new Promise(resolve => setTimeout(resolve, 200));
    
    const index = mockSessions.findIndex(s => s.session_id === sessionId);
    if (index === -1) return null;
    
    const updatedSession = {
      ...mockSessions[index],
      is_active: !mockSessions[index].is_active
    };
    
    mockSessions = [
      ...mockSessions.slice(0, index),
      updatedSession,
      ...mockSessions.slice(index + 1)
    ];
    
    return updatedSession;
  },
};
