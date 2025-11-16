import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

// PATCH /api/sessions/[id]/toggle - Toggle session active status
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const base = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://127.0.0.1:5000';
    // Without an is_active column in DB, fake toggle: fetch, flip boolean, return
    const listRes = await fetch(`${base}/api/classes`);
    if (!listRes.ok) {
      return NextResponse.json({ error: 'Failed to fetch sessions' }, { status: listRes.status });
    }
    const all = (await listRes.json()) as any[];
    const session = all.find((s) => s.session_id === id);
    if (!session) {
      return NextResponse.json({ error: 'Session not found' }, { status: 404 });
    }
    // Return toggled state (not persisted)
    return NextResponse.json({ ...session, is_active: !session.is_active });
  } catch (error) {
    console.error('Error toggling session status:', error);
    return NextResponse.json(
      { error: 'Failed to toggle session status' },
      { status: 500 }
    );
  }
}
