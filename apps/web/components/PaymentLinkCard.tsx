type PaymentLinkItem = {
  linkId: string;
  amount: string;
  token: string;
  status: string;
  createdAt: string;
};

export function PaymentLinkCard({ links }: { links: PaymentLinkItem[] }) {
  return (
    <section className="card">
      <p className="eyebrow">Private payments</p>
      <h3 style={{ marginTop: 0 }}>Payment links</h3>
      <div style={{ display: 'grid', gap: '0.5rem' }}>
        {links.length === 0 ? <p className="muted">No private links yet. Create one from the chat.</p> : null}
        {links.map((link) => (
          <div key={link.linkId} className="mini-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem' }}>
              <strong>{link.amount} {link.token}</strong>
              <span className="muted">{link.status}</span>
            </div>
            <div className="muted" style={{ marginTop: '0.3rem' }}>
              <code>{link.linkId}</code>
            </div>
            <div className="muted">{new Date(link.createdAt).toLocaleString()}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
