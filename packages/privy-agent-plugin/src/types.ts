export type Network = 'devnet' | 'mainnet-beta';

export type Frequency = 'weekly' | 'biweekly' | 'monthly';

export type TokenSymbol = 'SOL' | 'USDC' | 'USDT' | string;

export interface WalletIdentity {
  address: string;
}

export interface ShieldTransferInput {
  sender: WalletIdentity;
  recipient: string;
  amount: number;
  token: TokenSymbol;
  memo?: string;
}

export interface ShieldTransferResult {
  signature: string;
  viewingKey: string;
  stealthAddress: string;
  timestamp: number;
}

export interface PaymentLinkInput {
  sender: WalletIdentity;
  amount: number;
  token: TokenSymbol;
  message?: string;
  expiresInDays?: number;
}

export interface PaymentLinkResult {
  linkId: string;
  claimUrl: string;
  viewingKey: string;
  oneTimeAddress: string;
  expiresAt?: string;
}

export interface RecurringInput {
  sender: WalletIdentity;
  recipient: string;
  amount: number;
  token: TokenSymbol;
  frequency: Frequency;
  note?: string;
  startImmediately?: boolean;
}

export interface RecurringSchedule {
  scheduleId: string;
  sender: string;
  recipient: string;
  amount: number;
  token: TokenSymbol;
  frequency: Frequency;
  note?: string;
  nextPaymentDate: string;
  status: 'active' | 'paused' | 'cancelled';
  executionLog: Array<{
    signature: string;
    viewingKey: string;
    timestamp: number;
  }>;
}

export interface ViewingKeyRecord {
  id: string;
  signature: string;
  viewingKey: string;
  amount: string;
  token: TokenSymbol;
  sender: string;
  recipient: string;
  memo?: string;
  timestamp: number;
  scheduleId?: string;
}

export interface PaymentLinkRecord {
  linkId: string;
  fundingSignature: string;
  viewingKey: string;
  amount: string;
  token: TokenSymbol;
  message?: string;
  status: 'active' | 'claimed' | 'expired';
  oneTimeAddress: string;
  claimCodeHash: string;
  createdAt: string;
  expiresAt?: string;
  claimedAt?: string;
}

export interface PrivateBalance {
  token: string;
  symbol: string;
  amount: string;
}

export interface UmbraAdapter {
  shieldTransfer(input: ShieldTransferInput): Promise<ShieldTransferResult>;
  createOneTimeAddress(input: { amount: number; token: TokenSymbol }): Promise<{ address: string; claimCode: string }>;
  claimToWallet(input: { claimCode: string; oneTimeAddress: string; recipientWallet: string }): Promise<{ signature: string }>;
  getPrivateBalances(wallet: string): Promise<PrivateBalance[]>;
  getViewingKeyHistory(wallet: string, from?: Date, to?: Date): Promise<Array<{ signature: string; viewingKey: string; timestamp: number }>>;
}

export interface PrivyTool<Input, Output> {
  name: string;
  description: string;
  invoke(input: Input): Promise<Output>;
}
