"""
Database models and helper functions for the existing school_management schema.
This module provides helper functions to work with the existing tables:
- student
- teacher
- class
- class_student
"""
from db import Database
from typing import Optional, List, Dict, Any

class Student:
    """Student model helper functions"""
    
    @staticmethod
    def get_all(filiere: Optional[str] = None) -> List[Dict[str, Any]]:
        """Get all students, optionally filtered by filiere"""
        if filiere:
            query = "SELECT * FROM student WHERE filiere = %s ORDER BY lastname, firstname"
            return Database.execute_query(query, (filiere,))
        else:
            query = "SELECT * FROM student ORDER BY lastname, firstname"
            return Database.execute_query(query)
    
    @staticmethod
    def get_by_id(student_id: int) -> Optional[Dict[str, Any]]:
        """Get a student by ID"""
        query = "SELECT * FROM student WHERE student_id = %s"
        return Database.execute_query(query, (student_id,), fetch_one=True)
    
    @staticmethod
    def get_by_email(email: str) -> Optional[Dict[str, Any]]:
        """Get a student by email"""
        query = "SELECT * FROM student WHERE email = %s"
        return Database.execute_query(query, (email,), fetch_one=True)
    
    @staticmethod
    def create(firstname: str, lastname: str, email: str, password: str, filiere: str) -> int:
        """Create a new student and return the student_id"""
        query = """
            INSERT INTO student (firstname, lastname, email, password, filiere)
            VALUES (%s, %s, %s, %s, %s)
        """
        with Database.get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute(query, (firstname, lastname, email, password, filiere))
            conn.commit()
            # Get the last insert ID directly from the cursor
            student_id = cursor.lastrowid
            return student_id if student_id else None
    
    @staticmethod
    def update(student_id: int, firstname: Optional[str] = None, 
               lastname: Optional[str] = None, email: Optional[str] = None,
               password: Optional[str] = None, filiere: Optional[str] = None) -> bool:
        """Update a student's information"""
        updates = []
        params = []
        
        if firstname:
            updates.append("firstname = %s")
            params.append(firstname)
        if lastname:
            updates.append("lastname = %s")
            params.append(lastname)
        if email:
            updates.append("email = %s")
            params.append(email)
        if password:
            updates.append("password = %s")
            params.append(password)
        if filiere:
            updates.append("filiere = %s")
            params.append(filiere)
        
        if not updates:
            return False
        
        params.append(student_id)
        query = f"UPDATE student SET {', '.join(updates)} WHERE student_id = %s"
        Database.execute_update(query, tuple(params))
        return True
    
    @staticmethod
    def delete(student_id: int) -> bool:
        """Delete a student"""
        query = "DELETE FROM student WHERE student_id = %s"
        affected = Database.execute_update(query, (student_id,))
        return affected > 0

