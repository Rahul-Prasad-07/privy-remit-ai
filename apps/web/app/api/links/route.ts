import { NextResponse } from 'next/server';
import { getService } from '../../../lib/service';

export async function GET() {
  try {
  const service = getService();
  const links = await service.storage.listPaymentLinks();
  return NextResponse.json({ links });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}
