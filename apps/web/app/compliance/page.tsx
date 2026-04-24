'use client';

import { useEffect, useMemo, useState } from 'react';

type HistoryRow = {
  id: string;
  recipient: string;
  amount: string;
  token: string;
  signature: string;
  timestamp: number;
};

function toCsv(rows: HistoryRow[]) {
  const headers = ['id', 'recipient', 'amount', 'token', 'signature', 'timestamp'];
  const body = rows.map((row) => [row.id, row.recipient, row.amount, row.token, row.signature, row.timestamp].join(','));
  return [headers.join(','), ...body].join('\n');
}

export default function CompliancePage() {
  const [rows, setRows] = useState<HistoryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const response = await fetch('/api/history', { cache: 'no-store' });
        const payload = (await response.json()) as { history?: HistoryRow[] };
        if (!response.ok) {
          throw new Error('Failed to load compliance data');
        }
        setRows(payload.history ?? []);
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : 'Unexpected compliance error');
      } finally {
        setLoading(false);
      }
    };

    void load();
  }, []);

  const totalAmount = useMemo(() => rows.reduce((acc, row) => acc + Number(row.amount || '0'), 0), [rows]);
  const uniqueRecipients = useMemo(() => new Set(rows.map((row) => row.recipient)).size, [rows]);

  const exportJson = async () => {
    const content = JSON.stringify(rows, null, 2);
    const blob = new Blob([content], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `compliance-export-${Date.now()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const exportCsv = async () => {
    const blob = new Blob([toCsv(rows)], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `compliance-export-${Date.now()}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="home-grid">
      <section className="card">
        <p className="eyebrow">Compliance center</p>
        <h2 style={{ marginTop: 0 }}>Audit & Tax Readiness</h2>
        <p className="muted">Track documented private transfers and export accountant-friendly evidence.</p>

        <section className="kpi-grid" style={{ marginTop: '0.9rem' }}>
          <article className="mini-card kpi-card">
            <span className="muted">Documented transfers</span>
            <strong>{rows.length}</strong>
          </article>
          <article className="mini-card kpi-card">
            <span className="muted">Recipients</span>
            <strong>{uniqueRecipients}</strong>
          </article>
          <article className="mini-card kpi-card">
            <span className="muted">Total amount</span>
            <strong>{totalAmount.toFixed(2)}</strong>
          </article>
          <article className="mini-card kpi-card">
            <span className="muted">Compliance status</span>
            <strong>{rows.length > 0 ? 'Ready' : 'Pending data'}</strong>
          </article>
        </section>

        <div className="row" style={{ marginTop: '0.9rem' }}>
          <button className="btn" onClick={() => void exportCsv()} disabled={rows.length === 0}>Export CSV</button>
          <button className="btn" onClick={() => void exportJson()} disabled={rows.length === 0}>Export JSON</button>
        </div>
      </section>

      <section className="card">
        <h3 style={{ marginTop: 0 }}>Documented Transactions</h3>
        {loading ? <p className="muted">Loading compliance history...</p> : null}
        {error ? <p className="error-banner">{error}</p> : null}

        {!loading && !error ? (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Recipient</th>
                  <th>Amount</th>
                  <th>Token</th>
                  <th>Signature</th>
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="muted">No rows yet. Execute private transfers first.</td>
                  </tr>
                ) : rows.map((row) => (
                  <tr key={row.id}>
                    <td>{new Date(row.timestamp).toLocaleDateString()}</td>
                    <td>{row.recipient}</td>
                    <td>{row.amount}</td>
                    <td>{row.token}</td>
                    <td><code>{row.signature.slice(0, 14)}...</code></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </section>
    </div>
  );
}