class Teacher:
    """Teacher model helper functions"""
    
    @staticmethod
    def get_all() -> List[Dict[str, Any]]:
        """Get all teachers"""
        query = "SELECT * FROM teacher ORDER BY lastname, firstname"
        return Database.execute_query(query)
    
    @staticmethod
    def get_by_id(teacher_id: int) -> Optional[Dict[str, Any]]:
        """Get a teacher by ID"""
        query = "SELECT * FROM teacher WHERE teacher_id = %s"
        return Database.execute_query(query, (teacher_id,), fetch_one=True)
    
    @staticmethod
    def get_by_email(email: str) -> Optional[Dict[str, Any]]:
        """Get a teacher by email"""
        query = "SELECT * FROM teacher WHERE email = %s"
        return Database.execute_query(query, (email,), fetch_one=True)
    
    @staticmethod
    def create(firstname: str, lastname: str, email: str, password: str) -> int:
        """Create a new teacher and return the teacher_id"""
        query = """
            INSERT INTO teacher (firstname, lastname, email, password)
            VALUES (%s, %s, %s, %s)
        """
        with Database.get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute(query, (firstname, lastname, email, password))
            conn.commit()
            # Get the last insert ID directly from the cursor
            teacher_id = cursor.lastrowid
            return teacher_id if teacher_id else None
    
    @staticmethod
    def update(teacher_id: int, firstname: Optional[str] = None,
               lastname: Optional[str] = None, email: Optional[str] = None,
               password: Optional[str] = None) -> bool:
        """Update a teacher's information"""
        updates = []
        params = []
        
        if firstname:
            updates.append("firstname = %s")
            params.append(firstname)
        if lastname:
            updates.append("lastname = %s")
            params.append(lastname)
        if email:
            updates.append("email = %s")
            params.append(email)
        if password:
            updates.append("password = %s")
            params.append(password)
        
        if not updates:
            return False
        
        params.append(teacher_id)
        query = f"UPDATE teacher SET {', '.join(updates)} WHERE teacher_id = %s"
        Database.execute_update(query, tuple(params))
        return True
    
    @staticmethod
    def delete(teacher_id: int) -> bool:
        """Delete a teacher"""
        query = "DELETE FROM teacher WHERE teacher_id = %s"
        affected = Database.execute_update(query, (teacher_id,))
        return affected > 0

class Class:
    """Class model helper functions"""
    
    @staticmethod
    def get_all(filiere: Optional[str] = None) -> List[Dict[str, Any]]:
        """Get all classes, optionally filtered by filiere"""
        if filiere:
            query = "SELECT * FROM class WHERE filiere = %s ORDER BY datetime DESC"
            return Database.execute_query(query, (filiere,))
        else:
            query = "SELECT * FROM class ORDER BY datetime DESC"
            return Database.execute_query(query)
    
    @staticmethod
    def get_by_id(class_id: int) -> Optional[Dict[str, Any]]:
        """Get a class by ID"""
        query = "SELECT * FROM class WHERE class_id = %s"
        return Database.execute_query(query, (class_id,), fetch_one=True)
    
    @staticmethod
    def get_by_qrcode(qrcode: str) -> Optional[Dict[str, Any]]:
        """Get a class by QR code"""
        query = "SELECT * FROM class WHERE qrcode = %s"
        return Database.execute_query(query, (qrcode,), fetch_one=True)
    
    @staticmethod
    def create(qrcode: str, datetime: str, filiere: str, teacher_id: Optional[int] = None, class_name: Optional[str] = None) -> int:
        """Create a new class and return the class_id"""
        try:
            query = """
                INSERT INTO class (qrcode, datetime, filiere, teacher_id, class_name)
                VALUES (%s, %s, %s, %s, %s)
            """
            with Database.get_connection() as conn:
                cursor = conn.cursor()
                cursor.execute(query, (qrcode, datetime, filiere, teacher_id, class_name))
                conn.commit()
                # Get the last insert ID directly from the cursor
                class_id = cursor.lastrowid
                return class_id if class_id else None
        except Exception as e:
            print(f"Error in Class.create: {str(e)}")
            raise
    
    @staticmethod
    def update(class_id: int, qrcode: Optional[str] = None, datetime: Optional[str] = None,
               filiere: Optional[str] = None, teacher_id: Optional[int] = None, class_name: Optional[str] = None) -> bool:
        """Update a class's information"""
        updates = []
        params = []
        
        if qrcode:
            updates.append("qrcode = %s")
            params.append(qrcode)
        if datetime:
            updates.append("datetime = %s")
            params.append(datetime)
        if filiere:
            updates.append("filiere = %s")
            params.append(filiere)
        if teacher_id is not None:
            updates.append("teacher_id = %s")
            params.append(teacher_id)
        if class_name is not None:
            updates.append("class_name = %s")
            params.append(class_name)
        
        if not updates:
            return False
        
        params.append(class_id)
        query = f"UPDATE class SET {', '.join(updates)} WHERE class_id = %s"
        Database.execute_update(query, tuple(params))
        return True
    
    @staticmethod
    def delete(class_id: int) -> bool:
        """Delete a class"""
        query = "DELETE FROM class WHERE class_id = %s"
        affected = Database.execute_update(query, (class_id,))
        return affected > 0

