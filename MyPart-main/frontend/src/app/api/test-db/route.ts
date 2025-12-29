import { NextResponse } from 'next/server';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export async function GET() {
  try {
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
        backend: 'Flask',
        error: error instanceof Error ? error.message : 'Unknown error',
        config: {
          api_url: API_URL,
          message: 'Cannot connect to Flask backend. Make sure it is running at ' + API_URL,
        }
      },
      { status: 500 }
    );
  }
}
