"""
Script to check if class_name column exists in the class table
and add it if it doesn't exist.
"""
from db import Database
import pymysql

def check_and_add_class_name_column():
    """Check if class_name column exists, add it if it doesn't"""
    try:
        with Database.get_connection() as conn:
            cursor = conn.cursor()
            
            # Check if column exists
            cursor.execute("""
                SELECT COUNT(*) as count
                FROM INFORMATION_SCHEMA.COLUMNS
                WHERE TABLE_SCHEMA = DATABASE()
                AND TABLE_NAME = 'class'
                AND COLUMN_NAME = 'class_name'
            """)
            result = cursor.fetchone()
            
            if result and result[0] > 0:
                print("✓ class_name column already exists in class table")
                return True
            else:
                print("✗ class_name column does NOT exist. Adding it...")
                # Add the column
                cursor.execute("""
                    ALTER TABLE class
                    ADD COLUMN class_name VARCHAR(50)
                """)
                conn.commit()
                print("✓ class_name column added successfully!")
                return True
                
    except pymysql.Error as e:
        print(f"✗ Database error: {e}")
        return False
    except Exception as e:
        print(f"✗ Error: {e}")
        return False

if __name__ == '__main__':
    print("=" * 50)
    print("Checking class_name column in class table")
    print("=" * 50)
    check_and_add_class_name_column()

