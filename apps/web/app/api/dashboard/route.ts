import { NextResponse } from 'next/server';
import { getService } from '../../../lib/service';

export async function GET(req: Request) {
  const url = new URL(req.url);
  const wallet = url.searchParams.get('wallet');
  if (!wallet) {
    return NextResponse.json({ error: 'wallet query parameter is required' }, { status: 400 });
  }
  try {
    const service = getService();
    const balances = await service.getPrivateBalance({ address: wallet });
    return NextResponse.json({ wallet, balances });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}
