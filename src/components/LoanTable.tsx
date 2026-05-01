'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { ActiveLoan } from '@/lib/types';
import { computeEquitySplit } from '@/lib/loanData';
import { VehicleMark, SearchInput, Pill } from './primitives';

interface LoanTableProps {
  loans: ActiveLoan[];
  onSelect?: (loan: ActiveLoan) => void;
}

type SortKey = 'outstanding' | 'maturity' | 'apr' | 'nextPayment';

export default function LoanTable({ loans, onSelect }: LoanTableProps) {
  const [q, setQ] = useState('');
  const [sort, setSort] = useState<{ by: SortKey; dir: 'asc' | 'desc' }>({ by: 'maturity', dir: 'asc' });

  const rows = useMemo(() => {
    return loans.filter(l =>
      !q || l.name.toLowerCase().includes(q.toLowerCase()) ||
      l.operator.toLowerCase().includes(q.toLowerCase()) ||
      l.id.toLowerCase().includes(q.toLowerCase())
    );
  }, [loans, q]);

  const cell: React.CSSProperties = { padding: '16px 16px', fontSize: 13.5, verticalAlign: 'middle' };
  const head: React.CSSProperties = {
    ...cell, padding: '10px 16px', fontWeight: 500, color: 'rgba(0,0,0,0.5)',
    fontSize: 12.5, background: '#FCFDFE', borderBottom: '1px solid rgba(0,0,0,0.08)',
    borderTop: '1px solid rgba(0,0,0,0.08)', textAlign: 'left',
  };

  return (
    <section style={{ background: '#fff', border: '1px solid rgba(0,0,0,0.08)', borderRadius: 20, overflow: 'hidden' }}>
      <div style={{ padding: '20px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ fontSize: 20, letterSpacing: '-0.5px', fontWeight: 500 }}>Active Loans</div>
          <Pill label={`${loans.length} live`} variant="success" />
        </div>
        <SearchInput value={q} onChange={setQ} placeholder="Search name, operator, ID…" />
      </div>

      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <th style={{ ...head, paddingLeft: 24 }}>Contract</th>
            <th style={{ ...head, textAlign: 'right' }}>Outstanding</th>
            <th style={{ ...head }}>FFLP Split</th>
            <th style={{ ...head }}>Maturity</th>
            <th style={{ ...head, textAlign: 'right' }}>APR</th>
            <th style={{ ...head }}>Next Payment</th>
            <th style={{ ...head, paddingRight: 24 }}></th>
          </tr>
        </thead>
        <tbody>
          {rows.map((l, i) => {
            const { fflpDeployment, equityAmount } = computeEquitySplit(l.outstanding, l.equity);
            return (
              <tr
                key={l.id}
                style={{ borderBottom: i < rows.length - 1 ? '1px solid rgba(0,0,0,0.05)' : 'none' }}
              >
                <td style={{ ...cell, paddingLeft: 24 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <VehicleMark size={36} />
                    <div>
                      <div style={{ fontWeight: 500, fontSize: 13.5 }}>{l.name}</div>
                      <div style={{ fontSize: 12, color: 'rgba(0,0,0,0.5)', marginTop: 2 }}>
                        {l.operator} · <span style={{ fontVariantNumeric: 'tabular-nums' }}>{l.id}</span>
                      </div>
                    </div>
                  </div>
                </td>
                <td style={{ ...cell, textAlign: 'right', fontVariantNumeric: 'tabular-nums', fontWeight: 500 }}>
                  ${l.outstanding.toLocaleString('en-US')}
                </td>
                <td style={{ ...cell }}>
                  <div style={{ fontSize: 12, color: 'rgba(0,0,0,0.5)', lineHeight: 1.6 }}>
                    <div>FFLP: ${Math.round(fflpDeployment).toLocaleString('en-US')} ({100 - l.equity}%)</div>
                    <div>Equity: ${Math.round(equityAmount).toLocaleString('en-US')} ({l.equity}%)</div>
                  </div>
                </td>
                <td style={{ ...cell, color: 'rgba(0,0,0,0.7)', fontVariantNumeric: 'tabular-nums' }}>{l.maturity}</td>
                <td style={{ ...cell, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{l.apr}</td>
                <td style={{ ...cell, color: 'rgba(0,0,0,0.7)', fontVariantNumeric: 'tabular-nums' }}>{l.nextPayment}</td>
                <td style={{ ...cell, paddingRight: 24, textAlign: 'right' }}>
                  <Link href={`/loans/${l.id}`}>
                    <button
                      style={{
                        background: '#183758', color: '#fff', border: 0, borderRadius: 8,
                        padding: '8px 16px', fontSize: 12.5, fontWeight: 500, cursor: 'pointer',
                      }}
                      onMouseOver={e => (e.currentTarget as HTMLButtonElement).style.background = '#1e4a74'}
                      onMouseOut={e => (e.currentTarget as HTMLButtonElement).style.background = '#183758'}
                    >
                      Manage
                    </button>
                  </Link>
                </td>
              </tr>
            );
          })}
          {rows.length === 0 && (
            <tr>
              <td colSpan={7} style={{ padding: 40, textAlign: 'center', color: 'rgba(0,0,0,0.4)', fontSize: 13.5 }}>
                No loans match your search.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </section>
  );
}
