'use client';

import { useState } from 'react';

type ChatMessage = {
  role: 'user' | 'assistant';
  content: string;
  createdAt: number;
};

const STARTERS = [
  {
    label: 'Transfer',
    message: 'Send 250 USDC privately to <recipient_wallet> for supplier settlement',
  },
  {
    label: 'Payment link',
    message: 'Create a payment link for 180 USDC with message Contractor payout April',
  },
  {
    label: 'Recurring',
    message: 'Schedule 320 USDC monthly to <recipient_wallet> for recurring vendor invoice',
  },
  {
    label: 'Balance check',
    message: 'Show my private balance',
  },
  {
    label: 'Compliance',
    message: 'Export viewing keys in csv',
  },
];

type BuilderAction = 'transfer' | 'link' | 'schedule' | 'balance' | 'export';

export function ChatWindow() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content: 'Command console ready. I can execute private transfers, create claim links, run recurring schedules, and export compliance records.',
      createdAt: Date.now(),
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [action, setAction] = useState<BuilderAction>('transfer');
  const [amount, setAmount] = useState('50');
  const [token, setToken] = useState('USDC');
  const [recipient, setRecipient] = useState('');
  const [frequency, setFrequency] = useState('monthly');
  const [note, setNote] = useState('');

  const buildCommand = () => {
    if (action === 'transfer') {
      return `Send ${amount || '50'} ${token} privately to ${recipient || '<recipient_wallet>'}${note ? ` for ${note}` : ''}`;
    }
    if (action === 'link') {
      return `Create a payment link for ${amount || '50'} ${token}${note ? ` with message ${note}` : ''}`;
    }
    if (action === 'schedule') {
      return `Schedule ${amount || '50'} ${token} ${frequency} to ${recipient || '<recipient_wallet>'}${note ? ` for ${note}` : ''}`;
    }
    if (action === 'balance') {
      return 'Show my private balance';
    }
    return `Export viewing keys in ${token === 'USDT' ? 'json' : 'csv'}`;
  };

  const useBuilderCommand = () => {
    setInput(buildCommand());
  };

  const send = async (prefilled?: string) => {
    const content = (prefilled ?? input).trim();
    if (!content || loading) return;

    setError('');
    setMessages((prev) => [...prev, { role: 'user', content, createdAt: Date.now() }]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: content }),
      });

      const data = (await res.json()) as { reply?: string };
      if (!res.ok) {
        throw new Error(data.reply ?? 'Private action failed');
      }

      setMessages((prev) => [...prev, { role: 'assistant', content: data.reply ?? 'Done.', createdAt: Date.now() }]);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unexpected error';
      setError(message);
      setMessages((prev) => [...prev, { role: 'assistant', content: `Error: ${message}`, createdAt: Date.now() }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="card glow-card">
      <div className="chat-shell">
        <div className="chat-header">
          <div>
            <p className="eyebrow">Operator console</p>
            <h2 style={{ margin: 0 }}>Execute and monitor private financial commands</h2>
          </div>
          <div className="status-pill">
            <span className={`status-dot ${loading ? 'pulse' : 'live'}`} />
            {loading ? 'Processing' : 'Ready'}
          </div>
        </div>

        <div className="command-builder">
          <div className="command-builder-header">
            <strong>Command builder</strong>
            <span className="muted">Generate clean command syntax for operators</span>
          </div>
          <div className="builder-grid">
            <label className="builder-field">
              <span className="muted">Action</span>
              <select className="input" value={action} onChange={(event) => setAction(event.target.value as BuilderAction)}>
                <option value="transfer">Private transfer</option>
                <option value="link">Payment link</option>
                <option value="schedule">Recurring schedule</option>
                <option value="balance">Balance check</option>
                <option value="export">Export viewing keys</option>
              </select>
            </label>
            {(action === 'transfer' || action === 'link' || action === 'schedule') ? (
              <label className="builder-field">
                <span className="muted">Amount</span>
                <input className="input" value={amount} onChange={(event) => setAmount(event.target.value)} placeholder="50" />
              </label>
            ) : null}
            {(action === 'transfer' || action === 'link' || action === 'schedule') ? (
              <label className="builder-field">
                <span className="muted">Token</span>
                <select className="input" value={token} onChange={(event) => setToken(event.target.value)}>
                  <option value="USDC">USDC</option>
                  <option value="USDT">USDT</option>
                  <option value="SOL">SOL</option>
                </select>
              </label>
            ) : null}
            {(action === 'transfer' || action === 'schedule') ? (
              <label className="builder-field">
                <span className="muted">Recipient wallet</span>
                <input className="input" value={recipient} onChange={(event) => setRecipient(event.target.value)} placeholder="Base58 Solana wallet" />
              </label>
            ) : null}
            {action === 'schedule' ? (
              <label className="builder-field">
                <span className="muted">Frequency</span>
                <select className="input" value={frequency} onChange={(event) => setFrequency(event.target.value)}>
                  <option value="weekly">Weekly</option>
                  <option value="biweekly">Biweekly</option>
                  <option value="monthly">Monthly</option>
                </select>
              </label>
            ) : null}
            {(action === 'transfer' || action === 'link' || action === 'schedule') ? (
              <label className="builder-field builder-span-2">
                <span className="muted">Memo / context</span>
                <input className="input" value={note} onChange={(event) => setNote(event.target.value)} placeholder="Invoice #2042 or monthly allowance" />
              </label>
            ) : null}
          </div>
          <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
            <code className="muted command-preview">{buildCommand()}</code>
            <button className="btn" onClick={useBuilderCommand}>Use in composer</button>
          </div>
        </div>

        <div className="message-stream">
          {messages.map((message, index) => (
            <div key={`${message.role}-${index}`} className={`message-row ${message.role}`}>
              <div className={`message-bubble ${message.role}`}>
                <div>{message.content}</div>
                <div className="message-meta muted">{new Date(message.createdAt).toLocaleTimeString()}</div>
              </div>
            </div>
          ))}

          {loading ? (
            <div className="message-row assistant">
              <div className="message-bubble assistant typing">
                <span />
                <span />
                <span />
              </div>
            </div>
          ) : null}
        </div>

        {error ? <div className="error-banner">{error}</div> : null}

        <div className="starter-grid">
          {STARTERS.map((starter) => (
            <button key={starter.label} className="starter-card" onClick={() => void send(starter.message)}>
              <span className="starter-label">{starter.label}</span>
              <span className="starter-copy">{starter.message}</span>
            </button>
          ))}
        </div>

        <div className="composer">
          <input
            className="input"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Try: Send 50 USDC privately to <recipient_wallet>"
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault();
                void send();
              }
            }}
          />
          <button className="btn primary send-button" disabled={loading} onClick={() => void send()}>
            {loading ? 'Working…' : 'Send'}
          </button>
        </div>
      </div>
    </section>
  );
}
