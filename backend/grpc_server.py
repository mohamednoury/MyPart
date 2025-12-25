import sys
import os
import time
import traceback
from concurrent import futures
import grpc
import mysql.connector
from datetime import datetime, timedelta

# Fix path to find generated files
sys.path.append(os.path.join(os.path.dirname(__file__), 'generated'))

from generated import service_pb2, service_pb2_grpc

# Database Configuration
DB_CONFIG = {
    'user': 'root',
    'password': '',       
    'host': '127.0.0.1',
    'port': 3306,
    'database': 'school_management',
    'use_pure': True  # <--- CRITICAL FIX: Prevents binary crashes
}

def get_db_connection():
    return mysql.connector.connect(**DB_CONFIG)

class GreeterServicer(service_pb2_grpc.GreeterServicer):
    def SayHello(self, request, context):
        return service_pb2.HelloReply(message=f"Hello, {request.name}!")

    def GetSessions(self, request, context):
        print("Received GetSessions request via gRPC")
        sessions_list = []
        conn = None
        cursor = None
        
        try:
            conn = get_db_connection()
            # use_pure=True usually returns dicts if configured, but let's be explicit
            cursor = conn.cursor(dictionary=True)
            
            query = """
                SELECT 
                    c.class_id, 
                    c.class_name, 
                    c.filiere, 
                    c.datetime,
                    c.qrcode,
                    t.lastname as teacher_lastname
                FROM class c
                LEFT JOIN teacher t ON c.teacher_id = t.teacher_id
                ORDER BY c.datetime DESC
            """
            
            cursor.execute(query)
            rows = cursor.fetchall()
            
            for row in rows:
                # Handle datetime logic safely
                class_time = row['datetime']
                is_active = True 
                
                # Ensure we have a valid datetime object for calculation
                if isinstance(class_time, datetime):
                    if (datetime.now() - class_time) > timedelta(hours=4):
                        is_active = False
                
                # Create session object
                session_proto = service_pb2.Session(
                    session_id=str(row['class_id']),
                    course_name=row['class_name'] if row['class_name'] else "Unnamed Class",
                    filiere=row['filiere'],
                    datetime=str(row['datetime']),
                    teacher_name=row['teacher_lastname'] if row['teacher_lastname'] else "Unknown",
                    qrcode=row['qrcode'] if row['qrcode'] else "",
                    is_active=is_active
                )
                sessions_list.append(session_proto)
                
        except Exception as e:
            # Print the FULL error so we know why it fails
            print("CRITICAL ERROR in GetSessions:")
            traceback.print_exc()
            
            context.set_code(grpc.StatusCode.INTERNAL)
            context.set_details(f"Server Error: {str(e)}")
            return service_pb2.SessionList()
            
        finally:
            # Safely close resources
            if cursor:
                cursor.close()
            if conn:
                conn.close()

        print(f"Returning {len(sessions_list)} sessions")
        return service_pb2.SessionList(sessions=sessions_list)

def serve():
    server = grpc.server(futures.ThreadPoolExecutor(max_workers=10))
    service_pb2_grpc.add_GreeterServicer_to_server(GreeterServicer(), server)
    server.add_insecure_port('[::]:50051')
    print("gRPC server running on port 50051...")
    server.start()
    
    # Keep the main thread alive
    try:
        server.wait_for_termination()
    except KeyboardInterrupt:
        print("Stopping server...")
        server.stop(0)

if __name__ == '__main__':
    serve()