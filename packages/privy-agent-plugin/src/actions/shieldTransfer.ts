import type { PrivyStorage } from '../lib/storage';
import { generateId } from '../lib/utils';
import type { ShieldTransferInput, ShieldTransferResult, UmbraAdapter } from '../types';

export async function shieldTransfer(
  adapter: UmbraAdapter,
  storage: PrivyStorage,
  input: ShieldTransferInput,
  scheduleId?: string,
): Promise<ShieldTransferResult> {
  if (input.amount <= 0) {
    throw new Error('Amount must be greater than zero');
  }

  const result = await adapter.shieldTransfer(input);

  await storage.saveViewingKey({
    id: generateId('vkr'),
    signature: result.signature,
    viewingKey: result.viewingKey,
    amount: input.amount.toString(),
    token: input.token,
    sender: input.sender.address,
    recipient: input.recipient,
    memo: input.memo,
    timestamp: result.timestamp,
    scheduleId,
  });

  return result;
}
