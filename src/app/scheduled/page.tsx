'use client';

import { useState } from 'react';
import { ACTIVE_LOANS } from '@/lib/loanData';
import { Card, SectionHeader, Btn, useToast } from '@/components/primitives';

function fmt$(n: number) {
  if (n >= 1e6) return `$${(n / 1e6).toFixed(2)}M`;
  if (n >= 1e3) return `$${(n / 1e3).toFixed(1)}K`;
  return `$${n.toLocaleString()}`;
}

export default function ScheduledPage() {
  const { show: showToast, el: toastEl } = useToast();

  const upcoming = [...ACTIVE_LOANS]
    .sort((a, b) => new Date(a.nextPayment).getTime() - new Date(b.nextPayment).getTime());

  const totalDue = upcoming.reduce((s, l) => s + Math.round(l.outstanding * 0.025), 0);

  return (
    <div style={{ padding: '32px 40px 64px', maxWidth: 1280 }}>
      {toastEl}
      <div style={{ marginBottom: 28 }}>
        <div style={{ fontSize: 11.5, color: 'rgba(0,0,0,0.4)', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 6 }}>Protocol</div>
        <h1 style={{ margin: 0, fontSize: 34, fontWeight: 500, letterSpacing: '-1.2px', color: '#183758', lineHeight: 1 }}>Scheduled Payments</h1>
        <p style={{ margin: '8px 0 0', fontSize: 13.5, color: 'rgba(0,0,0,0.45)' }}>Upcoming loan repayments and scheduled protocol operations.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 24 }}>
        {[
          { label: 'Due This Week', value: fmt$(totalDue * 0.4), color: '#183758' },
          { label: 'Due This Month', value: fmt$(totalDue), color: '#3B83F6' },
          { label: 'Active Borrowers', value: String(ACTIVE_LOANS.length), color: '#00a443' },
        ].map(t => (
          <Card key={t.label} pad="18px 20px">
            <div style={{ fontSize: 12, color: 'rgba(0,0,0,0.45)', marginBottom: 8 }}>{t.label}</div>
            <div style={{ fontSize: 26, fontWeight: 500, letterSpacing: '-0.8px', color: t.color, fontVariantNumeric: 'tabular-nums' }}>{t.value}</div>
          </Card>
        ))}
      </div>

      <Card>
        <SectionHeader label="Upcoming Repayments" />
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              {['Loan', 'Operator', 'Next Payment', 'Est. Amount', 'Outstanding', 'Maturity'].map(h => (
                <th key={h} style={{ textAlign: 'left', padding: '8px 12px', fontSize: 11.5, color: 'rgba(0,0,0,0.4)', fontWeight: 500, borderBottom: '1px solid rgba(0,0,0,0.07)' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {upcoming.map((l, i) => {
              const estPayment = Math.round(l.outstanding * 0.025);
              return (
                <tr key={l.id} style={{ borderBottom: i < upcoming.length - 1 ? '1px solid rgba(0,0,0,0.05)' : 'none' }}>
                  <td style={{ padding: '12px' }}>
                    <div style={{ fontSize: 13, fontWeight: 500, color: '#183758' }}>{l.id}</div>
                    <div style={{ fontSize: 11.5, color: 'rgba(0,0,0,0.4)', marginTop: 1 }}>{l.name}</div>
                  </td>
                  <td style={{ padding: '12px', fontSize: 13, color: 'rgba(0,0,0,0.6)' }}>{l.operator}</td>
                  <td style={{ padding: '12px', fontSize: 13, fontVariantNumeric: 'tabular-nums', color: '#183758', fontWeight: 500 }}>{l.nextPayment}</td>
                  <td style={{ padding: '12px', fontSize: 13, fontVariantNumeric: 'tabular-nums', color: '#00a443', fontWeight: 500 }}>{fmt$(estPayment)}</td>
                  <td style={{ padding: '12px', fontSize: 13, fontVariantNumeric: 'tabular-nums' }}>{fmt$(l.outstanding)}</td>
                  <td style={{ padding: '12px', fontSize: 12.5, color: 'rgba(0,0,0,0.5)', fontVariantNumeric: 'tabular-nums' }}>{l.maturity}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
