import { NextResponse } from 'next/server';
import { mockApi } from '@/lib/mockData';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
const USE_MOCK_DATA = process.env.NEXT_PUBLIC_USE_MOCK_DATA !== 'false'; // Default to mock data

export async function POST(request: Request) {
  try {
    const body = await request.json();

    // Use mock data for demo
    if (USE_MOCK_DATA) {
      const result = await mockApi.createClass(body);
      return NextResponse.json(result);
    }

    // Real Flask API (when ready)
    const response = await fetch(`${API_URL}/classes`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('Flask API error:', {
        status: response.status,
        statusText: response.statusText,
        errorData
      });
      throw new Error(errorData.error || errorData.details || `Flask API responded with status: ${response.status}`);
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error creating session:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('Full error details:', error);
    return NextResponse.json(
      { 
        error: 'Failed to create class session',
        details: errorMessage,
        fullError: error instanceof Error ? error.stack : String(error)
      },
      { status: 500 }
    );
  }
}
