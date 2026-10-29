import { NextRequest, NextResponse } from 'next/server';
import { getIronSession } from 'iron-session';
import { sessionOptions, SessionData } from '@/lib/session';
import { getActivityLog } from '@/lib/zoho/activity-logger';
import { sanitizePage } from '@/lib/validation/validators';

export async function GET(request: NextRequest) {
  const response = NextResponse.json({});
  const session = await getIronSession<SessionData>(request, response, sessionOptions);
  if (!session.user?.isAdmin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const limit = sanitizePage(searchParams.get('limit') ?? '50');
  const log = getActivityLog(Math.min(limit, 100));
  return NextResponse.json({ log, fetchedAt: new Date().toISOString() });
}
