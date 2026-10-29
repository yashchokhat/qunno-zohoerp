import { NextRequest, NextResponse } from 'next/server';
import { getIronSession } from 'iron-session';
import { sessionOptions, SessionData } from '@/lib/session';
import { listContacts, createContact } from '@/lib/zoho/api-client';
import { validateContactInput, sanitizeString, sanitizePage, sanitizePerPage } from '@/lib/validation/validators';

export async function GET(request: NextRequest) {
  const response = NextResponse.json({});
  const session = await getIronSession<SessionData>(request, response, sessionOptions);
  if (!session.user?.isAdmin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(request.url);
  try {
    const result = await listContacts({
      contact_type: (searchParams.get('contact_type') as 'customer' | 'vendor') || undefined,
      status: (searchParams.get('status') as 'active' | 'inactive') || undefined,
      search_text: sanitizeString(searchParams.get('search_text')),
      page: sanitizePage(searchParams.get('page')),
      per_page: sanitizePerPage(searchParams.get('per_page')),
      sort_column: sanitizeString(searchParams.get('sort_column')),
      sort_order: (searchParams.get('sort_order') as 'A' | 'D') || 'D',
    });
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const response = NextResponse.json({});
  const session = await getIronSession<SessionData>(request, response, sessionOptions);
  if (!session.user?.isAdmin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await request.json();
    const { valid, errors } = validateContactInput(body);
    if (!valid) return NextResponse.json({ error: 'Validation failed', details: errors }, { status: 400 });

    const contact = await createContact(body);
    return NextResponse.json({ contact }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
}
