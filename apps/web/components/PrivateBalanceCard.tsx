type BalanceEntry = {
  token: string;
  amount: string;
  symbol: string;
};

export function PrivateBalanceCard({ wallet, balances }: { wallet: string; balances: BalanceEntry[] }) {
  return (
    <section className="card">
      <p className="eyebrow">Confidential wallet</p>
      <h3 style={{ marginTop: 0 }}>Private balances</h3>
      <p className="muted" style={{ marginTop: 0 }}>
        Wallet: <code>{wallet}</code>
      </p>
      <div style={{ display: 'grid', gap: '0.5rem' }}>
        {balances.length === 0 ? <p className="muted">No private balances yet. Fund the wallet through the agent first.</p> : null}
        {balances.map((balance) => (
          <div key={`${balance.token}-${balance.amount}`} className="mini-card">
            <strong>{balance.symbol}</strong>
            <div className="muted">{balance.amount}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
