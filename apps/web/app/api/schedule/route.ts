import { NextResponse } from 'next/server';
import { getService } from '../../../lib/service';

export async function POST() {
  try {
  const service = getService();
  const result = await service.runScheduler();
  return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}
