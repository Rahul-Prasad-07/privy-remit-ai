'use client';

import { useState } from 'react';

type LinkRecord = {
  linkId: string;
  claimUrl?: string;
};

export default function PaymentLinkPage() {
  const [amount, setAmount] = useState('100');
  const [token, setToken] = useState('USDC');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [link, setLink] = useState<LinkRecord | null>(null);

  const createLink = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `Create a payment link for ${amount} ${token}${message ? ` with message ${message}` : ''}`,
        }),
      });

      const payload = (await response.json()) as { reply?: string };
      if (!response.ok) {
        throw new Error(payload.reply ?? 'Failed to create link');
      }

      const urlMatch = payload.reply?.match(/https?:\/\/\S+/);
      setLink({
        linkId: `link_${Date.now()}`,
        claimUrl: urlMatch?.[0] ?? payload.reply,
      });
    } catch (createError) {
      setError(createError instanceof Error ? createError.message : 'Unexpected link error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="card">
      <p className="eyebrow">Payments</p>
      <h2 style={{ marginTop: 0 }}>Create Payment Link</h2>
      <p className="muted">Issue claimable private payment links without requiring recipient address pre-sharing.</p>

      <div className="field-grid" style={{ marginTop: '0.8rem' }}>
        <label className="field-stack">
          <span className="muted">Amount</span>
          <input className="input" value={amount} onChange={(event) => setAmount(event.target.value)} />
        </label>

        <label className="field-stack">
          <span className="muted">Token</span>
          <select className="input" value={token} onChange={(event) => setToken(event.target.value)}>
            <option value="USDC">USDC</option>
            <option value="USDT">USDT</option>
            <option value="SOL">SOL</option>
          </select>
        </label>

        <label className="field-stack" style={{ gridColumn: '1 / -1' }}>
          <span className="muted">Message (optional)</span>
          <input
            className="input"
            placeholder="Contractor payout April"
            value={message}
            onChange={(event) => setMessage(event.target.value)}
          />
        </label>
      </div>

      <div className="row" style={{ marginTop: '0.9rem' }}>
        <button className="btn primary" onClick={() => void createLink()} disabled={loading}>
          {loading ? 'Creating...' : 'Create Payment Link'}
        </button>
      </div>

      {error ? <p className="error-banner" style={{ marginTop: '0.8rem' }}>{error}</p> : null}

      {link ? (
        <section className="success-banner" style={{ marginTop: '0.9rem' }}>
          <strong>Payment link created</strong>
          <p style={{ margin: '0.35rem 0 0' }}>{link.claimUrl}</p>
          <div className="row" style={{ marginTop: '0.8rem' }}>
            <button
              className="btn"
              onClick={async () => {
                if (link.claimUrl) {
                  await navigator.clipboard.writeText(link.claimUrl);
                }
              }}
            >
              Copy link
            </button>
          </div>
        </section>
      ) : null}
    </section>
  );
}
