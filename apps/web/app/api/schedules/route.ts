import { NextResponse } from 'next/server';
import { getService } from '../../../lib/service';

export async function GET() {
  try {
  const service = getService();
  const schedules = await service.storage.listSchedules();
  return NextResponse.json({ schedules });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}
