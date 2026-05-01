'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ACTIVE_LOANS, PIPELINE_LOANS, PROTOCOL_STATS } from '@/lib/loanData';
import type { PipelineStage as StageKey } from '@/lib/types';
import { Card, StatTile, Btn, useToast } from '@/components/primitives';
import LoanTable from '@/components/LoanTable';
import PipelineTable from '@/components/PipelineTable';
import StatusPanel from '@/components/StatusPanel';

export default function LoansPage() {
  const [pipeline, setPipeline] = useState(PIPELINE_LOANS);
  const [lastTx, setLastTx] = useState<{ sig: string; type: string; amount: number; ts: Date } | null>(null);
  const { show: showToast, el: toastEl } = useToast();

  const totalOutstanding = ACTIVE_LOANS.reduce((s, l) => s + l.outstanding, 0);
  const totalPipeline = pipeline.reduce((s, l) => s + l.principal, 0);

  function handleAdvance(loanId: string, next: StageKey) {
    setPipeline(prev => prev.map(l => l.id === loanId ? { ...l, stage: next } : l));
    const loan = pipeline.find(l => l.id === loanId);
    if (loan) {
      const fakeSig = `${Math.random().toString(36).slice(2, 8)}…${Math.random().toString(36).slice(2, 6)}`;
      setLastTx({ sig: fakeSig, type: `Stage Advanced — ${loanId}`, amount: loan.principal, ts: new Date() });
      showToast(`${loanId} advanced in pipeline`, 'success');
    }
  }

  return (
    <div style={{ padding: '32px 40px 64px', maxWidth: 1280 }}>
      {toastEl}

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 32, flexWrap: 'wrap', gap: 16 }}>
        <div>
          <div style={{ fontSize: 11.5, color: 'rgba(0,0,0,0.4)', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 6 }}>
            Loan Management
          </div>
          <h1 style={{ margin: 0, fontSize: 34, fontWeight: 500, letterSpacing: '-1.2px', color: '#183758', lineHeight: 1 }}>
            Loans
          </h1>
          <div style={{ fontSize: 13.5, color: 'rgba(0,0,0,0.45)', marginTop: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
            Active loan book and origination pipeline
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 12, color: '#00a443' }}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#00BC1E' }}/>
              Synced · Mainnet
            </span>
          </div>
        </div>
        <Link href="/loans/new">
          <Btn>+ New Loan</Btn>
        </Link>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 24, alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {/* KPI strip */}
          <Card pad="0">
            <div style={{
              display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)',
              background: '#F0F0F0', borderRadius: 20,
            }}>
              <StatTile label="Active Loans" value={String(ACTIVE_LOANS.length)} sub={`${ACTIVE_LOANS.length} operators`} />
              <StatTile label="Outstanding Principal" value={`$${(totalOutstanding/1e6).toFixed(2)}M`} sub="Across active book" />
              <StatTile label="Pipeline Loans" value={String(pipeline.length)} sub={`$${(totalPipeline/1e6).toFixed(2)}M committed`} />
              <StatTile label="Weighted APR" value="13.9%" color="#00C951" sub="On active book" />
              <StatTile label="FiLo Coverage" value="20.4%" sub="Of outstanding principal" last />
            </div>
          </Card>

          {/* Active loans table */}
          <LoanTable loans={ACTIVE_LOANS} />

          {/* Pipeline table */}
          <PipelineTable loans={pipeline} onAdvance={handleAdvance} />
        </div>

        {/* Status panel */}
        <StatusPanel stats={PROTOCOL_STATS} lastTx={lastTx} />
      </div>
    </div>
  );
}
