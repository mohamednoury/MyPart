import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

// Backend class shape used by the API responses
type BackendClass = { session_id: string; class_id?: number | string; [key: string]: unknown };

// GET /api/sessions/[id] - Get single session
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const base = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://127.0.0.1:5000';
    // Fetch all then find by session_id (frontend uses composite id)
    const res = await fetch(`${base}/api/classes`);
    if (!res.ok) {
      return NextResponse.json({ error: 'Failed to fetch sessions from backend' }, { status: res.status });
    }
    const all = (await res.json()) as BackendClass[];
    const session = all.find((s) => s.session_id === id);
    if (!session) {
      return NextResponse.json({ error: 'Session not found' }, { status: 404 });
    }
    return NextResponse.json(session);
  } catch (error) {
    console.error('Error fetching session:', error);
    return NextResponse.json(
      { error: 'Failed to fetch session' },
      { status: 500 }
    );
  }
}

// DELETE /api/sessions/[id] - Delete session
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const base = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://127.0.0.1:5000';
    // Resolve class_id from session_id by listing
    const listRes = await fetch(`${base}/api/classes`);
    if (!listRes.ok) {
      return NextResponse.json({ error: 'Failed to list classes' }, { status: listRes.status });
    }
    const all = (await listRes.json()) as BackendClass[];
    const session = all.find((s) => s.session_id === id);
    if (!session?.class_id) {
      return NextResponse.json({ error: 'Session not found' }, { status: 404 });
    }
    const delRes = await fetch(`${base}/api/classes/${session.class_id}`, { method: 'DELETE' });
    if (!delRes.ok) {
      const err = await delRes.json().catch(() => ({}));
      return NextResponse.json({ error: err.error || 'Failed to delete session' }, { status: delRes.status });
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting session:', error);
    return NextResponse.json(
      { error: 'Failed to delete session' },
      { status: 500 }
    );
  }
}
