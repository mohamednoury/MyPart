"""
Database verification script for school_management database.
This script verifies the existing database and tables.
"""
import pymysql
from config import DatabaseConfig
import sys

def verify_database():
    """Verify the school_management database exists"""
    try:
        # Connect without specifying database
        conn = pymysql.connect(
            host=DatabaseConfig.DB_HOST,
            port=DatabaseConfig.DB_PORT,
            user=DatabaseConfig.DB_USER,
            password=DatabaseConfig.DB_PASSWORD,
            charset='latin1'
        )
        
        cursor = conn.cursor()
        
        # Check if database exists
        cursor.execute("SHOW DATABASES LIKE %s", (DatabaseConfig.DB_NAME,))
        result = cursor.fetchone()
        
        if result:
            print(f"✓ Database '{DatabaseConfig.DB_NAME}' exists")
        else:
            print(f"✗ Database '{DatabaseConfig.DB_NAME}' does not exist")
            print("  Please create the database first using phpMyAdmin or SQL")
            cursor.close()
            conn.close()
            return False
        
        cursor.close()
        conn.close()
        
        return True
    except pymysql.Error as e:
        print(f"✗ Error connecting to database server: {e}")
        return False

def verify_tables():
    """Verify that all required tables exist"""
    try:
        from db import Database
        
        # Expected tables based on existing schema
        expected_tables = ['student', 'teacher', 'class', 'class_student']
        
        with Database.get_connection() as conn:
            cursor = conn.cursor()
            
            # Get list of existing tables
            cursor.execute("SHOW TABLES")
            existing_tables = [row[0] for row in cursor.fetchall()]
            
            print(f"\nFound {len(existing_tables)} table(s) in database:")
            for table in existing_tables:
                print(f"  - {table}")
            
            # Check if all expected tables exist
            missing_tables = [t for t in expected_tables if t not in existing_tables]
            
            if missing_tables:
                print(f"\n✗ Missing tables: {', '.join(missing_tables)}")
                return False
            
            print(f"\n✓ All required tables exist: {', '.join(expected_tables)}")
            
            # Show table structures
            print("\nTable structures:")
            for table in expected_tables:
                cursor.execute(f"DESCRIBE {table}")
                columns = cursor.fetchall()
                print(f"\n  {table}:")
                for col in columns:
                    print(f"    - {col[0]} ({col[1]})")
            
            return True
            
    except Exception as e:
        print(f"✗ Error verifying tables: {e}")
        return False

def get_table_counts():
    """Get record counts from each table"""
    try:
        from db import Database
        
        tables = ['student', 'teacher', 'class', 'class_student']
        
        print("\nTable record counts:")
        with Database.get_connection() as conn:
            cursor = conn.cursor()
            
            for table in tables:
                try:
                    cursor.execute(f"SELECT COUNT(*) FROM {table}")
                    count = cursor.fetchone()[0]
                    print(f"  {table}: {count} record(s)")
                except pymysql.Error as e:
                    print(f"  {table}: Error - {e}")
            
            return True
            
    except Exception as e:
        print(f"⚠ Warning: Could not get table counts: {e}")
        return False


def create_attendance_table():
    """Create the attendance table if it doesn't exist.

    This helper will:
    - Verify `class` and `student` tables exist
    - Convert them to InnoDB if they are not (foreign keys require InnoDB)
    - Create the `attendance` table with proper foreign keys
    """
    try:
        from db import Database
        db_name = DatabaseConfig.DB_NAME

        with Database.get_connection() as conn:
            cursor = conn.cursor()

            # Check existing relevant tables and engines
            cursor.execute(
                "SELECT TABLE_NAME, ENGINE FROM information_schema.TABLES WHERE TABLE_SCHEMA = %s AND TABLE_NAME IN ('class','student','attendance')",
                (db_name,)
            )
            rows = cursor.fetchall()
            existing = {r[0]: r[1] for r in rows}

            if 'attendance' in existing:
                print("✓ 'attendance' table already exists, skipping creation.")
                return True

            # Ensure class and student exist
            missing = [t for t in ('class', 'student') if t not in existing]
            if missing:
                print(f"✗ Cannot create attendance table: missing tables: {', '.join(missing)}")
                return False

            # Convert class and student to InnoDB if they are not InnoDB
            for tbl in ('class', 'student'):
                engine = existing.get(tbl)
                if engine is None:
                    continue
                if engine.upper() != 'INNODB':
                    print(f"Converting table '{tbl}' from {engine} to InnoDB (required for foreign keys)")
                    try:
                        cursor.execute(f"ALTER TABLE `{tbl}` ENGINE=InnoDB")
                    except Exception as e:
                        print(f"Failed to convert table {tbl} to InnoDB: {e}")
                        return False

            # Create attendance table with foreign keys
            create_sql = '''
CREATE TABLE IF NOT EXISTS `attendance` (
  `attendance_id` int(11) NOT NULL AUTO_INCREMENT,
  `class_id` int(11) NOT NULL,
  `student_id` int(11) NOT NULL,
  `timestamp` datetime DEFAULT CURRENT_TIMESTAMP,
  `method` varchar(64) DEFAULT NULL,
  `meta` text DEFAULT NULL,
  PRIMARY KEY (`attendance_id`),
  UNIQUE KEY `uniq_attendance` (`class_id`,`student_id`),
  KEY `idx_class` (`class_id`),
  KEY `idx_student` (`student_id`),
  CONSTRAINT `fk_attendance_class` FOREIGN KEY (`class_id`) REFERENCES `class` (`class_id`) ON DELETE CASCADE,
  CONSTRAINT `fk_attendance_student` FOREIGN KEY (`student_id`) REFERENCES `student` (`student_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
'''
            try:
                cursor.execute(create_sql)
                print("✓ 'attendance' table created successfully.")
            except Exception as e:
                print(f"✗ Failed to create 'attendance' table: {e}")
                return False

        return True
    except Exception as e:
        print(f"✗ Error creating attendance table: {e}")
        return False

def main():
    """Main verification function"""
    print("=" * 50)
    print("School Management Database Verification")
    print("=" * 50)
    print(f"\nDatabase: {DatabaseConfig.DB_NAME}")
    print(f"Host: {DatabaseConfig.DB_HOST}:{DatabaseConfig.DB_PORT}")
    print(f"User: {DatabaseConfig.DB_USER}")
    print("\n" + "-" * 50)
    
    # Step 1: Verify database exists
    print("\n[1/3] Verifying database...")
    if not verify_database():
        print("\n✗ Database verification failed. Exiting.")
        sys.exit(1)
    
    # Step 2: Verify tables exist
    print("\n[2/3] Verifying tables...")
    if not verify_tables():
        print("\n✗ Table verification failed. Exiting.")
        sys.exit(1)
    
    # Step 3: Ensure attendance table exists (create if missing)
    print("\n[3/4] Ensuring attendance table exists...")
    created = create_attendance_table()
    if not created:
        print("\n✗ Attendance table was not created. Please inspect the errors above.")

    # Step 4: Get table counts
    print("\n[4/4] Checking table data...")
    get_table_counts()
    
    print("\n" + "=" * 50)
    print("✓ Database verification completed successfully!")
    print("=" * 50)
    print("\nYour database is ready to use!")
    print("Tables: student, teacher, class, class_student")

if __name__ == '__main__':
    main()

