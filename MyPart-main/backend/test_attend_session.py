"""
Test the attend_session endpoint
"""
import requests
import json

BASE_URL = "http://localhost:5000"

def test_attend_session():
    """Test marking attendance via QR code scan"""
    
    # Test data - you'll need to adjust these based on your actual database
    test_data = {
        "qrcode": "qr001.png",  # From the SQL dump, this is a valid QR code
        "student_id": 1  # Sara Ait Taleb from the SQL dump
    }
    
    print("Testing attend_session endpoint...")
    print(f"Request data: {json.dumps(test_data, indent=2)}")
    
    try:
        response = requests.post(
            f"{BASE_URL}/api/attend_session",
            json=test_data,
            headers={"Content-Type": "application/json"}
        )
        
        print(f"\nStatus Code: {response.status_code}")
        print(f"Response: {json.dumps(response.json(), indent=2)}")
        
        if response.status_code == 201:
            print("\n✓ SUCCESS: Attendance marked successfully!")
        else:
            print(f"\n✗ FAILED: {response.json().get('error', 'Unknown error')}")
            
    except requests.exceptions.ConnectionError:
        print("\n✗ ERROR: Could not connect to backend. Make sure Flask is running on port 5000")
    except Exception as e:
        print(f"\n✗ ERROR: {str(e)}")

def test_invalid_qrcode():
    """Test with invalid QR code"""
    test_data = {
        "qrcode": "invalid-qr-code-12345",
        "student_id": 1
    }
    
    print("\n\nTesting with invalid QR code...")
    print(f"Request data: {json.dumps(test_data, indent=2)}")
    
    try:
        response = requests.post(
            f"{BASE_URL}/api/attend_session",
            json=test_data,
            headers={"Content-Type": "application/json"}
        )
        
        print(f"\nStatus Code: {response.status_code}")
        print(f"Response: {json.dumps(response.json(), indent=2)}")
        
        if response.status_code == 404:
            print("\n✓ SUCCESS: Correctly rejected invalid QR code")
        else:
            print("\n✗ FAILED: Should have returned 404 for invalid QR code")
            
    except Exception as e:
        print(f"\n✗ ERROR: {str(e)}")

def test_invalid_student():
    """Test with invalid student ID"""
    test_data = {
        "qrcode": "qr001.png",
        "student_id": 99999
    }
    
    print("\n\nTesting with invalid student ID...")
    print(f"Request data: {json.dumps(test_data, indent=2)}")
    
    try:
        response = requests.post(
            f"{BASE_URL}/api/attend_session",
            json=test_data,
            headers={"Content-Type": "application/json"}
        )
        
        print(f"\nStatus Code: {response.status_code}")
        print(f"Response: {json.dumps(response.json(), indent=2)}")
        
        if response.status_code == 404:
            print("\n✓ SUCCESS: Correctly rejected invalid student ID")
        else:
            print("\n✗ FAILED: Should have returned 404 for invalid student")
            
    except Exception as e:
        print(f"\n✗ ERROR: {str(e)}")

if __name__ == "__main__":
    print("=" * 60)
    print("ATTENDANCE API ENDPOINT TESTS")
    print("=" * 60)
    
    test_attend_session()
    test_invalid_qrcode()
    test_invalid_student()
    
    print("\n" + "=" * 60)
    print("TESTS COMPLETED")
    print("=" * 60)
