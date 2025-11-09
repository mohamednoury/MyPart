from flask import Flask, jsonify, request
from flask_cors import CORS
from db import Database
from config import DatabaseConfig
from models import Class, Student, get_all_filieres
from datetime import datetime
import uuid

app = Flask(__name__)
# Enable CORS for all routes
CORS(app)

@app.route('/')
def home():
    return jsonify(message="Flask REST API is running!")

@app.route('/api/health')
def health():
    """Health check endpoint with database connection status"""
    db_status, db_message = Database.test_connection()
    
    return jsonify({
        'status': 'running',
        'database': {
            'connected': db_status,
            'message': db_message,
            'name': DatabaseConfig.DB_NAME,
            'host': DatabaseConfig.DB_HOST
        }
    })

@app.route('/api/test-db')
def test_db():
    """Test database connection and return sample query"""
    try:
        # Test connection
        success, message = Database.test_connection()
        if not success:
            return jsonify({
                'status': 'error',
                'message': message
            }), 500
        
        # Try a simple query
        result = Database.execute_query("SELECT DATABASE() as current_db, NOW() as server_time")
        
        return jsonify({
            'status': 'success',
            'message': 'Database connection successful',
            'database': result[0] if result else None,
            'config': {
                'host': DatabaseConfig.DB_HOST,
                'port': DatabaseConfig.DB_PORT,
                'database': DatabaseConfig.DB_NAME,
                'user': DatabaseConfig.DB_USER
            }
        })
    except Exception as e:
        return jsonify({
            'status': 'error',
            'message': str(e)
        }), 500

@app.route('/api/filieres', methods=['GET'])
def get_filieres():
    """Get all unique filieres from the database"""
    try:
        filieres = get_all_filieres()
        # Return in format expected by frontend: [{ filiere: "..." }]
        return jsonify([{'filiere': f} for f in filieres]), 200
    except Exception as e:
        return jsonify({
            'error': 'Failed to fetch filieres',
            'details': str(e)
        }), 500

@app.route('/api/students', methods=['GET'])
def get_students():
    """Get all students, optionally filtered by filiere"""
    try:
        filiere = request.args.get('filiere')
        
        # Get students from database
        students = Student.get_all(filiere=filiere) if filiere else Student.get_all()
        
        # Format response to match frontend expectations
        # Frontend expects: student_id, firstname, lastname, email, filiere
        formatted_students = []
        for student in students:
            formatted_students.append({
                'student_id': student['student_id'],
                'firstname': student['firstname'],
                'lastname': student['lastname'],
                'email': student['email'],
                'filiere': student['filiere']
            })
        
        return jsonify(formatted_students), 200
        
    except Exception as e:
        return jsonify({
            'error': 'Failed to fetch students',
            'details': str(e)
        }), 500

@app.route('/api/students', methods=['POST'])
def create_student():
    """Create a new student"""
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        # Extract required fields
        firstname = data.get('firstname')
        lastname = data.get('lastname')
        email = data.get('email')
        filiere = data.get('filiere')
        
        # Validate required fields
        if not firstname or not lastname or not email or not filiere:
            return jsonify({'error': 'Missing required fields: firstname, lastname, email, filiere'}), 400
        
        # Check if email already exists
        existing_student = Student.get_by_email(email)
        if existing_student:
            return jsonify({'error': 'Email already exists'}), 400
        
        # Generate a default password (in production, this should be handled differently)
        # For now, using a simple default password
        default_password = 'password123'  # In production, generate a secure password or require it
        
        # Create the student
        student_id = Student.create(
            firstname=firstname,
            lastname=lastname,
            email=email,
            password=default_password,  # TODO: Implement proper password handling
            filiere=filiere
        )
        
        if not student_id:
            return jsonify({'error': 'Failed to create student'}), 500
        
        # Get the created student to return
        created_student = Student.get_by_id(student_id)
        
        if not created_student:
            return jsonify({'error': 'Student created but could not be retrieved'}), 500
        
        # Return student data (without password)
        return jsonify({
            'student_id': created_student['student_id'],
            'firstname': created_student['firstname'],
            'lastname': created_student['lastname'],
            'email': created_student['email'],
            'filiere': created_student['filiere']
        }), 201
        
    except Exception as e:
        return jsonify({
            'error': 'Failed to create student',
            'details': str(e)
        }), 500

@app.route('/api/students/<int:student_id>', methods=['GET'])
def get_student_by_id(student_id):
    """Get a single student by ID"""
    try:
        student = Student.get_by_id(student_id)
        
        if not student:
            return jsonify({'error': 'Student not found'}), 404
        
        # Return student data (without password)
        return jsonify({
            'student_id': student['student_id'],
            'firstname': student['firstname'],
            'lastname': student['lastname'],
            'email': student['email'],
            'filiere': student['filiere']
        }), 200
        
    except Exception as e:
        return jsonify({
            'error': 'Failed to fetch student',
            'details': str(e)
        }), 500

