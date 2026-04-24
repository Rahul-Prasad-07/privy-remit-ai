import './globals.css';
import Link from 'next/link';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'PrivyRemit — Private Payments Console',
  description: 'Institutional-grade private payment operations on Solana with Umbra',
};

const SENDER_WALLET = process.env.NEXT_PUBLIC_SENDER_WALLET ?? 'Not configured';

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="app-shell container">
          <aside className="card sidebar">
            <div className="brand-block">
              <strong>PrivyRemit</strong>
              <p className="muted" style={{ margin: '0.2rem 0 0' }}>
                Private Finance Ops
              </p>
            </div>
            <nav className="sidebar-nav">
              <Link href="/">Dashboard</Link>
              <Link href="/payments/send">Send Transfer</Link>
              <Link href="/payments/link">Payment Links</Link>
              <Link href="/recurring">Recurring</Link>
              <Link href="/payments/history">History</Link>
              <Link href="/compliance">Compliance</Link>
              <Link href="/tax">Tax Export</Link>
              <Link href="/console">Command Console</Link>
            </nav>
          </aside>

          <div className="main-shell">
            <header className="card topbar app-topbar">
              <div>
                <strong>Institutional Privacy Dashboard</strong>
                <p className="muted" style={{ margin: '0.3rem 0 0' }}>
                  Umbra-backed confidential transfers • compliance by default
                </p>
              </div>
              <div className="wallet-chip">
                <span className="muted">Operator Wallet</span>
                <code>{SENDER_WALLET}</code>
              </div>
            </header>

            <main>{children}</main>
          </div>
        </div>
      </body>
    </html>
  );
}
