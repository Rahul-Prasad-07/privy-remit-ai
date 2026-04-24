import { PrivyAgentService, createUmbraAdapter } from '@privy-remit/privy-agent-plugin';

declare global {
  // eslint-disable-next-line no-var
  var __privyService: PrivyAgentService | undefined;
}

export function getService() {
  if (!globalThis.__privyService) {
    if (!process.env.UMBRA_PRIVATE_KEY_JSON) {
      throw new Error('Missing required env: UMBRA_PRIVATE_KEY_JSON');
    }
    if (!process.env.UMBRA_SENDER_WALLET) {
      throw new Error('Missing required env: UMBRA_SENDER_WALLET');
    }

    const network =
      (process.env.SOLANA_NETWORK as 'devnet' | 'mainnet-beta' | undefined)
      ?? (process.env.UMBRA_NETWORK as 'devnet' | 'mainnet-beta' | undefined)
      ?? 'devnet';

    const adapter = createUmbraAdapter({
      network,
      rpcUrl: process.env.SOLANA_RPC_URL,
    });

    globalThis.__privyService = new PrivyAgentService({
      adapter,
      storageDir: '.privy-data/web',
      appUrl: process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000',
    });
  }

  return globalThis.__privyService;
}