@app.route('/api/students/<int:student_id>', methods=['PUT'])
def update_student(student_id):
    """Update a student"""
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        # Check if student exists
        existing_student = Student.get_by_id(student_id)
        if not existing_student:
            return jsonify({'error': 'Student not found'}), 404
        
        # Extract fields
        firstname = data.get('firstname')
        lastname = data.get('lastname')
        email = data.get('email')
        filiere = data.get('filiere')
        
        # Validate required fields
        if not firstname or not lastname or not email or not filiere:
            return jsonify({'error': 'Missing required fields: firstname, lastname, email, filiere'}), 400
        
        # Check if email is being changed and if new email already exists
        if email != existing_student['email']:
            email_exists = Student.get_by_email(email)
            if email_exists:
                return jsonify({'error': 'Email already exists'}), 400
        
        # Update the student
        success = Student.update(
            student_id=student_id,
            firstname=firstname,
            lastname=lastname,
            email=email,
            filiere=filiere
        )
        
        if not success:
            return jsonify({'error': 'Failed to update student'}), 500
        
        # Get the updated student to return
        updated_student = Student.get_by_id(student_id)
        
        if not updated_student:
            return jsonify({'error': 'Student updated but could not be retrieved'}), 500
        
        # Return updated student data (without password)
        return jsonify({
            'student_id': updated_student['student_id'],
            'firstname': updated_student['firstname'],
            'lastname': updated_student['lastname'],
            'email': updated_student['email'],
            'filiere': updated_student['filiere']
        }), 200
        
    except Exception as e:
        return jsonify({
            'error': 'Failed to update student',
            'details': str(e)
        }), 500

@app.route('/api/students/<int:student_id>', methods=['DELETE'])
def delete_student(student_id):
    """Delete a student"""
    try:
        # Check if student exists
        student = Student.get_by_id(student_id)
        if not student:
            return jsonify({'error': 'Student not found'}), 404
        
        # Delete the student
        success = Student.delete(student_id)
        
        if not success:
            return jsonify({'error': 'Failed to delete student'}), 500
        
        return jsonify({'message': 'Student deleted successfully'}), 200
        
    except Exception as e:
        return jsonify({
            'error': 'Failed to delete student',
            'details': str(e)
        }), 500

@app.route('/api/classes', methods=['POST'])
def create_class():
    """Create a new class session with QR code"""
    try:
        # Get request data
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        # Extract required fields
        filiere = data.get('filiere')
        teacher_id = data.get('teacher_id')
        class_name = data.get('course_name') or data.get('class_name')  # Support both field names
        
        # Validate required fields
        if not filiere:
            return jsonify({'error': 'filiere is required'}), 400
        
        if teacher_id is None:
            return jsonify({'error': 'teacher_id is required'}), 400
        
        # Generate unique QR code (using UUID)
        qrcode = str(uuid.uuid4())
        
        # Get current datetime in MySQL format (YYYY-MM-DD HH:MM:SS)
        current_datetime = datetime.now().strftime('%Y-%m-%d %H:%M:%S')
        
        # Create the class in database
        class_id = Class.create(
            qrcode=qrcode,
            datetime=current_datetime,
            filiere=filiere,
            teacher_id=teacher_id,
            class_name=class_name
        )
        
        if not class_id:
            return jsonify({'error': 'Failed to create class'}), 500
        
        # Get the created class to return all data
        created_class = Class.get_by_id(class_id)
        
        if not created_class:
            return jsonify({'error': 'Class created but could not be retrieved'}), 500
        
        # Format datetime for response (ISO format for frontend compatibility)
        datetime_str = created_class['datetime']
        if hasattr(datetime_str, 'isoformat'):
            # It's a datetime object - convert to ISO format
            datetime_str = datetime_str.isoformat()
        elif hasattr(datetime_str, 'strftime'):
            # It's a datetime object but doesn't have isoformat (older Python)
            datetime_str = datetime_str.strftime('%Y-%m-%dT%H:%M:%S')
        elif isinstance(datetime_str, str):
            # Already a string - try to parse and convert to ISO if needed
            try:
                # If it's in MySQL format, convert to ISO
                if ' ' in datetime_str and 'T' not in datetime_str:
                    dt = datetime.strptime(datetime_str, '%Y-%m-%d %H:%M:%S')
                    datetime_str = dt.isoformat()
            except:
                pass
        else:
            # Convert to string
            datetime_str = str(datetime_str)
        
        # Return the created class data (matching frontend SessionInfo interface)
        return jsonify({
            'class_id': created_class['class_id'],
            'qrcode': created_class['qrcode'],
            'datetime': datetime_str,
            'filiere': created_class['filiere'],
            'teacher_id': created_class['teacher_id'],
            'class_name': created_class.get('class_name'),  # Include class_name in response
            'session_id': f"session_{class_id}_{qrcode[:8]}"  # Add session_id for frontend compatibility
        }), 201
        
    except Exception as e:
        import traceback
        error_trace = traceback.format_exc()
        print(f"Error creating class: {str(e)}")
        print(f"Traceback: {error_trace}")
        return jsonify({
            'error': 'Failed to create class',
            'details': str(e),
            'traceback': error_trace if app.debug else None
        }), 500

if __name__ == '__main__':
    app.run(port=5000, debug=True)
