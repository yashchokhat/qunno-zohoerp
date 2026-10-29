import { NextRequest, NextResponse } from 'next/server';
import { getIronSession } from 'iron-session';
import { sessionOptions, SessionData } from '@/lib/session';
import {
  buildAuthorizationUrl,
  generateOAuthState,
} from '@/lib/zoho/oauth';

export async function GET(request: NextRequest) {
  // Verify admin session
  const response = NextResponse.json({});
  const session = await getIronSession<SessionData>(
    request,
    response,
    sessionOptions,
  );

  if (!session.user?.isAdmin) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // Generate cryptographically secure state
  const state = generateOAuthState();

  const { searchParams } = new URL(request.url);
  const customScope = searchParams.get('scope') || undefined;

  // Store state in session for CSRF validation
  session.zohoState = state;
  const redirectResponse = NextResponse.redirect(
    buildAuthorizationUrl(state, customScope),
  );

  // Copy session cookie to the redirect response
  const tempResponse = NextResponse.json({});
  const updatedSession = await getIronSession<SessionData>(
    request,
    tempResponse,
    sessionOptions,
  );
  updatedSession.user = session.user;
  updatedSession.zohoState = state;
  await updatedSession.save();

  // Transfer Set-Cookie header
  const setCookieHeader = tempResponse.headers.get('set-cookie');
  if (setCookieHeader) {
    redirectResponse.headers.set('set-cookie', setCookieHeader);
  }

  return redirectResponse;
}
