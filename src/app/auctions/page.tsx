'use client';

import { useState } from 'react';
import { AUCTION_LOANS } from '@/lib/loanData';
import { Card, SectionHeader, Btn, useToast } from '@/components/primitives';

function fmt$(n: number) {
  if (n >= 1e6) return `$${(n / 1e6).toFixed(2)}M`;
  if (n >= 1e3) return `$${(n / 1e3).toFixed(1)}K`;
  return `$${n.toLocaleString()}`;
}

export default function AuctionsPage() {
  const [auctions, setAuctions] = useState(AUCTION_LOANS);
  const { show: showToast, el: toastEl } = useToast();

  return (
    <div style={{ padding: '32px 40px 64px', maxWidth: 1280 }}>
      {toastEl}
      <div style={{ marginBottom: 28 }}>
        <div style={{ fontSize: 11.5, color: 'rgba(0,0,0,0.4)', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 6 }}>Risk Management</div>
        <h1 style={{ margin: 0, fontSize: 34, fontWeight: 500, letterSpacing: '-1.2px', color: '#183758', lineHeight: 1 }}>Defaults & Auctions</h1>
        <p style={{ margin: '8px 0 0', fontSize: 13.5, color: 'rgba(0,0,0,0.45)' }}>Manage defaulted loans, auction vehicles, and recover principal.</p>
      </div>

      {/* Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 24 }}>
        {[
          { label: 'Open Auctions', value: String(auctions.filter(a => a.status === 'open').length), color: '#EF4444' },
          { label: 'Total Outstanding', value: fmt$(auctions.reduce((s, a) => s + a.outstanding, 0)), color: '#183758' },
          { label: 'Total Reserve', value: fmt$(auctions.reduce((s, a) => s + a.reserve, 0)), color: '#00a443' },
        ].map(t => (
          <Card key={t.label} pad="18px 20px">
            <div style={{ fontSize: 12, color: 'rgba(0,0,0,0.45)', marginBottom: 8 }}>{t.label}</div>
            <div style={{ fontSize: 26, fontWeight: 500, letterSpacing: '-0.8px', color: t.color, fontVariantNumeric: 'tabular-nums' }}>{t.value}</div>
          </Card>
        ))}
      </div>

      <Card>
        <SectionHeader label="Active Auctions" />
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              {['Loan ID', 'Vehicle', 'Operator', 'Outstanding', 'Reserve', 'Status', 'Closes', 'Actions'].map(h => (
                <th key={h} style={{ textAlign: 'left', padding: '8px 12px', fontSize: 11.5, color: 'rgba(0,0,0,0.4)', fontWeight: 500, borderBottom: '1px solid rgba(0,0,0,0.07)' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {auctions.map((a, i) => (
              <tr key={a.id} style={{ borderBottom: i < auctions.length - 1 ? '1px solid rgba(0,0,0,0.05)' : 'none' }}>
                <td style={{ padding: '12px 12px', fontSize: 12.5, fontFamily: 'var(--font-mono)', color: '#183758' }}>{a.id}</td>
                <td style={{ padding: '12px 12px', fontSize: 13 }}>{a.name}</td>
                <td style={{ padding: '12px 12px', fontSize: 13, color: 'rgba(0,0,0,0.6)' }}>{a.operator}</td>
                <td style={{ padding: '12px 12px', fontSize: 13, fontVariantNumeric: 'tabular-nums', fontWeight: 500, color: '#EF4444' }}>{fmt$(a.outstanding)}</td>
                <td style={{ padding: '12px 12px', fontSize: 13, fontVariantNumeric: 'tabular-nums', fontWeight: 500, color: '#00a443' }}>{fmt$(a.reserve)}</td>
                <td style={{ padding: '12px 12px' }}>
                  <span style={{
                    fontSize: 11.5, fontWeight: 500, padding: '3px 8px', borderRadius: 20,
                    background: a.status === 'open' ? 'rgba(239,68,68,0.1)' : 'rgba(245,158,11,0.1)',
                    color: a.status === 'open' ? '#EF4444' : '#D97706',
                  }}>{a.status === 'open' ? 'Open' : 'Pending'}</span>
                </td>
                <td style={{ padding: '12px 12px', fontSize: 12.5, color: 'rgba(0,0,0,0.5)', fontVariantNumeric: 'tabular-nums' }}>{a.closes}</td>
                <td style={{ padding: '12px 12px' }}>
                  <Btn variant="outline" onClick={() => showToast(`Auction ${a.id} action triggered`, 'success')}>
                    View Bids
                  </Btn>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
