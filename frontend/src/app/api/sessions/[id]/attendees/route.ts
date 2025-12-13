import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

// GET /api/sessions/[id]/attendees - Proxy to backend attendees endpoint
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const base = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://127.0.0.1:5000';
    // Call backend attendees endpoint which resolves session identifier
    const attendeesRes = await fetch(`${base}/api/sessions/${id}/attendees`);
    if (!attendeesRes.ok) {
      return NextResponse.json({ error: 'Failed to fetch attendees from backend' }, { status: attendeesRes.status });
    }
    const attendees = await attendeesRes.json();
    return NextResponse.json(attendees);
  } catch (error) {
    console.error('Error fetching attendees for session:', error);
    return NextResponse.json({ error: 'Failed to fetch attendees for session' }, { status: 500 });
  }
}
