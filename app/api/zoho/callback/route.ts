import { NextRequest, NextResponse } from 'next/server';
import { getIronSession } from 'iron-session';
import { sessionOptions, SessionData } from '@/lib/session';
import { exchangeCodeForTokens } from '@/lib/zoho/oauth';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code');
  const state = searchParams.get('state');
  const error = searchParams.get('error');
  const accountsServer = searchParams.get('accounts-server') || undefined;

  // Handle user denial
  if (error) {
    const errorDesc = searchParams.get('error_description') || error || 'Authorization denied';
    return NextResponse.redirect(
      new URL(
        `/settings?zoho_error=${encodeURIComponent(errorDesc)}`,
        request.url,
      ),
    );
  }

  if (!code || !state) {
    return NextResponse.redirect(
      new URL('/settings?zoho_error=Missing+authorization+code', request.url),
    );
  }

  // Verify admin session and CSRF state
  const response = NextResponse.json({});
  const session = await getIronSession<SessionData>(
    request,
    response,
    sessionOptions,
  );

  if (!session.user?.isAdmin) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  if (!session.zohoState || session.zohoState !== state) {
    return NextResponse.redirect(
      new URL('/settings?zoho_error=Invalid+state+parameter', request.url),
    );
  }

  try {
    await exchangeCodeForTokens(code, accountsServer);

    // If no organization is set yet, attempt to auto-select if available
    try {
      const { getOrganizationId, setOrganizationId } = await import('@/lib/zoho/token-store');
      if (!getOrganizationId()) {
        const { listOrganizations } = await import('@/lib/zoho/api-client');
        const orgs = await listOrganizations();
        if (orgs.length > 0) {
          const defaultOrg = orgs.find((o) => (o as { is_default?: boolean }).is_default) || orgs[0];
          if (defaultOrg?.organization_id) {
            setOrganizationId(defaultOrg.organization_id);
          }
        }
      }
    } catch (orgErr) {
      console.warn('[OAuth Callback] Could not auto-select organization:', (orgErr as Error).message);
    }

    // Clear OAuth state from session
    const clearResponse = NextResponse.redirect(
      new URL('/settings?zoho_connected=1', request.url),
    );
    const clearSession = await getIronSession<SessionData>(
      request,
      clearResponse,
      sessionOptions,
    );
    clearSession.user = session.user;
    clearSession.zohoState = undefined;
    await clearSession.save();

    return clearResponse;
  } catch (err) {
    console.error('[OAuth Callback] Error:', (err as Error).message);
    return NextResponse.redirect(
      new URL(
        `/settings?zoho_error=${encodeURIComponent((err as Error).message)}`,
        request.url,
      ),
    );
  }
}
