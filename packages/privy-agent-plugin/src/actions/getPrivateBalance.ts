import type { UmbraAdapter, WalletIdentity } from '../types';

export async function getPrivateBalance(adapter: UmbraAdapter, wallet: WalletIdentity) {
  return adapter.getPrivateBalances(wallet.address);
}
