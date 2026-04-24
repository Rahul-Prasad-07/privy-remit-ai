'use client';

import { useState } from 'react';
import Link from 'next/link';

type Step = 'recipient' | 'amount' | 'confirm' | 'success';

const TOKEN_OPTIONS = ['USDC', 'USDT', 'SOL'];

export default function SendTransferPage() {
  const [step, setStep] = useState<Step>('recipient');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState('');
  const [form, setForm] = useState({
    recipient: '',
    amount: '50',
    token: 'USDC',
    memo: '',
  });

  const goNext = async () => {
    setError('');

    if (step === 'recipient') {
      if (!form.recipient.trim()) {
        setError('Recipient wallet is required.');
        return;
      }
      setStep('amount');
      return;
    }

    if (step === 'amount') {
      const numericAmount = Number(form.amount);
      if (Number.isNaN(numericAmount) || numericAmount <= 0) {
        setError('Amount must be a positive number.');
        return;
      }
      setStep('confirm');
      return;
    }

    if (step === 'confirm') {
      setLoading(true);
      try {
        const message = `Send ${form.amount} ${form.token} privately to ${form.recipient}${form.memo ? ` for ${form.memo}` : ''}`;
        const response = await fetch('/api/agent', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message }),
        });

        const payload = (await response.json()) as { reply?: string };
        if (!response.ok) {
          throw new Error(payload.reply ?? 'Transfer failed');
        }

        setResult(payload.reply ?? 'Transfer submitted.');
        setStep('success');
      } catch (submitError) {
        setError(submitError instanceof Error ? submitError.message : 'Unexpected transfer error');
      } finally {
        setLoading(false);
      }
    }
  };

  const goBack = () => {
    if (step === 'amount') setStep('recipient');
    if (step === 'confirm') setStep('amount');
  };

  return (
    <section className="card">
      <p className="eyebrow">Payments</p>
      <h2 style={{ marginTop: 0 }}>Send Private Transfer</h2>
      <p className="muted">Step {step === 'recipient' ? '1' : step === 'amount' ? '2' : step === 'confirm' ? '3' : '✓'} of 3</p>

      {step !== 'success' ? (
        <div className="field-grid" style={{ marginTop: '0.8rem' }}>
          <label className="field-stack" style={{ gridColumn: '1 / -1' }}>
            <span className="muted">Recipient wallet</span>
            <input
              className="input"
              placeholder="Base58 wallet address"
              value={form.recipient}
              onChange={(event) => setForm((prev) => ({ ...prev, recipient: event.target.value }))}
              disabled={step !== 'recipient'}
            />
          </label>

          <label className="field-stack">
            <span className="muted">Amount</span>
            <input
              className="input"
              value={form.amount}
              onChange={(event) => setForm((prev) => ({ ...prev, amount: event.target.value }))}
              disabled={step === 'recipient'}
            />
          </label>

          <label className="field-stack">
            <span className="muted">Token</span>
            <select
              className="input"
              value={form.token}
              onChange={(event) => setForm((prev) => ({ ...prev, token: event.target.value }))}
              disabled={step === 'recipient'}
            >
              {TOKEN_OPTIONS.map((token) => (
                <option key={token} value={token}>{token}</option>
              ))}
            </select>
          </label>

          <label className="field-stack" style={{ gridColumn: '1 / -1' }}>
            <span className="muted">Memo (optional)</span>
            <input
              className="input"
              placeholder="Invoice, allowance, payroll note"
              value={form.memo}
              onChange={(event) => setForm((prev) => ({ ...prev, memo: event.target.value }))}
              disabled={step === 'recipient'}
            />
          </label>
        </div>
      ) : null}

      {step === 'confirm' ? (
        <section className="mini-card" style={{ marginTop: '0.9rem' }}>
          <strong>Review</strong>
          <p className="muted" style={{ margin: '0.35rem 0 0' }}>
            {form.amount} {form.token} → {form.recipient}
          </p>
          <p className="muted" style={{ margin: '0.2rem 0 0' }}>
            {form.memo || 'No memo'}
          </p>
        </section>
      ) : null}

      {step === 'success' ? (
        <section className="success-banner" style={{ marginTop: '0.9rem' }}>
          <strong>Transfer executed</strong>
          <p style={{ margin: '0.35rem 0 0' }}>{result}</p>
          <div className="row" style={{ marginTop: '0.8rem' }}>
            <Link className="btn primary" href="/payments/history">Open History</Link>
            <button className="btn" onClick={() => {
              setStep('recipient');
              setResult('');
              setForm({ recipient: '', amount: '50', token: 'USDC', memo: '' });
            }}>
              Send another
            </button>
          </div>
        </section>
      ) : null}

      {error ? <p className="error-banner" style={{ marginTop: '0.8rem' }}>{error}</p> : null}

      {step !== 'success' ? (
        <div className="row" style={{ marginTop: '0.9rem', justifyContent: 'space-between' }}>
          <button className="btn" onClick={goBack} disabled={step === 'recipient' || loading}>Back</button>
          <button className="btn primary" onClick={() => void goNext()} disabled={loading}>
            {loading ? 'Processing...' : step === 'confirm' ? 'Sign & Send' : 'Continue'}
          </button>
        </div>
      ) : null}
    </section>
  );
}
