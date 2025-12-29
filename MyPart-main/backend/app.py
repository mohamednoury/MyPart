from flask import Flask, jsonify, request
from flask_cors import CORS
from db import Database
from config import DatabaseConfig
from models import Class, Student, Teacher, get_all_filieres, Attendance
from datetime import datetime
import uuid
import qrcode
import io
import base64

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

@app.route('/api/classes/<int:class_id>/students', methods=['GET'])
def get_class_students(class_id):
    """Get all students who attended (enrolled in) a class/session"""
    try:
        students = []
        from models import ClassStudent
        students = ClassStudent.get_students_by_class(class_id)
        # Format for frontend
        formatted = [
            {
                'student_id': s['student_id'],
                'firstname': s['firstname'],
                'lastname': s['lastname'],
                'email': s['email'],
                'filiere': s['filiere']
            } for s in students
        ]
        return jsonify(formatted), 200
    except Exception as e:
        return jsonify({'error': 'Failed to fetch students for class', 'details': str(e)}), 500


@app.route('/api/sessions/<string:session_identifier>/attendance', methods=['POST'])
def post_session_attendance(session_identifier):
    """Record attendance for a session.

    The session_identifier is expected to be the frontend session_id format
    like 'session_<class_id>_<qrcodeprefix>'. If that cannot be parsed, the
    request body may contain a token (e.g. 'session:<qrcode>') to resolve the
    class via Class.get_by_qrcode.
    """
    try:
        data = request.get_json() or {}
        student_id = data.get('student_id')
        token = data.get('token')
        method = data.get('method')
        meta = data.get('meta')

        if not student_id and not token:
            return jsonify({'error': 'student_id or token required'}), 400

        # Resolve class_id from session_identifier (if possible)
        class_id = None
        try:
            if session_identifier and session_identifier.startswith('session_'):
                parts = session_identifier.split('_')
                if len(parts) >= 2:
                    class_id = int(parts[1])
        except Exception:
            class_id = None

        # If class_id not resolved, try token payload
        if class_id is None and token:
            # Token may be like 'session:<qrcode>' or just the qrcode
            if token.startswith('session:'):
                q = token.split(':', 1)[1]
            else:
                q = token
            c = Class.get_by_qrcode(q)
            if not c:
                return jsonify({'error': 'Invalid token or session not found'}), 404
            class_id = c.get('class_id')

        if class_id is None:
            return jsonify({'error': 'Could not resolve class for session'}), 400

        # Validate student exists
        student = Student.get_by_id(int(student_id)) if student_id else None
        if student_id and not student:
            return jsonify({'error': 'Student not found'}), 404

        # Add attendance (INSERT IGNORE semantics inside model)
        ok = Attendance.add_attendance(class_id=int(class_id), student_id=int(student_id) if student_id else None, method=method, meta=meta)

        return jsonify({'message': 'Attendance recorded'}), 201
    except Exception as e:
        return jsonify({'error': 'Failed to record attendance', 'details': str(e)}), 500


