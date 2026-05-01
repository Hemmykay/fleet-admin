'use client';

import { useState } from 'react';
import { Card, SectionHeader, Btn, useToast } from '@/components/primitives';

const QT_QUEUE = [
  { id: 'QT-001', wallet: 'NoOR…aLi2', token: 'FFC', amount: 50000, requestedAt: '1 May 2026', status: 'pending' },
  { id: 'QT-002', wallet: 'JrDn…cH3n', token: 'FYC', amount: 120000, requestedAt: '30 Apr 2026', status: 'pending' },
  { id: 'QT-003', wallet: '8xPq…mL4t', token: 'FFC', amount: 25000, requestedAt: '29 Apr 2026', status: 'approved' },
  { id: 'QT-004', wallet: 'Kw9v…nR2s', token: 'FYC', amount: 80000, requestedAt: '28 Apr 2026', status: 'processing' },
];

function fmt$(n: number) {
  if (n >= 1e6) return `$${(n / 1e6).toFixed(2)}M`;
  if (n >= 1e3) return `$${(n / 1e3).toFixed(1)}K`;
  return `$${n.toLocaleString()}`;
}

export default function RedemptionsPage() {
  const [queue, setQueue] = useState(QT_QUEUE);
  const { show: showToast, el: toastEl } = useToast();

  function approve(id: string) {
    setQueue(q => q.map(r => r.id === id ? { ...r, status: 'approved' } : r));
    showToast(`Redemption ${id} approved`, 'success');
  }

  const totalPending = queue.filter(r => r.status === 'pending').reduce((s, r) => s + r.amount, 0);

  return (
    <div style={{ padding: '32px 40px 64px', maxWidth: 1280 }}>
      {toastEl}
      <div style={{ marginBottom: 28 }}>
        <div style={{ fontSize: 11.5, color: 'rgba(0,0,0,0.4)', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 6 }}>Protocol</div>
        <h1 style={{ margin: 0, fontSize: 34, fontWeight: 500, letterSpacing: '-1.2px', color: '#183758', lineHeight: 1 }}>QT Redemptions</h1>
        <p style={{ margin: '8px 0 0', fontSize: 13.5, color: 'rgba(0,0,0,0.45)' }}>Qualified Trader redemption queue — approve and process exit requests.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 24 }}>
        {[
          { label: 'Pending Requests', value: String(queue.filter(r => r.status === 'pending').length), color: '#D97706' },
          { label: 'Pending Value', value: fmt$(totalPending), color: '#183758' },
          { label: 'Epoch Capacity', value: '$500K', color: '#3B83F6' },
        ].map(t => (
          <Card key={t.label} pad="18px 20px">
            <div style={{ fontSize: 12, color: 'rgba(0,0,0,0.45)', marginBottom: 8 }}>{t.label}</div>
            <div style={{ fontSize: 26, fontWeight: 500, letterSpacing: '-0.8px', color: t.color, fontVariantNumeric: 'tabular-nums' }}>{t.value}</div>
          </Card>
        ))}
      </div>

      <Card>
        <SectionHeader label="Redemption Queue" />
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              {['Request ID', 'Wallet', 'Token', 'Amount', 'Requested', 'Status', 'Action'].map(h => (
                <th key={h} style={{ textAlign: 'left', padding: '8px 12px', fontSize: 11.5, color: 'rgba(0,0,0,0.4)', fontWeight: 500, borderBottom: '1px solid rgba(0,0,0,0.07)' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {queue.map((r, i) => (
              <tr key={r.id} style={{ borderBottom: i < queue.length - 1 ? '1px solid rgba(0,0,0,0.05)' : 'none' }}>
                <td style={{ padding: '12px', fontSize: 12, fontFamily: 'var(--font-mono)', color: '#183758' }}>{r.id}</td>
                <td style={{ padding: '12px', fontSize: 12, fontFamily: 'var(--font-mono)', color: 'rgba(0,0,0,0.6)' }}>{r.wallet}</td>
                <td style={{ padding: '12px' }}>
                  <span style={{
                    fontSize: 12, fontWeight: 600, padding: '2px 8px', borderRadius: 6,
                    background: r.token === 'FYC' ? 'rgba(59,131,246,0.1)' : 'rgba(24,55,88,0.1)',
                    color: r.token === 'FYC' ? '#3B83F6' : '#183758',
                  }}>{r.token}</span>
                </td>
                <td style={{ padding: '12px', fontSize: 13, fontVariantNumeric: 'tabular-nums', fontWeight: 500 }}>{fmt$(r.amount)}</td>
                <td style={{ padding: '12px', fontSize: 12.5, color: 'rgba(0,0,0,0.5)', fontVariantNumeric: 'tabular-nums' }}>{r.requestedAt}</td>
                <td style={{ padding: '12px' }}>
                  <span style={{
                    fontSize: 11.5, fontWeight: 500, padding: '3px 8px', borderRadius: 20,
                    background: r.status === 'pending' ? 'rgba(245,158,11,0.1)' : r.status === 'approved' ? 'rgba(0,201,81,0.1)' : 'rgba(59,131,246,0.1)',
                    color: r.status === 'pending' ? '#D97706' : r.status === 'approved' ? '#00a443' : '#3B83F6',
                  }}>
                    {r.status.charAt(0).toUpperCase() + r.status.slice(1)}
                  </span>
                </td>
                <td style={{ padding: '12px' }}>
                  {r.status === 'pending' && (
                    <Btn variant="outline" onClick={() => approve(r.id)}>Approve</Btn>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
