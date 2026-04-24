import { describe, expect, it } from 'vitest';
import { PrivyAgentService, type UmbraAdapter } from '../src/index';

class TestUmbraAdapter implements UmbraAdapter {
  private balances = new Map<string, Map<string, number>>();
  private transfers: Array<{ signature: string; viewingKey: string; sender: string; timestamp: number }> = [];
  private claims = new Map<string, { claimCode: string; token: string; amount: number; claimed: boolean }>();

  seedBalance(wallet: string, token: string, amount: number) {
    const tokenMap = this.balances.get(wallet) ?? new Map<string, number>();
    tokenMap.set(token, amount);
    this.balances.set(wallet, tokenMap);
  }

  async shieldTransfer(input: {
    sender: { address: string };
    recipient: string;
    amount: number;
    token: string;
  }) {
    const senderTokens = this.balances.get(input.sender.address) ?? new Map<string, number>();
    const current = senderTokens.get(input.token) ?? 0;
    if (current < input.amount) {
      throw new Error('Insufficient balance');
    }

    senderTokens.set(input.token, current - input.amount);
    this.balances.set(input.sender.address, senderTokens);

    const recipientTokens = this.balances.get(input.recipient) ?? new Map<string, number>();
    recipientTokens.set(input.token, (recipientTokens.get(input.token) ?? 0) + input.amount);
    this.balances.set(input.recipient, recipientTokens);

    const signature = `sig_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const viewingKey = `vk_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const timestamp = Date.now();

    this.transfers.push({
      signature,
      viewingKey,
      sender: input.sender.address,
      timestamp,
    });

    return {
      signature,
      viewingKey,
      stealthAddress: input.recipient,
      timestamp,
    };
  }

  async createOneTimeAddress(input: { amount: number; token: string }) {
    const address = `link_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const claimCode = `claim_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    this.claims.set(address, {
      claimCode,
      token: input.token,
      amount: input.amount,
      claimed: false,
    });
    return { address, claimCode };
  }

  async claimToWallet(input: { claimCode: string; oneTimeAddress: string; recipientWallet: string }) {
    const reservation = this.claims.get(input.oneTimeAddress);
    if (!reservation) {
      throw new Error('Unknown claim address');
    }
    if (reservation.claimed || reservation.claimCode !== input.claimCode) {
      throw new Error('Invalid claim');
    }

    const recipientTokens = this.balances.get(input.recipientWallet) ?? new Map<string, number>();
    recipientTokens.set(reservation.token, (recipientTokens.get(reservation.token) ?? 0) + reservation.amount);
    this.balances.set(input.recipientWallet, recipientTokens);
    reservation.claimed = true;

    return { signature: `claimsig_${Date.now()}_${Math.random().toString(36).slice(2, 8)}` };
  }

  async getPrivateBalances(wallet: string) {
    const tokenMap = this.balances.get(wallet) ?? new Map<string, number>();
    return [...tokenMap.entries()].map(([token, amount]) => ({
      token,
      symbol: token,
      amount: amount.toFixed(6),
    }));
  }

  async getViewingKeyHistory(wallet: string, from?: Date, to?: Date) {
    const fromTs = from?.getTime() ?? 0;
    const toTs = to?.getTime() ?? Number.MAX_SAFE_INTEGER;

    return this.transfers
      .filter((transfer) => transfer.sender === wallet)
      .filter((transfer) => transfer.timestamp >= fromTs && transfer.timestamp <= toTs)
      .map((transfer) => ({
        signature: transfer.signature,
        viewingKey: transfer.viewingKey,
        timestamp: transfer.timestamp,
      }));
  }
}

function uniqueStorageDir(name: string) {
  return `.privy-data/tests/${name}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

describe('PrivyAgentService', () => {
  it('runs shield transfer and stores viewing key', async () => {
    const adapter = new TestUmbraAdapter();
    adapter.seedBalance('wallet_sender_1', 'USDC', 500);

    const service = new PrivyAgentService({
      adapter,
      storageDir: uniqueStorageDir('transfer'),
      appUrl: 'http://localhost:3000',
    });

    const result = await service.shieldTransfer({
      sender: { address: 'wallet_sender_1' },
      recipient: 'wallet_recipient_1',
      amount: 100,
      token: 'USDC',
      memo: 'allowance',
    });

    expect(result.signature).toMatch(/^sig_/);
    const viewing = await service.exportViewingKeys({ address: 'wallet_sender_1' }, 'json');
    expect(viewing.count).toBe(1);
  });

  it('creates and claims payment link', async () => {
    const adapter = new TestUmbraAdapter();
    adapter.seedBalance('wallet_sender_2', 'USDC', 500);

    const service = new PrivyAgentService({
      adapter,
      storageDir: uniqueStorageDir('link'),
      appUrl: 'http://localhost:3000',
    });

    const link = await service.createPaymentLink({
      sender: { address: 'wallet_sender_2' },
      amount: 42,
      token: 'USDC',
      message: 'gift',
    });

    const hash = new URL(link.claimUrl).hash.slice(1);
    const payload = JSON.parse(Buffer.from(hash, 'base64url').toString('utf8')) as {
      claimCode: string;
      oneTimeAddress: string;
    };

    await service.claimPaymentLink(link.linkId, payload.claimCode, payload.oneTimeAddress, 'wallet_recipient_2');
    const balances = await service.getPrivateBalance({ address: 'wallet_recipient_2' });
    expect(Number(balances.find((entry) => entry.token === 'USDC')?.amount ?? '0')).toBeGreaterThan(0);
  });

  it('schedules recurring payments and executes scheduler', async () => {
    const adapter = new TestUmbraAdapter();
    adapter.seedBalance('wallet_sender_3', 'USDC', 500);

    const service = new PrivyAgentService({
      adapter,
      storageDir: uniqueStorageDir('recurring'),
      appUrl: 'http://localhost:3000',
    });

    await service.scheduleRecurring({
      sender: { address: 'wallet_sender_3' },
      recipient: 'wallet_recipient_3',
      amount: 20,
      token: 'USDC',
      frequency: 'weekly',
      startImmediately: false,
    });

    const schedulerResult = await service.runScheduler(new Date(Date.now() + 8 * 86400000));
    expect(schedulerResult.processed).toBe(1);
  });
});
