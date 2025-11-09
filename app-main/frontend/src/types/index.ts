export interface Student {
  student_id: number;
  firstname: string;
  lastname: string;
  email: string;
  filiere: string;
}

export interface Teacher {
  teacher_id: number;
  firstname: string;
  lastname: string;
  email: string;
}

export interface Class {
  class_id: number;
  qrcode: string;
  datetime: Date;
  filiere: string;
  teacher_id: number;
  class_name?: string;
}

export interface ClassStudent {
  class_id: number;
  student_id: number;
}

export interface SessionInfo {
  class_id: number;
  qrcode: string;
  datetime: string | Date;
  filiere: string;
  session_id: string;
  class_name?: string;
}
