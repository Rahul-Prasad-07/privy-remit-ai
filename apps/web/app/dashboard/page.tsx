'use client';

import { useEffect, useState } from 'react';
import { PaymentLinkCard } from '../../components/PaymentLinkCard';
import { PrivateBalanceCard } from '../../components/PrivateBalanceCard';

const DEFAULT_WALLET = process.env.NEXT_PUBLIC_SENDER_WALLET ?? '';

type BalanceResponse = { wallet: string; balances: Array<{ token: string; amount: string; symbol: string }> };
type LinksResponse = { links: Array<{ linkId: string; amount: string; token: string; status: string; createdAt: string }> };

export default function DashboardPage() {
  const [balance, setBalance] = useState<BalanceResponse>({ wallet: DEFAULT_WALLET, balances: [] });
  const [links, setLinks] = useState<LinksResponse>({ links: [] });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!DEFAULT_WALLET) {
      return;
    }

    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const [balanceRes, linksRes] = await Promise.all([
          fetch(`/api/dashboard?wallet=${encodeURIComponent(DEFAULT_WALLET)}`, { cache: 'no-store' }),
          fetch('/api/links', { cache: 'no-store' }),
        ]);

        if (!balanceRes.ok || !linksRes.ok) {
          throw new Error('Failed to load dashboard data');
        }

        setBalance((await balanceRes.json()) as BalanceResponse);
        setLinks((await linksRes.json()) as LinksResponse);
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : 'Unexpected dashboard error');
      } finally {
        setLoading(false);
      }
    };

    void load();
  }, []);

  const totalBalanceUsd = balance.balances.reduce((sum, entry) => sum + Number(entry.amount || '0'), 0);
  const activeLinks = links.links.filter((entry) => entry.status === 'active').length;

  return (
    <div style={{ display: 'grid', gap: '1rem' }}>
      <section className="card">
        <p className="eyebrow">Mission control</p>
        <h2 style={{ marginTop: 0 }}>Dashboard</h2>
        <p className="muted" style={{ marginBottom: 0 }}>
          Monitor wallet posture, active claims, and operational readiness.
        </p>
        {!DEFAULT_WALLET ? (
          <p className="muted" style={{ marginBottom: 0 }}>
            Set `NEXT_PUBLIC_SENDER_WALLET` to view balances.
          </p>
        ) : null}
        {error ? <p className="error-banner">{error}</p> : null}
      </section>
      <section className="kpi-grid">
        <article className="mini-card kpi-card">
          <span className="muted">Tracked wallet</span>
          <strong>{balance.wallet || 'Not configured'}</strong>
        </article>
        <article className="mini-card kpi-card">
          <span className="muted">Private balance sum</span>
          <strong>{totalBalanceUsd.toFixed(2)}</strong>
        </article>
        <article className="mini-card kpi-card">
          <span className="muted">Payment links</span>
          <strong>{links.links.length}</strong>
        </article>
        <article className="mini-card kpi-card">
          <span className="muted">Active links</span>
          <strong>{activeLinks}</strong>
        </article>
      </section>
      {loading ? <section className="card muted">Loading dashboard data...</section> : null}
      <PrivateBalanceCard wallet={balance.wallet} balances={balance.balances} />
      <PaymentLinkCard links={links.links} />
    </div>
  );
}
