import { NextRequest, NextResponse } from 'next/server';
import { getIronSession } from 'iron-session';
import { sessionOptions, SessionData } from '@/lib/session';
import { verifyAdminCredentials } from '@/lib/auth/auth';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { username, password } = body;

    if (!username || !password) {
      return NextResponse.json(
        { error: 'Username and password are required' },
        { status: 400 },
      );
    }

    if (typeof username !== 'string' || typeof password !== 'string') {
      return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
    }

    const isValid = await verifyAdminCredentials(
      username.trim(),
      password,
    );

    if (!isValid) {
      // Constant-time-ish delay to discourage timing attacks
      await new Promise((r) => setTimeout(r, 500));
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 },
      );
    }

    const response = NextResponse.json({ success: true });
    const session = await getIronSession<SessionData>(
      request,
      response,
      sessionOptions,
    );
    session.user = { username: username.trim(), isAdmin: true };
    await session.save();

    return response;
  } catch (err) {
    console.error('[Auth] Login error:', (err as Error).message);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    );
  }
}
