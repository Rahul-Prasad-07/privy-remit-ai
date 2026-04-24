'use client';

import { useState } from 'react';

export function ViewingKeyExport({ wallet }: { wallet: string }) {
  const [format, setFormat] = useState<'json' | 'csv'>('json');
  const [output, setOutput] = useState('');
  const [loading, setLoading] = useState(false);

  const copyOutput = async () => {
    if (!output) return;
    await navigator.clipboard.writeText(output);
  };

  const runExport = async () => {
    setLoading(true);
    const response = await fetch('/api/agent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: `Export viewing keys for ${wallet} in ${format}`,
      }),
    });

    const data = (await response.json()) as { reply: string };
    setOutput(data.reply);
    setLoading(false);
  };

  return (
    <section className="card">
      <p className="eyebrow">Compliance and tax</p>
      <h3 style={{ marginTop: 0 }}>Viewing key export</h3>
      <p className="muted" style={{ marginTop: 0 }}>
        Export confidential transaction proofs for audits, finance, and tax operations.
      </p>
      <div className="row" style={{ marginBottom: '0.6rem' }}>
        <select className="input" value={format} onChange={(event) => setFormat(event.target.value as 'json' | 'csv')}>
          <option value="json">JSON</option>
          <option value="csv">CSV</option>
        </select>
        <button className="btn primary" onClick={() => void runExport()} disabled={loading}>
          {loading ? 'Exporting...' : 'Export'}
        </button>
        <button className="btn" onClick={() => void copyOutput()} disabled={!output || loading}>Copy</button>
      </div>
      <textarea className="input" style={{ minHeight: 200 }} readOnly value={output} placeholder="Export data appears here" />
    </section>
  );
}
