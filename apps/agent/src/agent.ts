import { PrivyAgentService, createUmbraAdapter } from '@privy-remit/privy-agent-plugin';
import { runCommand } from './tools';
import { SYSTEM_PROMPT } from './prompts';

async function main() {
  const senderWallet = process.env.UMBRA_SENDER_WALLET;
  if (!senderWallet) {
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

  const service = new PrivyAgentService({
    adapter,
    storageDir: '.privy-data/agent',
    appUrl: process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000',
  });

  const message = process.argv.slice(2).join(' ') || `Show private balance for ${senderWallet}`;
  const output = await runCommand(service, message, senderWallet);

  process.stdout.write(`${SYSTEM_PROMPT.trim()}\n\n`);
  process.stdout.write(`Command: ${message}\n`);
  process.stdout.write(`${output}\n`);
}

main().catch((error) => {
  process.stderr.write(`${(error as Error).message}\n`);
  process.exit(1);
});
