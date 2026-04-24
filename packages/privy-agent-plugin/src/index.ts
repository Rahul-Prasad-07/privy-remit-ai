import { z } from 'zod';
import { createPaymentLink } from './actions/createPaymentLink';
import { exportViewingKeys } from './actions/exportViewingKeys';
import { getPrivateBalance } from './actions/getPrivateBalance';
import { runDueRecurringPayments, scheduleRecurring } from './actions/scheduleRecurring';
import { shieldTransfer } from './actions/shieldTransfer';
import { PrivyStorage } from './lib/storage';
import { RealUmbraAdapter, createUmbraAdapter } from './lib/umbraClient';
import type {
  PaymentLinkInput,
  PrivyTool,
  RecurringInput,
  ShieldTransferInput,
  UmbraAdapter,
  WalletIdentity,
} from './types';

export type { Frequency, Network, PaymentLinkRecord, RecurringSchedule, ViewingKeyRecord } from './types';
export type { PaymentLinkInput, PrivateBalance, RecurringInput, ShieldTransferInput, UmbraAdapter, WalletIdentity } from './types';
export { PrivyStorage, RealUmbraAdapter, createUmbraAdapter };

export interface PrivyAgentServiceConfig {
  adapter?: UmbraAdapter;
  storageDir?: string;
  appUrl?: string;
}

export class PrivyAgentService {
  public readonly adapter: UmbraAdapter;
  public readonly storage: PrivyStorage;
  private readonly appUrl: string;

  constructor(config: PrivyAgentServiceConfig = {}) {
    if (!config.adapter) {
      throw new Error('PrivyAgentService requires an explicit Umbra adapter.');
    }
    this.adapter = config.adapter;
    this.storage = new PrivyStorage(config.storageDir ?? '.privy-data');
    this.appUrl = config.appUrl ?? 'http://localhost:3000';
  }

  shieldTransfer(input: ShieldTransferInput) {
    const parsed = z.object({
      sender: z.object({ address: z.string().min(8) }),
      recipient: z.string().min(8),
      amount: z.number().positive(),
      token: z.string().min(2),
      memo: z.string().optional(),
    }).parse(input);

    return shieldTransfer(this.adapter, this.storage, parsed);
  }

  createPaymentLink(input: PaymentLinkInput) {
    const parsed = z.object({
      sender: z.object({ address: z.string().min(8) }),
      amount: z.number().positive(),
      token: z.string().min(2),
      message: z.string().optional(),
      expiresInDays: z.number().int().positive().optional(),
    }).parse(input);

    return createPaymentLink(this.adapter, this.storage, parsed, {
      appUrl: this.appUrl,
    });
  }

  scheduleRecurring(input: RecurringInput) {
    const parsed = z.object({
      sender: z.object({ address: z.string().min(8) }),
      recipient: z.string().min(8),
      amount: z.number().positive(),
      token: z.string().min(2),
      frequency: z.enum(['weekly', 'biweekly', 'monthly']),
      note: z.string().optional(),
      startImmediately: z.boolean().optional(),
    }).parse(input);

    return scheduleRecurring(this.adapter, this.storage, parsed);
  }

  getPrivateBalance(wallet: WalletIdentity) {
    return getPrivateBalance(this.adapter, wallet);
  }

  exportViewingKeys(wallet: WalletIdentity, format: 'json' | 'csv' = 'json') {
    return exportViewingKeys(this.storage, wallet, format);
  }

  runScheduler(now?: Date) {
    return runDueRecurringPayments(this.adapter, this.storage, now);
  }

  async claimPaymentLink(linkId: string, claimCode: string, oneTimeAddress: string, recipientWallet: string) {
    const links = await this.storage.listPaymentLinks();
    const link = links.find((item) => item.linkId === linkId);
    if (!link) {
      throw new Error('Payment link not found');
    }
    if (link.status !== 'active') {
      throw new Error('Payment link is not active');
    }

    const claimResult = await this.adapter.claimToWallet({
      claimCode,
      oneTimeAddress,
      recipientWallet,
    });
    await this.storage.markPaymentLinkClaimed(linkId);
    return claimResult;
  }
}

export function createPrivyTools(service: PrivyAgentService): Array<PrivyTool<unknown, unknown>> {
  return [
    {
      name: 'shield_transfer',
      description: 'Send confidential transfer using Umbra privacy rail',
      invoke: (input) => service.shieldTransfer(input as ShieldTransferInput),
    },
    {
      name: 'create_payment_link',
      description: 'Create claimable private payment link',
      invoke: (input) => service.createPaymentLink(input as PaymentLinkInput),
    },
    {
      name: 'schedule_recurring',
      description: 'Schedule recurring private transfer',
      invoke: (input) => service.scheduleRecurring(input as RecurringInput),
    },
    {
      name: 'get_private_balance',
      description: 'Get decrypted private balances for wallet',
      invoke: (input) => service.getPrivateBalance(input as WalletIdentity),
    },
    {
      name: 'export_viewing_keys',
      description: 'Export viewing key report for compliance and tax',
      invoke: (input) => {
        const payload = input as { wallet: WalletIdentity; format?: 'json' | 'csv' };
        return service.exportViewingKeys(payload.wallet, payload.format ?? 'json');
      },
    },
  ];
}
