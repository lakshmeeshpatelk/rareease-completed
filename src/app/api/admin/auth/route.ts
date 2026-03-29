import { NextRequest, NextResponse } from 'next/server';

// ── Simple in-memory brute-force guard ──────────────────────────────────────
// Vercel functions are stateless across invocations, but this handles the
// majority of naive single-instance brute-force attempts.
const attempts = new Map<string, { count: number; resetAt: number }>();
const MAX_ATTEMPTS = 10;
const WINDOW_MS    = 15 * 60 * 1000; // 15 minutes

function isRateLimited(ip: string): boolean {
  const now  = Date.now();
  const rec  = attempts.get(ip);
  if (!rec || now > rec.resetAt) {
    attempts.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  rec.count += 1;
  return rec.count > MAX_ATTEMPTS;
}

// Admin password is checked SERVER-SIDE only.
// Use ADMIN_PASSWORD (no NEXT_PUBLIC_ prefix) so it never appears in the browser bundle.
export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
    if (isRateLimited(ip)) {
      await new Promise(r => setTimeout(r, 400));
      return NextResponse.json({ error: 'Too many attempts. Try again in 15 minutes.' }, { status: 429 });
    }

    const { password } = await req.json();
    const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
    if (!ADMIN_PASSWORD) {
      return NextResponse.json({ error: 'Server misconfigured — ADMIN_PASSWORD not set' }, { status: 500 });
    }

    if (typeof password !== 'string' || password !== ADMIN_PASSWORD) {
      // Constant-time-ish: always wait a tick to prevent timing attacks
      await new Promise(r => setTimeout(r, 400));
      return NextResponse.json({ error: 'Incorrect password' }, { status: 401 });
    }

    // Reset counter on successful login
    attempts.delete(ip);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Bad request' }, { status: 400 });
  }
}
