import { ViewingKeyExport } from '../../components/ViewingKeyExport';

const DEFAULT_WALLET = process.env.NEXT_PUBLIC_SENDER_WALLET ?? '';

export default function TaxPage() {
  if (!DEFAULT_WALLET) {
    return (
      <section className="card">
        <p className="eyebrow">Compliance and tax</p>
        <h3 style={{ marginTop: 0 }}>Viewing key export</h3>
        <p className="muted">Set `NEXT_PUBLIC_SENDER_WALLET` to enable export.</p>
      </section>
    );
  }

  return <ViewingKeyExport wallet={DEFAULT_WALLET} />;
}
