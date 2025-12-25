import mysql.connector

def try_connect(port):
    print(f"\nTesting connection on port {port}...")
    try:
        conn = mysql.connector.connect(
            user='root',
            password='',       # Add password if you have one
            host='127.0.0.1',
            port=port,
            database='school_management'
        )
        if conn.is_connected():
            print(f"✅ SUCCESS! Connected to MySQL on port {port}")
            cursor = conn.cursor()
            cursor.execute("SELECT count(*) FROM class")
            result = cursor.fetchone()
            print(f"   Found {result[0]} classes in the database.")
            conn.close()
            return True
    except mysql.connector.Error as err:
        print(f"❌ FAILED on port {port}: {err}")
        return False

if __name__ == "__main__":
    # Try the two most common ports
    success_3306 = try_connect(3306)
    if not success_3306:
        try_connect(3307)