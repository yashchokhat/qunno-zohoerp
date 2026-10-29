import { NextRequest, NextResponse } from 'next/server';
import { getIronSession } from 'iron-session';
import { sessionOptions, SessionData } from '@/lib/session';
import { getDashboardMetrics } from '@/lib/zoho/api-client';

export async function GET(request: NextRequest) {
  const response = NextResponse.json({});
  const session = await getIronSession<SessionData>(request, response, sessionOptions);
  if (!session.user?.isAdmin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const metrics = await getDashboardMetrics();
    return NextResponse.json({ ...metrics, fetchedAt: new Date().toISOString() });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
}
