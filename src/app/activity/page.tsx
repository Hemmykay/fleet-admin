'use client';

import { ACTIVITY } from '@/lib/loanData';
import { Card, SectionHeader } from '@/components/primitives';

const TYPE_COLORS: Record<string, { bg: string; dot: string; label: string }> = {
  loan:    { bg: 'rgba(59,131,246,0.12)',  dot: '#3B83F6',  label: 'Loan' },
  payment: { bg: 'rgba(0,201,81,0.12)',    dot: '#00C951',  label: 'Payment' },
  stage:   { bg: 'rgba(24,55,88,0.1)',     dot: '#183758',  label: 'Stage' },
  tx:      { bg: 'rgba(245,158,11,0.12)', dot: '#F59E0B',  label: 'Transaction' },
  admin:   { bg: 'rgba(139,92,246,0.12)', dot: '#8B5CF6',  label: 'Admin' },
  auction: { bg: 'rgba(239,68,68,0.12)',  dot: '#EF4444',  label: 'Auction' },
};

export default function ActivityPage() {
  return (
    <div style={{ padding: '32px 40px 64px', maxWidth: 1280 }}>
      <div style={{ marginBottom: 28 }}>
        <div style={{ fontSize: 11.5, color: 'rgba(0,0,0,0.4)', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 6 }}>Admin</div>
        <h1 style={{ margin: 0, fontSize: 34, fontWeight: 500, letterSpacing: '-1.2px', color: '#183758', lineHeight: 1 }}>Activity Log</h1>
        <p style={{ margin: '8px 0 0', fontSize: 13.5, color: 'rgba(0,0,0,0.45)' }}>Protocol events, loan actions, admin changes, and on-chain transactions.</p>
      </div>

      {/* Filter chips */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
        {['All', ...Object.values(TYPE_COLORS).map(v => v.label)].map(label => (
          <button key={label} style={{
            padding: '5px 12px', borderRadius: 99, border: '1px solid rgba(0,0,0,0.1)',
            background: label === 'All' ? '#183758' : '#fff',
            color: label === 'All' ? '#fff' : 'rgba(0,0,0,0.55)',
            fontSize: 12.5, fontWeight: 500, cursor: 'pointer',
          }}>
            {label}
          </button>
        ))}
      </div>

      <Card>
        <SectionHeader label="Recent Activity" />
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {ACTIVITY.map((item, i) => {
            const tc = TYPE_COLORS[item.type] || TYPE_COLORS.tx;
            return (
              <div key={item.id} style={{
                display: 'flex', gap: 14, alignItems: 'flex-start',
                padding: '14px 0',
                borderBottom: i < ACTIVITY.length - 1 ? '1px solid rgba(0,0,0,0.06)' : 'none',
              }}>
                {/* Icon */}
                <div style={{
                  width: 34, height: 34, borderRadius: 10, flexShrink: 0, marginTop: 1,
                  background: tc.bg,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <span style={{ width: 8, height: 8, borderRadius: '50%', background: tc.dot, display: 'block' }}/>
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                    <div>
                      <div style={{ fontSize: 13.5, fontWeight: 500, color: '#000', lineHeight: 1.3 }}>{item.label}</div>
                      <div style={{ fontSize: 12.5, color: 'rgba(0,0,0,0.45)', marginTop: 3 }}>{item.sub}</div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
                      {item.amount && (
                        <span style={{ fontSize: 13, fontWeight: 500, color: '#183758', fontVariantNumeric: 'tabular-nums' }}>
                          ${item.amount.toLocaleString()}
                        </span>
                      )}
                      <span style={{
                        fontSize: 10.5, fontWeight: 500, padding: '2px 7px', borderRadius: 99,
                        background: tc.bg, color: tc.dot,
                      }}>{tc.label}</span>
                      <span style={{ fontSize: 12, color: 'rgba(0,0,0,0.35)' }}>{item.ts}</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
