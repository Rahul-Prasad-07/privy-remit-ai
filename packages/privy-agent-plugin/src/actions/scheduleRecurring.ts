import type { PrivyStorage } from '../lib/storage';
import { addFrequency, generateId } from '../lib/utils';
import type { RecurringInput, RecurringSchedule, UmbraAdapter } from '../types';
import { shieldTransfer } from './shieldTransfer';

export async function scheduleRecurring(
  adapter: UmbraAdapter,
  storage: PrivyStorage,
  input: RecurringInput,
): Promise<{ scheduleId: string; nextPaymentDate: string }> {
  const scheduleId = generateId('sched');
  const now = new Date();

  const nextPaymentDate = input.startImmediately
    ? now
    : addFrequency(now, input.frequency);

  const schedule: RecurringSchedule = {
    scheduleId,
    sender: input.sender.address,
    recipient: input.recipient,
    amount: input.amount,
    token: input.token,
    frequency: input.frequency,
    note: input.note,
    nextPaymentDate: nextPaymentDate.toISOString(),
    status: 'active',
    executionLog: [],
  };

  await storage.saveSchedule(schedule);

  if (input.startImmediately) {
    const transferResult = await shieldTransfer(adapter, storage, {
      sender: input.sender,
      recipient: input.recipient,
      amount: input.amount,
      token: input.token,
      memo: input.note,
    }, scheduleId);

    await storage.updateSchedule(scheduleId, (state) => {
      state.executionLog.push({
        signature: transferResult.signature,
        viewingKey: transferResult.viewingKey,
        timestamp: transferResult.timestamp,
      });
      state.nextPaymentDate = addFrequency(new Date(), input.frequency).toISOString();
    });
  }

  return {
    scheduleId,
    nextPaymentDate: nextPaymentDate.toISOString(),
  };
}

export async function runDueRecurringPayments(
  adapter: UmbraAdapter,
  storage: PrivyStorage,
  now = new Date(),
): Promise<{ processed: number; failed: number; failures: string[] }> {
  const schedules = await storage.listSchedules();
  const due = schedules.filter((schedule) =>
    schedule.status === 'active' && new Date(schedule.nextPaymentDate).getTime() <= now.getTime(),
  );

  let processed = 0;
  let failed = 0;
  const failures: string[] = [];

  for (const schedule of due) {
    try {
      const result = await shieldTransfer(adapter, storage, {
        sender: { address: schedule.sender },
        recipient: schedule.recipient,
        amount: schedule.amount,
        token: schedule.token,
        memo: schedule.note,
      }, schedule.scheduleId);

      await storage.updateSchedule(schedule.scheduleId, (state) => {
        state.executionLog.push({
          signature: result.signature,
          viewingKey: result.viewingKey,
          timestamp: result.timestamp,
        });
        state.nextPaymentDate = addFrequency(new Date(state.nextPaymentDate), state.frequency).toISOString();
      });

      processed += 1;
    } catch (error) {
      failed += 1;
      failures.push(`${schedule.scheduleId}: ${(error as Error).message}`);
    }
  }

  return { processed, failed, failures };
}
