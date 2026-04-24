import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="home-grid">
      <section className="hero card glow-card">
        <div>
          <p className="eyebrow">Institutional private payments</p>
          <h1>Operate confidential transfers with audit-ready reporting.</h1>
          <p className="muted hero-copy">
            PrivyRemit combines Umbra-backed confidential execution with payment links, recurring disbursement controls, and compliance exports in one production workspace.
          </p>
          <div className="hero-badges">
            <span className="badge-pill">Umbra-backed privacy</span>
            <span className="badge-pill">Institutional workflows</span>
            <span className="badge-pill">Compliance ready</span>
          </div>
        </div>
        <div className="hero-stats">
          <div>
            <strong>Private Balance</strong>
            <span className="muted">Encrypted balances by token</span>
          </div>
          <div>
            <strong>Scheduled Ops</strong>
            <span className="muted">Automated periodic settlements</span>
          </div>
          <div>
            <strong>Compliance Center</strong>
            <span className="muted">Viewing keys and export controls</span>
          </div>
          <div>
            <strong>Transaction History</strong>
            <span className="muted">Operational ledger with timestamps</span>
          </div>
        </div>
      </section>

      <section className="card feature-grid">
        <Link href="/payments/send" className="mini-card feature-card action-card">
          <p className="eyebrow">Transfer</p>
          <h3>Send Private Transfer</h3>
          <p className="muted">Execute confidential payment flow with validation and review.</p>
        </Link>
        <Link href="/payments/link" className="mini-card feature-card action-card">
          <p className="eyebrow">Link</p>
          <h3>Create Payment Link</h3>
          <p className="muted">Generate claimable links with status lifecycle and recipient privacy.</p>
        </Link>
        <Link href="/recurring" className="mini-card feature-card action-card">
          <p className="eyebrow">Recurring</p>
          <h3>Manage Schedules</h3>
          <p className="muted">Run scheduler and monitor active recurring disbursement obligations.</p>
        </Link>
        <Link href="/compliance" className="mini-card feature-card action-card">
          <p className="eyebrow">Compliance</p>
          <h3>Open Compliance Center</h3>
          <p className="muted">Export reports for accountants, audits, and internal finance workflows.</p>
        </Link>
      </section>

      <section className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
          <div>
            <p className="eyebrow">Recent activity</p>
            <h2 style={{ margin: 0 }}>Operations Snapshot</h2>
          </div>
          <Link className="btn" href="/payments/history">View full history</Link>
        </div>
        <div className="history-list">
          <article className="mini-card history-item">
            <strong>Private transfer completed</strong>
            <span className="muted">Recipient settlement executed with viewing key capture</span>
          </article>
          <article className="mini-card history-item">
            <strong>Payment link issued</strong>
            <span className="muted">Link created and available for asynchronous recipient claim</span>
          </article>
          <article className="mini-card history-item">
            <strong>Compliance export generated</strong>
            <span className="muted">CSV report available for audit and tax documentation</span>
          </article>
        </div>
      </section>
    </div>
  );
}
