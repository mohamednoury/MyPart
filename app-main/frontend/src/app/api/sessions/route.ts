import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

// GET /api/sessions - Get all sessions
export async function GET() {
  try {
    const base = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://127.0.0.1:5000';
    const res = await fetch(`${base}/api/classes`, {
      // Next.js server runtime; no CORS needed
      method: 'GET',
      // Optionally increase timeout/revalidate as needed
      // cache: 'no-store',
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      return NextResponse.json(
        { error: err.error || 'Failed to fetch sessions from backend' },
        { status: res.status }
      );
    }

    const sessions = await res.json();
    return NextResponse.json(sessions);
  } catch (error) {
    console.error('Error fetching sessions:', error);
    return NextResponse.json(
      { error: 'Failed to fetch sessions' },
      { status: 500 }
    );
  }
}
