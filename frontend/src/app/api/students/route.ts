import { NextResponse } from 'next/server';
import { mockApi } from '@/lib/mockData';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
const USE_MOCK_DATA = process.env.NEXT_PUBLIC_USE_MOCK_DATA !== 'false'; // Default to mock data

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const filiere = searchParams.get('filiere');

    // Use mock data for demo
    if (USE_MOCK_DATA) {
      const students = await mockApi.getStudents(filiere || undefined);
      return NextResponse.json(students);
    }

    // Real Flask API (when ready)
    const flaskUrl = filiere 
      ? `${API_URL}/students?filiere=${encodeURIComponent(filiere)}`
      : `${API_URL}/students`;

    const response = await fetch(flaskUrl);
    
    if (!response.ok) {
      throw new Error(`Flask API responded with status: ${response.status}`);
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error fetching students:', error);
    return NextResponse.json(
      { 
        error: 'Failed to fetch students',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { firstname, lastname, email, filiere } = body;

    if (!firstname || !lastname || !email || !filiere) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Use mock data for demo
    if (USE_MOCK_DATA) {
      const newStudent = await mockApi.createStudent({ firstname, lastname, email, filiere });
      return NextResponse.json(newStudent, { status: 201 });
    }

    // Real Flask API (when ready)
    const response = await fetch(`${API_URL}/students`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ firstname, lastname, email, filiere })
    });

    if (!response.ok) {
      throw new Error(`Flask API responded with status: ${response.status}`);
    }

    const data = await response.json();
    return NextResponse.json(data, { status: 201 });
  } catch (error) {
    console.error('Error creating student:', error);
    return NextResponse.json(
      { 
        error: 'Failed to create student',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