class ClassStudent:
    """Class-Student relationship helper functions"""
    
    @staticmethod
    def get_students_by_class(class_id: int) -> List[Dict[str, Any]]:
        """Get all students enrolled in a class"""
        query = """
            SELECT s.* 
            FROM student s
            INNER JOIN class_student cs ON s.student_id = cs.student_id
            WHERE cs.class_id = %s
            ORDER BY s.lastname, s.firstname
        """
        return Database.execute_query(query, (class_id,))
    
    @staticmethod
    def get_classes_by_student(student_id: int) -> List[Dict[str, Any]]:
        """Get all classes a student is enrolled in"""
        query = """
            SELECT c.* 
            FROM class c
            INNER JOIN class_student cs ON c.class_id = cs.class_id
            WHERE cs.student_id = %s
            ORDER BY c.datetime DESC
        """
        return Database.execute_query(query, (student_id,))
    
    @staticmethod
    def enroll_student(class_id: int, student_id: int) -> bool:
        """Enroll a student in a class"""
        query = """
            INSERT IGNORE INTO class_student (class_id, student_id)
            VALUES (%s, %s)
        """
        affected = Database.execute_update(query, (class_id, student_id))
        return affected > 0
    
    @staticmethod
    def unenroll_student(class_id: int, student_id: int) -> bool:
        """Remove a student from a class"""
        query = "DELETE FROM class_student WHERE class_id = %s AND student_id = %s"
        affected = Database.execute_update(query, (class_id, student_id))
        return affected > 0
    
    @staticmethod
    def is_enrolled(class_id: int, student_id: int) -> bool:
        """Check if a student is enrolled in a class"""
        query = """
            SELECT COUNT(*) as count 
            FROM class_student 
            WHERE class_id = %s AND student_id = %s
        """
        result = Database.execute_query(query, (class_id, student_id), fetch_one=True)
        return result['count'] > 0 if result else False


class Attendance:
    """Attendance helper functions to record and fetch session attendance."""

    @staticmethod
    def add_attendance(class_id: int, student_id: int, method: str = None, meta: dict = None) -> bool:
        """Insert an attendance row for (class_id, student_id).

        Uses INSERT IGNORE behaviour so repeated check-ins don't create duplicates.
        Returns True if a row was inserted or already exists.
        """
        # Store meta as JSON text if provided
        meta_text = None
        if meta is not None:
            try:
                import json
                meta_text = json.dumps(meta)
            except Exception:
                meta_text = None

        query = """
            INSERT IGNORE INTO attendance (class_id, student_id, method, meta)
            VALUES (%s, %s, %s, %s)
        """
        affected = Database.execute_update(query, (class_id, student_id, method, meta_text))
        # execute_update returns number of affected rows; 0 if duplicate ignored
        return affected >= 0

    @staticmethod
    def get_attendees_by_class(class_id: int):
        """Return attendance rows joined with student information for a class."""
        query = """
            SELECT s.student_id, s.firstname, s.lastname, s.email, s.filiere, a.timestamp, a.method
            FROM attendance a
            JOIN student s ON s.student_id = a.student_id
            WHERE a.class_id = %s
            ORDER BY a.timestamp DESC
        """
        return Database.execute_query(query, (class_id,))

# Helper function to get all filieres (unique values from student table)
def get_all_filieres() -> List[str]:
    """Get all unique filieres from the student table"""
    query = "SELECT DISTINCT filiere FROM student WHERE filiere IS NOT NULL AND filiere != '' ORDER BY filiere"
    results = Database.execute_query(query)
    return [row['filiere'] for row in results] if results else []