@app.route('/api/sessions/<string:session_identifier>/attendees', methods=['GET'])
def get_session_attendees(session_identifier):
    """Return students who have attendance rows for the given session identifier."""
    try:
        # Resolve class_id similarly to POST
        class_id = None
        try:
            if session_identifier and session_identifier.startswith('session_'):
                parts = session_identifier.split('_')
                if len(parts) >= 2:
                    class_id = int(parts[1])
        except Exception:
            class_id = None

        # Fallback to query param token
        if class_id is None:
            token = request.args.get('token')
            if token:
                if token.startswith('session:'):
                    q = token.split(':', 1)[1]
                else:
                    q = token
                c = Class.get_by_qrcode(q)
                if c:
                    class_id = c.get('class_id')

        if class_id is None:
            return jsonify({'error': 'Could not resolve class for session'}), 400

        rows = Attendance.get_attendees_by_class(int(class_id))
        # Format timestamps to ISO strings if needed
        formatted = []
        for r in rows:
            ts = r.get('timestamp')
            if hasattr(ts, 'isoformat'):
                ts_val = ts.isoformat()
            else:
                ts_val = str(ts)
            formatted.append({
                'student_id': r.get('student_id'),
                'firstname': r.get('firstname'),
                'lastname': r.get('lastname'),
                'email': r.get('email'),
                'filiere': r.get('filiere'),
                'timestamp': ts_val,
                'method': r.get('method')
            })

        return jsonify(formatted), 200
    except Exception as e:
        return jsonify({'error': 'Failed to fetch attendees', 'details': str(e)}), 500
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
        qrcode_str = str(uuid.uuid4())
        
        # Get current datetime in MySQL format (YYYY-MM-DD HH:MM:SS)
        current_datetime = datetime.now().strftime('%Y-%m-%d %H:%M:%S')
        
        # Create the class in database
        class_id = Class.create(
            qrcode=qrcode_str,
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
        
        # Generate a real QR code image (PNG, base64-encoded as data URL)
        qr = qrcode.QRCode(
            version=1,
            error_correction=qrcode.constants.ERROR_CORRECT_L,
            box_size=10,
            border=4,
        )
        # The QR code can encode the session URL, or just the qrcode string
        qr_data = f"session:{created_class['qrcode']}"
        qr.add_data(qr_data)
        qr.make(fit=True)
        img = qr.make_image(fill_color="black", back_color="white")
        buf = io.BytesIO()
        img.save(buf, format="PNG")
        img_bytes = buf.getvalue()
        img_b64 = base64.b64encode(img_bytes).decode('utf-8')
        qr_data_url = f"data:image/png;base64,{img_b64}"

        # Return the created class data (matching frontend SessionInfo interface)
        return jsonify({
            'class_id': created_class['class_id'],
            'qrcode': qr_data_url,
            'datetime': datetime_str,
            'filiere': created_class['filiere'],
            'teacher_id': created_class['teacher_id'],
            'class_name': created_class.get('class_name'),  # Include class_name in response
            'session_id': f"session_{class_id}_{created_class['qrcode'][:8]}"  # Add session_id for frontend compatibility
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

@app.route('/api/classes', methods=['GET'])
def list_classes():
    """List classes (sessions), optionally filtered by filiere or teacher_id"""
    try:
        filiere = request.args.get('filiere')
        teacher_id_param = request.args.get('teacher_id')

        # Fetch classes from DB
        classes = Class.get_all(filiere=filiere) if filiere else Class.get_all()

        results = []
        for c in classes:
            # Parse/normalize datetime to ISO string
            dt_value = c.get('datetime')
            dt_str = None
            if hasattr(dt_value, 'isoformat'):
                dt_str = dt_value.isoformat()
            elif isinstance(dt_value, str):
                try:
                    if ' ' in dt_value and 'T' not in dt_value:
                        dt_parsed = datetime.strptime(dt_value, '%Y-%m-%d %H:%M:%S')
                        dt_str = dt_parsed.isoformat()
                    else:
                        dt_str = dt_value
                except Exception:
                    dt_str = str(dt_value)
            else:
                dt_str = str(dt_value)

            # Teacher info
            teacher_id_val = c.get('teacher_id')
            teacher_name = None
            if teacher_id_val is not None:
                t = Teacher.get_by_id(teacher_id_val)
                if t:
                    teacher_name = f"{t.get('firstname','')} {t.get('lastname','')}".strip()

            # Optional filter by teacher_id
            if teacher_id_param is not None:
                try:
                    if int(teacher_id_param) != (teacher_id_val if teacher_id_val is not None else -1):
                        continue
                except ValueError:
                    pass

            # Compute a stable session_id compatible with frontend expectations
            session_id = f"session_{c.get('class_id')}_{(c.get('qrcode') or '')[:8]}"

            # Basic active flag (default true; refine as needed)
            is_active = True

            results.append({
                'session_id': session_id,
                'class_id': c.get('class_id'),
                'course_name': c.get('class_name') or 'Course',
                'qrcode': c.get('qrcode'),
                'datetime': dt_str,
                'filiere': c.get('filiere'),
                'teacher_id': teacher_id_val,
                'teacher_name': teacher_name or 'Unknown',
                'is_active': is_active,
            })

        # Newest first by datetime if possible
        try:
            results.sort(key=lambda x: x.get('datetime') or '', reverse=True)
        except Exception:
            pass

        return jsonify(results), 200
    except Exception as e:
        return jsonify({
            'error': 'Failed to list classes',
            'details': str(e)
        }), 500

@app.route('/api/classes/<int:class_id>', methods=['GET'])
def get_class(class_id):
    """Get a single class by class_id in Session format"""
    try:
        c = Class.get_by_id(class_id)
        if not c:
            return jsonify({'error': 'Class not found'}), 404

        # Normalize datetime
        dt_value = c.get('datetime')
        if hasattr(dt_value, 'isoformat'):
            dt_str = dt_value.isoformat()
        elif isinstance(dt_value, str):
            try:
                if ' ' in dt_value and 'T' not in dt_value:
                    dt_parsed = datetime.strptime(dt_value, '%Y-%m-%d %H:%M:%S')
                    dt_str = dt_parsed.isoformat()
                else:
                    dt_str = dt_value
            except Exception:
                dt_str = str(dt_value)
        else:
            dt_str = str(dt_value)

        teacher_id_val = c.get('teacher_id')
        teacher_name = None
        if teacher_id_val is not None:
            t = Teacher.get_by_id(teacher_id_val)
            if t:
                teacher_name = f"{t.get('firstname','')} {t.get('lastname','')}".strip()

        session_id = f"session_{c.get('class_id')}_{(c.get('qrcode') or '')[:8]}"

        return jsonify({
            'session_id': session_id,
            'class_id': c.get('class_id'),
            'course_name': c.get('class_name') or 'Course',
            'qrcode': c.get('qrcode'),
            'datetime': dt_str,
            'filiere': c.get('filiere'),
            'teacher_id': teacher_id_val,
            'teacher_name': teacher_name or 'Unknown',
            'is_active': True,
        }), 200
    except Exception as e:
        return jsonify({'error': 'Failed to fetch class', 'details': str(e)}), 500

@app.route('/api/classes/<int:class_id>', methods=['DELETE'])
def delete_class(class_id):
    """Delete a class by ID"""
    try:
        existing = Class.get_by_id(class_id)
        if not existing:
            return jsonify({'error': 'Class not found'}), 404
        success = Class.delete(class_id)
        if not success:
            return jsonify({'error': 'Failed to delete class'}), 500
        return jsonify({'message': 'Class deleted successfully'}), 200
    except Exception as e:
        return jsonify({'error': 'Failed to delete class', 'details': str(e)}), 500

@app.route('/api/attend_session', methods=['POST'])
def attend_session():
    """Mark attendance when student scans QR code.
    
    Request body:
    - qrcode: The QR code string from the class
    - student_id: The ID of the student (bypassing login for now)
    
    This endpoint:
    1. Validates the QR code and finds the corresponding class
    2. Validates the student exists
    3. Marks attendance in the attendance table
    """
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        qrcode_str = data.get('qrcode')
        student_id = data.get('student_id')
        
        # Validate required fields
        if not qrcode_str:
            return jsonify({'error': 'qrcode is required'}), 400
        
        if not student_id:
            return jsonify({'error': 'student_id is required'}), 400
        
        # Find the class by QR code
        class_session = Class.get_by_qrcode(qrcode_str)
        if not class_session:
            return jsonify({'error': 'Invalid QR code - session not found'}), 404
        
        # Validate student exists
        student = Student.get_by_id(student_id)
        if not student:
            return jsonify({'error': 'Student not found'}), 404
        
        class_id = class_session['class_id']
        
        # Mark attendance (INSERT IGNORE semantics prevent duplicates)
        success = Attendance.add_attendance(
            class_id=class_id,
            student_id=student_id,
            method='qr',
            meta={'device': 'mobile', 'scanned_at': datetime.now().isoformat()}
        )
        
        if success:
            return jsonify({
                'message': 'Attendance marked successfully',
                'student': {
                    'student_id': student['student_id'],
                    'firstname': student['firstname'],
                    'lastname': student['lastname'],
                    'filiere': student['filiere']
                },
                'session': {
                    'class_id': class_id,
                    'class_name': class_session.get('class_name'),
                    'filiere': class_session.get('filiere'),
                    'datetime': str(class_session.get('datetime'))
                }
            }), 201
        else:
            return jsonify({'error': 'Failed to mark attendance'}), 500
            
    except Exception as e:
        import traceback
        error_trace = traceback.format_exc()
        print(f"Error in attend_session: {str(e)}")
        print(f"Traceback: {error_trace}")
        return jsonify({
            'error': 'Failed to mark attendance',
            'details': str(e)
        }), 500

if __name__ == '__main__':
    app.run(port=5000, debug=True)
