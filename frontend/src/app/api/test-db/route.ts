import { NextResponse } from 'next/server';
import { mockApi } from '@/lib/mockData';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
const USE_MOCK_DATA = process.env.NEXT_PUBLIC_USE_MOCK_DATA !== 'false'; // Default to mock data

export async function GET() {
  try {
    // Use mock data for demo
    if (USE_MOCK_DATA) {
      const health = await mockApi.health();
      return NextResponse.json({
        ...health,
        mode: 'Demo Mode',
      });
    }

    // Real Flask API (when ready)
    const response = await fetch(`${API_URL}/health`, {
      method: 'GET',
    });
    
    if (!response.ok) {
      throw new Error(`Flask API responded with status: ${response.status}`);
    }

    const data = await response.json();
    
    return NextResponse.json({
      status: 'Connected',
      backend: 'Flask',
      api_url: API_URL,
      ...data,
    });
  } catch (error) {
    console.error('Backend connection error:', error);
    return NextResponse.json(
      {
        status: 'Error',
        backend: USE_MOCK_DATA ? 'Mock Data' : 'Flask',
        error: error instanceof Error ? error.message : 'Unknown error',
        config: {
          api_url: API_URL,
          use_mock: USE_MOCK_DATA,
          message: USE_MOCK_DATA 
            ? 'Using demo data' 
            : 'Cannot connect to Flask backend. Make sure it is running.',
        }
      },
      { status: 500 }
    );
  }
}
