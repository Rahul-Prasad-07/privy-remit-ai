'use client';

import { useEffect, useState } from 'react';

type Schedule = {
  scheduleId: string;
  recipient: string;
  amount: number;
  token: string;
  frequency: string;
  nextPaymentDate: string;
  status: string;
};

export default function RecurringPage() {
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    const response = await fetch('/api/schedules', { cache: 'no-store' });
    const data = (await response.json()) as { schedules: Schedule[] };
    setSchedules(data.schedules);
    setLoading(false);
  };

  useEffect(() => {
    void load();
  }, []);

  const runScheduler = async () => {
    const response = await fetch('/api/schedule', { method: 'POST' });
    const data = (await response.json()) as { processed: number; failed: number };
    setStatus(`Scheduler run complete: processed ${data.processed}, failed ${data.failed}`);
    await load();
  };

  return (
    <section className="card">
      <p className="eyebrow">Automations</p>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ marginTop: 0 }}>Recurring schedules</h2>
        <button className="btn primary" onClick={() => void runScheduler()}>
          Run scheduler now
        </button>
      </div>
      <p className="muted">{status || 'Schedules are generated from chat commands and executed via the scheduler.'}</p>
      <section className="kpi-grid" style={{ marginBottom: '0.8rem' }}>
        <article className="mini-card kpi-card">
          <span className="muted">Total schedules</span>
          <strong>{schedules.length}</strong>
        </article>
        <article className="mini-card kpi-card">
          <span className="muted">Active</span>
          <strong>{schedules.filter((item) => item.status === 'active').length}</strong>
        </article>
        <article className="mini-card kpi-card">
          <span className="muted">Next settlement</span>
          <strong>
            {schedules.length > 0
              ? new Date(Math.min(...schedules.map((item) => new Date(item.nextPaymentDate).getTime()))).toLocaleDateString()
              : 'N/A'}
          </strong>
        </article>
      </section>
      <div style={{ display: 'grid', gap: '0.6rem' }}>
        {loading ? <p className="muted">Loading schedules...</p> : null}
        {!loading && schedules.length === 0 ? <p className="muted">No schedules yet.</p> : null}
        {schedules.map((schedule) => (
          <div key={schedule.scheduleId} className="card recurring-item" style={{ padding: '0.8rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <strong>{schedule.amount} {schedule.token} → {schedule.recipient}</strong>
              <span className="status-tag">{schedule.status}</span>
            </div>
            <div className="muted">Frequency: {schedule.frequency}</div>
            <div className="muted">Next: {new Date(schedule.nextPaymentDate).toLocaleString()}</div>
            <div className="muted"><code>{schedule.scheduleId}</code></div>
          </div>
        ))}
      </div>
    </section>
  );
}
