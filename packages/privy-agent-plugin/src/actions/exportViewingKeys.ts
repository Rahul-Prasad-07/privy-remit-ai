import type { PrivyStorage } from '../lib/storage';
import type { WalletIdentity } from '../types';

export async function exportViewingKeys(
  storage: PrivyStorage,
  wallet: WalletIdentity,
  format: 'json' | 'csv' = 'json',
) {
  const records = (await storage.listViewingKeys()).filter((record) => record.sender === wallet.address);

  if (format === 'json') {
    return {
      format,
      count: records.length,
      records,
    };
  }

  const header = ['signature', 'viewingKey', 'amount', 'token', 'recipient', 'memo', 'timestamp'];
  const rows = records.map((record) => [
    record.signature,
    record.viewingKey,
    record.amount,
    String(record.token),
    record.recipient,
    record.memo ?? '',
    new Date(record.timestamp).toISOString(),
  ]);

  const csv = [header, ...rows]
    .map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(','))
    .join('\n');

  return {
    format,
    count: records.length,
    csv,
  };
}
