import { ChatWindow } from '../../components/ChatWindow';

export default function ConsolePage() {
  return (
    <div className="home-grid">
      <section className="card">
        <p className="eyebrow">Advanced controls</p>
        <h2 style={{ marginTop: 0 }}>Command Console</h2>
        <p className="muted" style={{ marginBottom: 0 }}>
          Use natural-language command orchestration for power operations and rapid prototyping.
        </p>
      </section>
      <ChatWindow />
    </div>
  );
}
