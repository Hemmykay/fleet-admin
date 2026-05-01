'use client';

import { useState } from 'react';
import Link from 'next/link';
import { PipelineLoan } from '@/lib/types';
import { PIPELINE_STAGES } from '@/lib/constants';
import type { PipelineStage as StageKey } from '@/lib/types';
import { VehicleMark, SearchInput, Pill } from './primitives';
import { PipelineBar } from './PipelineProgress';

interface PipelineTableProps {
  loans: PipelineLoan[];
  onAdvance?: (loanId: string, nextStage: StageKey) => void;
}

export default function PipelineTable({ loans, onAdvance }: PipelineTableProps) {
  const [q, setQ] = useState('');
  const [advancing, setAdvancing] = useState<string | null>(null);

  const rows = loans.filter(l =>
    !q || l.name.toLowerCase().includes(q.toLowerCase()) ||
    l.operator.toLowerCase().includes(q.toLowerCase()) ||
    l.id.toLowerCase().includes(q.toLowerCase())
  );

  const cell: React.CSSProperties = { padding: '16px 16px', fontSize: 13.5, verticalAlign: 'middle', textAlign: 'left' };
  const head: React.CSSProperties = {
    ...cell, padding: '10px 16px', fontWeight: 500, color: 'rgba(0,0,0,0.5)',
    fontSize: 12.5, background: '#FCFDFE', borderBottom: '1px solid rgba(0,0,0,0.08)',
    borderTop: '1px solid rgba(0,0,0,0.08)',
  };

  async function handleAdvance(loan: PipelineLoan) {
    const idx = PIPELINE_STAGES.findIndex(s => s.key === loan.stage);
    const next = PIPELINE_STAGES[idx + 1];
    if (!next || !onAdvance) return;
    setAdvancing(loan.id);
    await new Promise(r => setTimeout(r, 1200)); // simulate tx confirmation
    onAdvance(loan.id, next.key);
    setAdvancing(null);
  }

  return (
    <section style={{ background: '#fff', border: '1px solid rgba(0,0,0,0.08)', borderRadius: 20, overflow: 'hidden' }}>
      <div style={{ padding: '20px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ fontSize: 20, letterSpacing: '-0.5px', fontWeight: 500 }}>Pipeline</div>
          <Pill label={`${loans.length} in progress`} variant="blue" />
        </div>
        <SearchInput value={q} onChange={setQ} placeholder="Search pipeline…" />
      </div>

      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <th style={{ ...head, paddingLeft: 24 }}>Contract</th>
            <th style={{ ...head, textAlign: 'right' }}>Principal</th>
            <th style={{ ...head }}>Term · APR</th>
            <th style={{ ...head, minWidth: 300 }}>Pipeline Stage</th>
            <th style={{ ...head, paddingRight: 24, textAlign: 'right' }}>Action</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((l, i) => {
            const stageObj = PIPELINE_STAGES.find(s => s.key === l.stage);
            const idx = PIPELINE_STAGES.findIndex(s => s.key === l.stage);
            const nextStage = PIPELINE_STAGES[idx + 1];
            const isLast = idx === PIPELINE_STAGES.length - 1;
            const isAdvancing = advancing === l.id;

            return (
              <tr key={l.id} style={{ borderBottom: i < rows.length - 1 ? '1px solid rgba(0,0,0,0.05)' : 'none' }}>
                <td style={{ ...cell, paddingLeft: 24 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <VehicleMark size={36} />
                    <div>
                      <div style={{ fontWeight: 500, fontSize: 13.5 }}>{l.name}</div>
                      <div style={{ fontSize: 12, color: 'rgba(0,0,0,0.5)', marginTop: 2 }}>
                        {l.operator} · ETA {l.eta} · <span style={{ fontVariantNumeric: 'tabular-nums' }}>{l.id}</span>
                      </div>
                    </div>
                  </div>
                </td>
                <td style={{ ...cell, textAlign: 'right', fontVariantNumeric: 'tabular-nums', fontWeight: 500 }}>
                  ${l.principal.toLocaleString('en-US')}
                </td>
                <td style={{ ...cell, color: 'rgba(0,0,0,0.7)' }}>
                  <div>{l.term}</div>
                  <div style={{ fontSize: 12, color: 'rgba(0,0,0,0.45)', marginTop: 2 }}>{l.apr} APR</div>
                </td>
                <td style={{ ...cell, minWidth: 300 }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 8 }}>
                      <span style={{ fontSize: 13, fontWeight: 500, color: 'rgba(0,0,0,0.85)' }}>{stageObj?.label}</span>
                      <span style={{ fontSize: 11.5, color: 'rgba(0,0,0,0.4)', fontVariantNumeric: 'tabular-nums' }}>
                        {idx + 1}/{PIPELINE_STAGES.length}
                      </span>
                    </div>
                    <PipelineBar stage={l.stage} width={260} />
                  </div>
                </td>
                <td style={{ ...cell, paddingRight: 24, textAlign: 'right' }}>
                  {!isLast ? (
                    <button
                      onClick={() => handleAdvance(l)}
                      disabled={isAdvancing || !onAdvance}
                      style={{
                        background: isAdvancing ? 'rgba(24,55,88,0.3)' : '#183758',
                        color: '#fff', border: 0, borderRadius: 8,
                        padding: '7px 14px', fontSize: 12.5, fontWeight: 500,
                        cursor: isAdvancing ? 'not-allowed' : 'pointer',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {isAdvancing ? 'Advancing…' : `→ ${nextStage?.short}`}
                    </button>
                  ) : (
                    <Link href={`/loans/${l.id}`}>
                      <button
                        style={{
                          background: '#00C951', color: '#fff', border: 0, borderRadius: 8,
                          padding: '7px 14px', fontSize: 12.5, fontWeight: 500, cursor: 'pointer',
                          whiteSpace: 'nowrap',
                        }}
                        onMouseOver={e => (e.currentTarget as HTMLButtonElement).style.background = '#00a843'}
                        onMouseOut={e => (e.currentTarget as HTMLButtonElement).style.background = '#00C951'}
                      >
                        Fund Loan →
                      </button>
                    </Link>
                  )}
                </td>
              </tr>
            );
          })}
          {rows.length === 0 && (
            <tr>
              <td colSpan={5} style={{ padding: 40, textAlign: 'center', color: 'rgba(0,0,0,0.4)', fontSize: 13.5 }}>
                No pipeline loans match your search.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </section>
  );
}
