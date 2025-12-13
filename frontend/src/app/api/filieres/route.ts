import { NextResponse } from 'next/server';
import { mockApi } from '@/lib/mockData';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
const USE_MOCK_DATA = process.env.NEXT_PUBLIC_USE_MOCK_DATA !== 'false'; // Default to mock data

export async function GET() {
  try {
    // Use mock data for demo
    if (USE_MOCK_DATA) {
      const filieres = await mockApi.getFilieres();
      return NextResponse.json(filieres);
    }

    // Real Flask API (when ready)
    const response = await fetch(`${API_URL}/filieres`);
    
    if (!response.ok) {
      throw new Error(`Flask API responded with status: ${response.status}`);
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error fetching filieres:', error);
    return NextResponse.json(
      { 
        error: 'Failed to fetch filieres',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
