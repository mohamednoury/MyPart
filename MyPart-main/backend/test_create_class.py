"""
Test script to directly test class creation
"""
from models import Class
from datetime import datetime
import uuid

def test_create_class():
    """Test creating a class directly"""
    try:
        print("Testing class creation...")
        print(f"Database connection test...")
        
        from db import Database
        success, message = Database.test_connection()
        print(f"Connection: {success} - {message}")
        
        if not success:
            print("✗ Cannot connect to database. Check your .env file and WampServer.")
            return False
        
        # Test data
        qrcode = str(uuid.uuid4())
        current_datetime = datetime.now().strftime('%Y-%m-%d %H:%M:%S')
        filiere = "Informatique"
        teacher_id = 1
        class_name = "Test Class"
        
        print(f"\nCreating class with:")
        print(f"  qrcode: {qrcode}")
        print(f"  datetime: {current_datetime}")
        print(f"  filiere: {filiere}")
        print(f"  teacher_id: {teacher_id}")
        print(f"  class_name: {class_name}")
        
        class_id = Class.create(
            qrcode=qrcode,
            datetime=current_datetime,
            filiere=filiere,
            teacher_id=teacher_id,
            class_name=class_name
        )
        
        if class_id:
            print(f"\n✓ Class created successfully! ID: {class_id}")
            
            # Try to retrieve it
            created_class = Class.get_by_id(class_id)
            if created_class:
                print(f"✓ Class retrieved: {created_class}")
            else:
                print("⚠ Class created but could not be retrieved")
            
            return True
        else:
            print("\n✗ Failed to create class (returned None)")
            return False
            
    except Exception as e:
        import traceback
        print(f"\n✗ Error: {str(e)}")
        print(f"Traceback:\n{traceback.format_exc()}")
        return False

if __name__ == '__main__':
    print("=" * 50)
    print("Test Class Creation")
    print("=" * 50)
    test_create_class()

