"""
Database connection utility for MariaDB/MySQL
"""
import pymysql
from pymysql.cursors import DictCursor
from contextlib import contextmanager
from config import DatabaseConfig

class Database:
    """Database connection manager"""
    
    @staticmethod
    @contextmanager
    def get_connection(include_db=True):
        """
        Get a database connection using context manager.
        
        Usage:
            with Database.get_connection() as conn:
                cursor = conn.cursor()
                cursor.execute("SELECT * FROM students")
                results = cursor.fetchall()
        """
        conn = None
        try:
            params = DatabaseConfig.get_connection_params(include_db=include_db)
            conn = pymysql.connect(**params)
            yield conn
            conn.commit()
        except Exception as e:
            if conn:
                conn.rollback()
            raise e
        finally:
            if conn:
                conn.close()
    
    @staticmethod
    def execute_query(query, params=None, fetch_one=False, fetch_all=True):
        """
        Execute a SELECT query and return results.
        
        Args:
            query: SQL query string
            params: Query parameters (tuple or dict)
            fetch_one: If True, return single row
            fetch_all: If True, return all rows (default)
        
        Returns:
            Query results as list of dicts or single dict
        """
        with Database.get_connection() as conn:
            cursor = conn.cursor(DictCursor)
            cursor.execute(query, params)
            
            if fetch_one:
                return cursor.fetchone()
            elif fetch_all:
                return cursor.fetchall()
            else:
                return None
    
    @staticmethod
    def execute_update(query, params=None):
        """
        Execute an INSERT, UPDATE, or DELETE query.
        
        Args:
            query: SQL query string
            params: Query parameters (tuple or dict)
        
        Returns:
            Number of affected rows
        """
        try:
            with Database.get_connection() as conn:
                cursor = conn.cursor()
                affected_rows = cursor.execute(query, params)
                conn.commit()
                return affected_rows
        except Exception as e:
            print(f"Database error in execute_update: {str(e)}")
            print(f"Query: {query}")
            print(f"Params: {params}")
            raise
    
    @staticmethod
    def execute_many(query, params_list):
        """
        Execute a query multiple times with different parameters.
        
        Args:
            query: SQL query string
            params_list: List of parameter tuples/dicts
        
        Returns:
            Number of affected rows
        """
        with Database.get_connection() as conn:
            cursor = conn.cursor()
            affected_rows = cursor.executemany(query, params_list)
            conn.commit()
            return affected_rows
    
    @staticmethod
    def test_connection():
        """Test database connection"""
        try:
            with Database.get_connection() as conn:
                cursor = conn.cursor()
                cursor.execute("SELECT 1")
                cursor.fetchone()
                return True, "Connection successful"
        except pymysql.Error as e:
            return False, f"Connection failed: {str(e)}"
        except Exception as e:
            return False, f"Unexpected error: {str(e)}"

