'use client';

import { useEffect, useMemo, useState } from 'react';

type HistoryRow = {
  id: string;
  type: string;
  signature: string;
  recipient: string;
  amount: string;
  token: string;
  timestamp: number;
  memo?: string;
};

export default function PaymentsHistoryPage() {
  const [rows, setRows] = useState<HistoryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const response = await fetch('/api/history', { cache: 'no-store' });
        const payload = (await response.json()) as { history?: HistoryRow[] };
        if (!response.ok) {
          throw new Error('Failed to load history');
        }
        setRows(payload.history ?? []);
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : 'Unexpected history error');
      } finally {
        setLoading(false);
      }
    };

    void load();
  }, []);

  const filteredRows = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) {
      return rows;
    }
    return rows.filter((row) =>
      [row.recipient, row.token, row.signature, row.amount, row.memo ?? '']
        .join(' ')
        .toLowerCase()
        .includes(query),
    );
  }, [rows, search]);

  return (
    <section className="card">
      <p className="eyebrow">Payments</p>
      <h2 style={{ marginTop: 0 }}>Transaction History</h2>
      <p className="muted">Full operational ledger of private transfer activity.</p>

      <label className="field-stack" style={{ marginTop: '0.8rem' }}>
        <span className="muted">Search by recipient, token, signature</span>
        <input className="input" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search history" />
      </label>

      {loading ? <p className="muted" style={{ marginTop: '0.9rem' }}>Loading history...</p> : null}
      {error ? <p className="error-banner" style={{ marginTop: '0.9rem' }}>{error}</p> : null}

      {!loading && !error ? (
        <div className="table-wrap" style={{ marginTop: '0.9rem' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Recipient</th>
                <th>Amount</th>
                <th>Token</th>
                <th>Type</th>
                <th>Signature</th>
              </tr>
            </thead>
            <tbody>
              {filteredRows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="muted">No transaction rows found.</td>
                </tr>
              ) : (
                filteredRows.map((row) => (
                  <tr key={row.id}>
                    <td>{new Date(row.timestamp).toLocaleString()}</td>
                    <td>{row.recipient}</td>
                    <td>{row.amount}</td>
                    <td>{row.token}</td>
                    <td>{row.type}</td>
                    <td><code>{row.signature.slice(0, 14)}...</code></td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      ) : null}
    </section>
  );
}
