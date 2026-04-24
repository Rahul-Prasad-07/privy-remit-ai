import { NextResponse } from 'next/server';
import { getService } from '../../../lib/service';

export async function POST(req: Request) {
  const body = (await req.json()) as {
    linkId: string;
    claimCode: string;
    oneTimeAddress: string;
    recipientWallet: string;
  };

  try {
    const service = getService();
    const result = await service.claimPaymentLink(
      body.linkId,
      body.claimCode,
      body.oneTimeAddress,
      body.recipientWallet,
    );
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 400 });
  }
}
