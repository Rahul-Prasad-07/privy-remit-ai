import type { PrivyStorage } from '../lib/storage';
import { encodeUrlPayload, generateId, hashValue } from '../lib/utils';
import type { PaymentLinkInput, PaymentLinkResult, UmbraAdapter } from '../types';

interface CreatePaymentLinkConfig {
  appUrl: string;
}

export async function createPaymentLink(
  adapter: UmbraAdapter,
  storage: PrivyStorage,
  input: PaymentLinkInput,
  config: CreatePaymentLinkConfig,
): Promise<PaymentLinkResult> {
  if (input.amount <= 0) {
    throw new Error('Amount must be greater than zero');
  }

  const oneTime = await adapter.createOneTimeAddress({ amount: input.amount, token: input.token });

  const funding = await adapter.shieldTransfer({
    sender: input.sender,
    recipient: oneTime.address,
    amount: input.amount,
    token: input.token,
    memo: input.message,
  });

  const linkId = generateId('plink');
  const expiresAt = input.expiresInDays
    ? new Date(Date.now() + input.expiresInDays * 86400000).toISOString()
    : undefined;

  const claimPayload = encodeUrlPayload({
    oneTimeAddress: oneTime.address,
    claimCode: oneTime.claimCode,
    token: input.token,
    amount: input.amount,
    message: input.message,
  });

  const claimUrl = `${config.appUrl.replace(/\/$/, '')}/claim/${linkId}#${claimPayload}`;

  await storage.savePaymentLink({
    linkId,
    fundingSignature: funding.signature,
    viewingKey: funding.viewingKey,
    amount: input.amount.toString(),
    token: input.token,
    message: input.message,
    status: 'active',
    oneTimeAddress: oneTime.address,
    claimCodeHash: hashValue(oneTime.claimCode),
    createdAt: new Date().toISOString(),
    expiresAt,
  });

  return {
    linkId,
    claimUrl,
    viewingKey: funding.viewingKey,
    oneTimeAddress: oneTime.address,
    expiresAt,
  };
}
