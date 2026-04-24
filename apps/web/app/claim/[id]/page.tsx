'use client';

import { useMemo, useState } from 'react';
import { useParams } from 'next/navigation';

function decodeHash() {
  if (typeof window === 'undefined') return null;
  const hash = window.location.hash.replace(/^#/, '');
  if (!hash) return null;
  try {
    const base64 = hash.replace(/-/g, '+').replace(/_/g, '/');
    const decoded = atob(base64);
    const utf8 = decodeURIComponent(
      decoded
        .split('')
        .map((char) => `%${char.charCodeAt(0).toString(16).padStart(2, '0')}`)
        .join(''),
    );

    return JSON.parse(utf8) as {
      claimCode: string;
      oneTimeAddress: string;
      amount: number;
      token: string;
      message?: string;
    };
  } catch {
    return null;
  }
}

export default function ClaimPage() {
  const params = useParams<{ id: string }>();
  const payload = useMemo(() => decodeHash(), []);
  const [wallet, setWallet] = useState('wallet_claimant_1');
  const [status, setStatus] = useState('');

  const claim = async () => {
    if (!payload) {
      setStatus('Invalid claim payload');
      return;
    }

    const response = await fetch('/api/claim', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        linkId: params.id,
        claimCode: payload.claimCode,
        oneTimeAddress: payload.oneTimeAddress,
        recipientWallet: wallet,
      }),
    });

    if (!response.ok) {
      const error = (await response.json()) as { error: string };
      setStatus(error.error);
      return;
    }

    setStatus('Claimed successfully');
  };

  return (
    <section className="card" style={{ maxWidth: 520, margin: '0 auto' }}>
      <h2 style={{ marginTop: 0 }}>Claim private payment</h2>
      {payload ? (
        <p className="muted">
          You are claiming <strong>{payload.amount} {payload.token}</strong>{' '}
          {payload.message ? `(${payload.message})` : ''}
        </p>
      ) : (
        <p className="muted">Open this page from a full payment link containing claim metadata.</p>
      )}

      <label className="muted">Recipient wallet</label>
      <input className="input" value={wallet} onChange={(event) => setWallet(event.target.value)} />

      <div style={{ marginTop: '0.8rem' }}>
        <button className="btn primary" onClick={() => void claim()} disabled={!payload}>
          Claim now
        </button>
      </div>

      <p className="muted" style={{ marginTop: '0.8rem' }}>{status}</p>
    </section>
  );
}
