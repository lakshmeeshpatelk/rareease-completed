import { NextRequest, NextResponse } from 'next/server';

/** Returns null if authenticated, or a 401 NextResponse if not. */
export function requireAdmin(req: NextRequest): NextResponse | null {
  const token = req.headers.get('x-admin-token') ?? '';
  const valid  = process.env.ADMIN_PASSWORD ?? '';
  if (!valid) return NextResponse.json({ error: 'Server misconfigured — ADMIN_PASSWORD not set' }, { status: 500 });
  if (!token || token !== valid) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  return null;
}
