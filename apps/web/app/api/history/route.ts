import { NextResponse } from 'next/server';
import { getService } from '../../../lib/service';

export async function GET() {
  try {
  const service = getService();
  const [viewingKeys, links, schedules] = await Promise.all([
    service.storage.listViewingKeys(),
    service.storage.listPaymentLinks(),
    service.storage.listSchedules(),
  ]);

  const history = viewingKeys
    .map((record) => ({
      id: record.id,
      type: record.scheduleId ? 'recurring_transfer' : 'transfer',
      signature: record.signature,
      recipient: record.recipient,
      amount: record.amount,
      token: record.token,
      timestamp: record.timestamp,
      memo: record.memo,
    }))
    .sort((a, b) => b.timestamp - a.timestamp);

  return NextResponse.json({
    summary: {
      transferCount: viewingKeys.length,
      linkCount: links.length,
      activeSchedules: schedules.filter((item) => item.status === 'active').length,
    },
    history,
  });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}
