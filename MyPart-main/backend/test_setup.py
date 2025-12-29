"""
Test script to verify Flask, gRPC, and Database setup
"""
import sys

def test_imports():
    """Test if all required modules can be imported"""
    print("Testing imports...")
    
    try:
        from flask import Flask
        print("✓ Flask imported successfully")
    except ImportError as e:
        print(f"✗ Flask import failed: {e}")
        return False
    
    try:
        import grpc
        print("✓ gRPC imported successfully")
    except ImportError as e:
        print(f"✗ gRPC import failed: {e}")
        return False
    
    try:
        from generated import service_pb2, service_pb2_grpc
        print("✓ Generated gRPC modules imported successfully")
    except ImportError as e:
        print(f"✗ Generated gRPC modules import failed: {e}")
        return False
    
    try:
        import pymysql
        print("✓ PyMySQL imported successfully")
    except ImportError as e:
        print(f"✗ PyMySQL import failed: {e}")
        return False
    
    return True

def test_flask_app():
    """Test if Flask app can be created"""
    print("\nTesting Flask app...")
    try:
        from app import app
        print("✓ Flask app imported successfully")
        print(f"  App name: {app.name}")
        return True
    except Exception as e:
        print(f"✗ Flask app test failed: {e}")
        return False

def test_grpc_server():
    """Test if gRPC server can be imported"""
    print("\nTesting gRPC server...")
    try:
        from grpc_server import GreeterServicer, serve
        print("✓ gRPC server imported successfully")
        print("  GreeterServicer class found")
        return True
    except Exception as e:
        print(f"✗ gRPC server test failed: {e}")
        return False

def test_database():
    """Test database connection"""
    print("\nTesting database connection...")
    try:
        from db import Database
        from config import DatabaseConfig
        
        print(f"  Database: {DatabaseConfig.DB_NAME}")
        print(f"  Host: {DatabaseConfig.DB_HOST}:{DatabaseConfig.DB_PORT}")
        print(f"  User: {DatabaseConfig.DB_USER}")
        
        success, message = Database.test_connection()
        if success:
            print(f"✓ Database connection successful: {message}")
            return True
        else:
            print(f"✗ Database connection failed: {message}")
            print("  Make sure WampServer is running and database is initialized.")
            print("  Run: python init_db.py")
            return False
    except Exception as e:
        print(f"✗ Database test failed: {e}")
        return False

if __name__ == "__main__":
    print("=" * 50)
    print("Flask, gRPC, and Database Setup Verification")
    print("=" * 50)
    
    all_passed = True
    all_passed &= test_imports()
    all_passed &= test_flask_app()
    all_passed &= test_grpc_server()
    all_passed &= test_database()
    
    print("\n" + "=" * 50)
    if all_passed:
        print("✓ All tests passed! Flask, gRPC, and Database are set up correctly.")
        sys.exit(0)
    else:
        print("✗ Some tests failed. Please check the errors above.")
        sys.exit(1)

