import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

// GET /api/sessions/[id]/students - Get students for a session (by class_id)
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const base = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://127.0.0.1:5000';
    // Find the class_id from session_id (frontend uses composite id)
    const res = await fetch(`${base}/api/classes`);
    if (!res.ok) {
      return NextResponse.json({ error: 'Failed to fetch sessions from backend' }, { status: res.status });
    }
    // Define the expected shape returned by the backend for classes
    type BackendClass = { session_id: string; class_id: string };
    const all = (await res.json()) as BackendClass[];
    const session = all.find((s) => s.session_id === id);
    if (!session?.class_id) {
      return NextResponse.json({ error: 'Session not found' }, { status: 404 });
    }
    // Now fetch students for this class_id
    const studentsRes = await fetch(`${base}/api/classes/${session.class_id}/students`);
    if (!studentsRes.ok) {
      return NextResponse.json({ error: 'Failed to fetch students for session' }, { status: studentsRes.status });
    }
    const students = await studentsRes.json();
    return NextResponse.json(students);
  } catch (error) {
    console.error('Error fetching students for session:', error);
    return NextResponse.json(
      { error: 'Failed to fetch students for session' },
      { status: 500 }
    );
  }
}
