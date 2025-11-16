'use client';

import { useState, useEffect } from 'react';

interface BackendStatus {
  status: string;
  backend?: string;
  api_url?: string;
  database?: string;
  studentCount?: number;
  teacherCount?: number;
  error?: string;
  config?: {
    api_url: string;
    message?: string;
  };
}

export default function SetupPage() {
  const [backendStatus, setBackendStatus] = useState<BackendStatus | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkBackend();
  }, []);

  const checkBackend = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/test-db');
      const data = await response.json();
      setBackendStatus(data);
    } catch {
      setBackendStatus({
        status: 'Error',
        error: 'Failed to connect to Next.js API'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">
          Backend Setup Status
        </h1>

        {/* Demo Mode Banner */}
        <div className="bg-purple-50 dark:bg-purple-900 border border-purple-200 dark:border-purple-700 rounded-lg p-4 mb-6">
          <div className="flex items-start">
            <div className="shrink-0">
              <svg className="h-6 w-6 text-purple-600 dark:text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="ml-3 flex-1">
              <h3 className="text-sm font-medium text-purple-900 dark:text-purple-200 flex items-center">
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
                </svg>
                Demo Mode Active
              </h3>
              <div className="mt-2 text-sm text-purple-700 dark:text-purple-300">
                <p>The app is currently using <strong>mock data</strong> for demonstration. All features are fully functional!</p>
                <p className="mt-2">
                  To switch to real Flask API: Set <code className="bg-purple-100 dark:bg-purple-800 px-2 py-1 rounded">NEXT_PUBLIC_USE_MOCK_DATA=false</code> in .env.local
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 mb-6 border border-transparent dark:border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Connection Status</h2>
            <button
              onClick={checkBackend}
              disabled={loading}
              className="px-4 py-2 bg-blue-600 dark:bg-blue-600 text-white rounded-md hover:bg-blue-700 dark:hover:bg-blue-700 disabled:bg-gray-400 dark:disabled:bg-gray-600 flex items-center"
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Checking...
                </>
              ) : (
                <>
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  Refresh
                </>
              )}
            </button>
          </div>

          {loading ? (
            <p className="text-gray-600 dark:text-gray-400">Checking Flask backend connection...</p>
          ) : backendStatus?.status === 'Connected' ? (
            <div className="space-y-4">
              <div className="p-4 bg-green-50 dark:bg-green-900 border border-green-200 dark:border-green-700 rounded-md">
                <h3 className="text-green-800 dark:text-green-200 font-semibold mb-2 flex items-center">
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Connected Successfully!
                </h3>
                <div className="text-sm text-green-700 dark:text-green-300 space-y-1">
                  <p>Backend: {backendStatus.backend}</p>
                  <p>API URL: {backendStatus.api_url}</p>
                  {backendStatus.database && <p>Database: {backendStatus.database}</p>}
                  {typeof backendStatus.studentCount !== 'undefined' && (
                    <p>Students: {backendStatus.studentCount}</p>
                  )}
                  {typeof backendStatus.teacherCount !== 'undefined' && (
                    <p>Teachers: {backendStatus.teacherCount}</p>
                  )}
                </div>
              </div>

              {backendStatus.studentCount === 0 && (
                <div className="p-4 bg-yellow-50 dark:bg-yellow-900 border border-yellow-200 dark:border-yellow-700 rounded-md">
                  <h3 className="text-yellow-800 dark:text-yellow-200 font-semibold mb-2 flex items-center">
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                    No Data Found
                  </h3>
                  <p className="text-sm text-yellow-700 dark:text-yellow-300">
                    The backend is connected but has no students. Your teammate should populate the database.
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="p-4 bg-red-50 dark:bg-red-900 border border-red-200 dark:border-red-700 rounded-md">
              <h3 className="text-red-800 dark:text-red-200 font-semibold mb-2 flex items-center">
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Connection Failed
              </h3>
              <p className="text-sm text-red-700 dark:text-red-300 mb-4">{backendStatus?.error}</p>
              
              {backendStatus?.config && (
                <div className="text-sm text-red-700 dark:text-red-300 space-y-1 mb-4">
                  <p><strong>Configuration:</strong></p>
                  <p>API URL: {backendStatus.config.api_url}</p>
                  {backendStatus.config.message && <p>{backendStatus.config.message}</p>}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border border-transparent dark:border-gray-700">
          <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Setup Instructions</h2>
          
          <div className="space-y-6">
            <div className="p-4 bg-blue-50 dark:bg-blue-900 border border-blue-200 dark:border-blue-700 rounded-md">
              <h3 className="text-blue-900 dark:text-blue-200 font-semibold mb-2 flex items-center">
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Architecture
              </h3>
              <p className="text-sm text-blue-800 dark:text-blue-300 mb-2">
                This Next.js frontend communicates with a <strong>Flask backend</strong> that your teammate is building.
              </p>
              <p className="text-sm text-blue-800 dark:text-blue-300">
                The Flask backend handles database operations and business logic.
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Step 1: Configure Flask API URL</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                Edit <code className="bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded text-gray-900 dark:text-gray-100">.env.local</code> with your Flask backend URL:
              </p>
              <pre className="bg-gray-100 dark:bg-gray-900 p-3 rounded text-xs overflow-x-auto text-gray-900 dark:text-gray-100 border border-gray-200 dark:border-gray-700">
{`NEXT_PUBLIC_API_URL=http://localhost:5000/api`}
              </pre>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                Change the URL if your Flask backend runs on a different host/port.
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Step 2: Flask Backend Requirements</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                Your teammate&apos;s Flask backend should implement these endpoints:
              </p>
              
              <div className="space-y-3">
                <div className="bg-gray-50 dark:bg-gray-900 p-3 rounded border border-gray-200 dark:border-gray-700">
                  <code className="text-sm font-mono text-blue-600 dark:text-blue-400">GET /api/health</code>
                  <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">Health check endpoint (optional but recommended)</p>
                </div>

                <div className="bg-gray-50 dark:bg-gray-900 p-3 rounded border border-gray-200 dark:border-gray-700">
                  <code className="text-sm font-mono text-blue-600 dark:text-blue-400">GET /api/students?filiere=...</code>
                  <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                    Get all students, optionally filtered by filiere
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                    Returns: <code className="text-gray-900 dark:text-gray-100">[{`{ student_id, firstname, lastname, email, filiere }`}]</code>
                  </p>
                </div>

                <div className="bg-gray-50 dark:bg-gray-900 p-3 rounded border border-gray-200 dark:border-gray-700">
                  <code className="text-sm font-mono text-blue-600 dark:text-blue-400">GET /api/filieres</code>
                  <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">Get all unique filieres</p>
                  <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                    Returns: <code className="text-gray-900 dark:text-gray-100">[{`{ filiere: "..." }`}]</code>
                  </p>
                </div>

                <div className="bg-gray-50 dark:bg-gray-900 p-3 rounded border border-gray-200 dark:border-gray-700">
                  <code className="text-sm font-mono text-blue-600 dark:text-blue-400">POST /api/classes</code>
                  <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">Create a new class session with QR code</p>
                  <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                    Body: <code className="text-gray-900 dark:text-gray-100">{`{ filiere, teacher_id, student_ids: [...] }`}</code>
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                    Returns: <code className="text-gray-900 dark:text-gray-100">{`{ class_id, qrcode, datetime, filiere, session_id }`}</code>
                  </p>
                </div>
              </div>
            </div>

            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Step 3: Start Flask Backend</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                Your teammate should start the Flask server:
              </p>
              <pre className="bg-gray-100 dark:bg-gray-900 p-3 rounded text-xs text-gray-900 dark:text-gray-100 border border-gray-200 dark:border-gray-700">
{`# In the Flask project directory
python app.py
# or
flask run`}
              </pre>
            </div>

            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Step 4: Enable CORS (Important!)</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                Flask must allow requests from Next.js. Add Flask-CORS:
              </p>
              <pre className="bg-gray-100 dark:bg-gray-900 p-3 rounded text-xs text-gray-900 dark:text-gray-100 border border-gray-200 dark:border-gray-700">
{`from flask import Flask
from flask_cors import CORS

app = Flask(__name__)
CORS(app)  # Enable CORS for all routes`}
              </pre>
            </div>

            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Step 5: Restart Next.js</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                After updating .env.local, restart this server:
              </p>
              <pre className="bg-gray-100 dark:bg-gray-900 p-3 rounded text-xs text-gray-900 dark:text-gray-100 border border-gray-200 dark:border-gray-700">
                npm run dev
              </pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
