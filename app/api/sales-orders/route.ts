import { NextRequest, NextResponse } from 'next/server';
import { getIronSession } from 'iron-session';
import { sessionOptions, SessionData } from '@/lib/session';
import { listSalesOrders, createSalesOrder } from '@/lib/zoho/api-client';
import { validateSalesOrderInput, sanitizeString, sanitizePage, sanitizePerPage } from '@/lib/validation/validators';

export async function GET(request: NextRequest) {
  const response = NextResponse.json({});
  const session = await getIronSession<SessionData>(request, response, sessionOptions);
  if (!session.user?.isAdmin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(request.url);
  try {
    const result = await listSalesOrders({
      status: sanitizeString(searchParams.get('status')),
      search_text: sanitizeString(searchParams.get('search_text')),
      customer_id: sanitizeString(searchParams.get('customer_id')),
      page: sanitizePage(searchParams.get('page')),
      per_page: sanitizePerPage(searchParams.get('per_page')),
      sort_column: sanitizeString(searchParams.get('sort_column')),
      sort_order: (searchParams.get('sort_order') as 'A' | 'D') || 'D',
      date_start: sanitizeString(searchParams.get('date_start')),
      date_end: sanitizeString(searchParams.get('date_end')),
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
    const { valid, errors } = validateSalesOrderInput(body);
    if (!valid) return NextResponse.json({ error: 'Validation failed', details: errors }, { status: 400 });

    const salesOrder = await createSalesOrder(body);
    return NextResponse.json({ salesOrder }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
}
