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
    
    # Step 3: Get table counts
    print("\n[3/3] Checking table data...")
    get_table_counts()
    
    print("\n" + "=" * 50)
    print("✓ Database verification completed successfully!")
    print("=" * 50)
    print("\nYour database is ready to use!")
    print("Tables: student, teacher, class, class_student")

if __name__ == '__main__':
    main()

