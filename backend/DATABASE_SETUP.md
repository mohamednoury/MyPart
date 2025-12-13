# Database Setup Guide

## MariaDB/MySQL Setup with WampServer

This guide will help you set up the `school_management` database using MariaDB/MySQL with WampServer.

## Prerequisites

1. **WampServer installed and running**
   - Make sure WampServer is running (green icon in system tray)
   - MySQL/MariaDB service should be active

2. **Python dependencies installed**
   ```bash
   pip install -r requirements.txt
   ```

## Configuration

### Step 1: Create .env file

Create a `.env` file in the project root with the following content:

```env
# Database Configuration for MariaDB/MySQL (WampServer)
DB_HOST=127.0.0.1
DB_PORT=3307
DB_USER=root
DB_PASSWORD=
DB_NAME=school_management
```

**Note:** 
- Default port is **3307** (as shown in your phpMyAdmin dump)
- If your WampServer MySQL uses a different port, update `DB_PORT`
- If your WampServer MySQL has a password, set `DB_PASSWORD=your_password`
- Default WampServer MySQL user is `root` with no password

### Step 2: Verify the Database

Run the database verification script:

```bash
cd backend
python init_db.py
```

This script will:
- Verify the `school_management` database exists
- Check that all required tables exist (student, teacher, class, class_student)
- Display table structures and record counts

**Note:** The database and tables should already exist. This script only verifies the setup.

### Step 3: Test the Connection

Test the database connection:

```bash
cd backend
python test_setup.py
```

Or test via Flask API:

```bash
# Start Flask server
python app.py

# In another terminal, test the connection
curl http://localhost:5000/api/test-db
```

## Database Schema

The existing database contains the following tables:

1. **student** - Student information
   - `student_id` (PK), `firstname`, `lastname`, `email`, `password`, `filiere`

2. **teacher** - Teacher information
   - `teacher_id` (PK), `firstname`, `lastname`, `email`, `password`

3. **class** - Class/session information
   - `class_id` (PK), `qrcode`, `datetime`, `filiere`, `teacher_id` (FK), `class_name`

4. **class_student** - Many-to-many relationship between classes and students
   - `class_id` (PK, FK), `student_id` (PK, FK)

## Using the Database in Your Code

### Using Model Helpers (Recommended)

```python
from models import Student, Teacher, Class, ClassStudent

# Get all students
students = Student.get_all()

# Get students by filiere
students = Student.get_all(filiere="Informatique")

# Get a student by ID
student = Student.get_by_id(1)

# Create a new student
student_id = Student.create(
    firstname="John",
    lastname="Doe",
    email="john@example.com",
    password="hashed_password",
    filiere="Informatique"
)

# Update a student
Student.update(student_id, firstname="Jane")

# Get classes for a student
classes = ClassStudent.get_classes_by_student(student_id)

# Enroll a student in a class
ClassStudent.enroll_student(class_id=1, student_id=student_id)
```

### Direct Database Queries

```python
from db import Database

# Execute a SELECT query
students = Database.execute_query("SELECT * FROM student WHERE filiere = %s", ("Informatique",))

# Execute an INSERT
Database.execute_update(
    "INSERT INTO student (firstname, lastname, email, password, filiere) VALUES (%s, %s, %s, %s, %s)",
    ("John", "Doe", "john@example.com", "password", "Informatique")
)

# Using context manager for complex operations
with Database.get_connection() as conn:
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM student")
    results = cursor.fetchall()
```

## Troubleshooting

### Connection Refused
- Make sure WampServer is running
- Check that MySQL service is active (green in WampServer)
- Verify DB_HOST and DB_PORT in .env file

### Access Denied
- Check DB_USER and DB_PASSWORD in .env file
- Default WampServer MySQL user is `root` with no password
- If you set a password, make sure it's correct

### Database Doesn't Exist
- The database should already exist. If not, create it using phpMyAdmin or SQL
- Run `python backend/init_db.py` to verify the database setup

### Module Not Found
- Make sure you've installed dependencies: `pip install -r requirements.txt`
- Make sure you're running commands from the correct directory

## WampServer MySQL Configuration

If you need to configure MySQL in WampServer:

1. Click WampServer icon → MySQL → MySQL console
2. Or use phpMyAdmin: http://localhost/phpmyadmin
3. Default credentials:
   - User: `root`
   - Password: (empty by default)

## Next Steps

After setting up the database, you can:
- Add more API endpoints in `app.py`
- Create database models/helpers
- Implement CRUD operations for your entities
- Connect the frontend to use the Flask API

