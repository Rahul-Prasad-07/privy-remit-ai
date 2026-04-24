import { NextResponse } from 'next/server';
import { getService } from '../../../lib/service';

function parseNumber(value: string): number {
  const parsed = Number(value);
  if (Number.isNaN(parsed) || parsed <= 0) {
    throw new Error('Amount must be a positive number');
  }
  return parsed;
}

const SOLANA_WALLET_REGEX = /[1-9A-HJ-NP-Za-km-z]{32,44}/;

function parseWallet(message: string): string {
  const walletMatch = message.match(SOLANA_WALLET_REGEX);
  if (!walletMatch) {
    throw new Error('Missing wallet address in message');
  }
  return walletMatch[0];
}

export async function POST(req: Request) {
  const { message } = (await req.json()) as { message: string };
  const senderWallet = process.env.UMBRA_SENDER_WALLET;

  try {
    const service = getService();

  if (!senderWallet) {
    return NextResponse.json({ reply: 'Error: Missing required env UMBRA_SENDER_WALLET' }, { status: 500 });
  }

  try {
    const normalized = message.trim().toLowerCase();

    if (normalized.startsWith('send ')) {
      const amountMatch = normalized.match(/send\s+(\d+(?:\.\d+)?)/);
      const tokenMatch = normalized.match(/\b(usdc|usdt|sol)\b/);
      const toSegment = message.match(/to\s+(.+)$/i)?.[1] ?? '';
      const recipient = parseWallet(toSegment);

      if (!amountMatch || !tokenMatch) {
        throw new Error('Use format: Send 50 USDC privately to <recipient_wallet>');
      }

      const transfer = await service.shieldTransfer({
        sender: { address: senderWallet },
        recipient,
        amount: parseNumber(amountMatch[1]),
        token: tokenMatch[1].toUpperCase(),
      });

      return NextResponse.json({
        reply: `Private transfer sent. Signature: ${transfer.signature}. Viewing key stored for compliance export.`,
      });
    }

    if (normalized.includes('create') && normalized.includes('payment link')) {
      const amountMatch = normalized.match(/(\d+(?:\.\d+)?)/);
      const tokenMatch = normalized.match(/\b(usdc|usdt|sol)\b/);
      const messageMatch = message.match(/message\s+(.+)$/i);

      if (!amountMatch || !tokenMatch) {
        throw new Error('Use format: Create a payment link for 25 USDC with message Gift');
      }

      const link = await service.createPaymentLink({
        sender: { address: senderWallet },
        amount: parseNumber(amountMatch[1]),
        token: tokenMatch[1].toUpperCase(),
        message: messageMatch?.[1],
      });

      return NextResponse.json({
        reply: `Payment link created: ${link.claimUrl}`,
      });
    }

    if (normalized.startsWith('schedule ')) {
      const amountMatch = normalized.match(/schedule\s+(\d+(?:\.\d+)?)/);
      const tokenMatch = normalized.match(/\b(usdc|usdt|sol)\b/);
      const frequencyMatch = normalized.match(/\b(weekly|biweekly|monthly)\b/);
      const toSegment = message.match(/to\s+(.+)$/i)?.[1] ?? '';
      const recipient = parseWallet(toSegment);

      if (!amountMatch || !tokenMatch || !frequencyMatch) {
        throw new Error('Use format: Schedule 20 USDC weekly to <recipient_wallet>');
      }

      const schedule = await service.scheduleRecurring({
        sender: { address: senderWallet },
        recipient,
        amount: parseNumber(amountMatch[1]),
        token: tokenMatch[1].toUpperCase(),
        frequency: frequencyMatch[1] as 'weekly' | 'biweekly' | 'monthly',
      });

      return NextResponse.json({
        reply: `Recurring schedule created. ID: ${schedule.scheduleId}. Next payment: ${new Date(schedule.nextPaymentDate).toLocaleString()}.`,
      });
    }

    if (normalized.includes('private balance')) {
      const wallet = message.match(SOLANA_WALLET_REGEX)?.[0] ?? senderWallet;
      const balances = await service.getPrivateBalance({ address: wallet });
      return NextResponse.json({
        reply: balances.length
          ? balances.map((item) => `${item.symbol}: ${item.amount}`).join(' | ')
          : 'No private balances for this wallet.',
      });
    }

    if (normalized.includes('export viewing keys')) {
      const wallet = message.match(SOLANA_WALLET_REGEX)?.[0] ?? senderWallet;
      const format = normalized.includes('csv') ? 'csv' : 'json';
      const report = await service.exportViewingKeys({ address: wallet }, format);

      return NextResponse.json({
        reply: format === 'csv' ? report.csv : JSON.stringify(report, null, 2),
      });
    }

    return NextResponse.json({
      reply:
        `Try one of: Send 50 USDC privately to <recipient_wallet> | Create a payment link for 25 USDC | Schedule 20 USDC weekly to <recipient_wallet> | Show my private balance for ${senderWallet} | Export viewing keys for ${senderWallet} in csv`,
    });
  } catch (error) {
    return NextResponse.json({ reply: `Error: ${(error as Error).message}` }, { status: 400 });
  }
}
