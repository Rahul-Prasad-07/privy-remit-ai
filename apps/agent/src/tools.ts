import { createPrivyTools, type PrivyAgentService } from '@privy-remit/privy-agent-plugin';

const SOLANA_WALLET_REGEX = /[1-9A-HJ-NP-Za-km-z]{32,44}/;

function parseWallet(text: string): string | undefined {
  return text.match(SOLANA_WALLET_REGEX)?.[0];
}

export async function runCommand(service: PrivyAgentService, message: string, senderWallet: string): Promise<string> {
  const tools = createPrivyTools(service);
  const normalized = message.toLowerCase();

  if (normalized.startsWith('send ')) {
    const amount = Number(normalized.match(/send\s+(\d+(?:\.\d+)?)/)?.[1] ?? '0');
    const token = (normalized.match(/\b(usdc|usdt|sol)\b/)?.[1] ?? 'USDC').toUpperCase();
    const toSegment = message.match(/to\s+(.+)$/i)?.[1] ?? '';
    const recipient = parseWallet(toSegment);

    if (!recipient) {
      throw new Error('Missing recipient wallet. Use: Send 50 USDC to <recipient_wallet>');
    }

    const tool = tools.find((entry) => entry.name === 'shield_transfer');
    const result = await tool?.invoke({
      sender: { address: senderWallet },
      recipient,
      amount,
      token,
    });
    return JSON.stringify(result, null, 2);
  }

  if (normalized.includes('create') && normalized.includes('payment link')) {
    const amount = Number(normalized.match(/(\d+(?:\.\d+)?)/)?.[1] ?? '0');
    const token = (normalized.match(/\b(usdc|usdt|sol)\b/)?.[1] ?? 'USDC').toUpperCase();
    const tool = tools.find((entry) => entry.name === 'create_payment_link');
    const result = await tool?.invoke({
      sender: { address: senderWallet },
      amount,
      token,
      message: 'agent-cli',
    });
    return JSON.stringify(result, null, 2);
  }

  if (normalized.startsWith('schedule ')) {
    const amount = Number(normalized.match(/schedule\s+(\d+(?:\.\d+)?)/)?.[1] ?? '0');
    const token = (normalized.match(/\b(usdc|usdt|sol)\b/)?.[1] ?? 'USDC').toUpperCase();
    const frequency = (normalized.match(/\b(weekly|biweekly|monthly)\b/)?.[1] ?? 'monthly') as
      | 'weekly'
      | 'biweekly'
      | 'monthly';
    const toSegment = message.match(/to\s+(.+)$/i)?.[1] ?? '';
    const recipient = parseWallet(toSegment);
    if (!recipient) {
      throw new Error('Missing recipient wallet. Use: Schedule 20 USDC weekly to <recipient_wallet>');
    }
    const tool = tools.find((entry) => entry.name === 'schedule_recurring');
    const result = await tool?.invoke({
      sender: { address: senderWallet },
      recipient,
      amount,
      token,
      frequency,
    });
    return JSON.stringify(result, null, 2);
  }

  if (normalized.includes('balance')) {
    const wallet = parseWallet(message) ?? senderWallet;
    const tool = tools.find((entry) => entry.name === 'get_private_balance');
    const result = await tool?.invoke({ address: wallet });
    return JSON.stringify(result, null, 2);
  }

  if (normalized.includes('export')) {
    const wallet = parseWallet(message) ?? senderWallet;
    const format = normalized.includes('csv') ? 'csv' : 'json';
    const tool = tools.find((entry) => entry.name === 'export_viewing_keys');
    const result = await tool?.invoke({ wallet: { address: wallet }, format });
    return JSON.stringify(result, null, 2);
  }

  return 'Unsupported command';
}
