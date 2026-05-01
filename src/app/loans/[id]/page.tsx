'use client';

import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useState } from 'react';
import { ACTIVE_LOANS, PIPELINE_LOANS, computeLoanFees, computeEquitySplit } from '@/lib/loanData';
import { PIPELINE_STAGES } from '@/lib/constants';
import type { PipelineStage as StageKey } from '@/lib/types';
import { Card, SectionHeader, Pill, Btn, FeeRow, useToast } from '@/components/primitives';
import { PipelineBar, PipelineVertical } from '@/components/PipelineProgress';
import StatusPanel from '@/components/StatusPanel';
import { PROTOCOL_STATS } from '@/lib/loanData';

function fmt$(n: number) {
  if (n >= 1e6) return `$${(n / 1e6).toFixed(2)}M`;
  return `$${n.toLocaleString('en-US')}`;
}

export default function LoanDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { show: showToast, el: toastEl } = useToast();

  const activeLoan = ACTIVE_LOANS.find(l => l.id === id);
  const pipeLoan   = PIPELINE_LOANS.find(l => l.id === id);
  const loan = activeLoan || pipeLoan;

  const [pipelineStage, setPipelineStage] = useState<StageKey>(
    pipeLoan ? pipeLoan.stage : 'execute'
  );
  const [advancing, setAdvancing] = useState(false);
  const [funded, setFunded] = useState(!!activeLoan);
  const [txSig, setTxSig] = useState(activeLoan?.txSig || '');

  if (!loan) {
    return (
      <div style={{ padding: '64px 40px', textAlign: 'center' }}>
        <div style={{ fontSize: 18, fontWeight: 500, color: '#183758', marginBottom: 12 }}>Loan not found</div>
        <Link href="/loans"><Btn variant="secondary">← Back to Loans</Btn></Link>
      </div>
    );
  }

  const principal = activeLoan ? activeLoan.principal : pipeLoan ? pipeLoan.principal : 0;
  const equity    = loan.equity;
  const fees = computeLoanFees(principal);
  const split = computeEquitySplit(principal, equity);

  async function handleAdvanceStage(next: StageKey) {
    setAdvancing(true);
    await new Promise(r => setTimeout(r, 1400));
    setPipelineStage(next);
    setAdvancing(false);
    const stage = PIPELINE_STAGES.find(s => s.key === next);
    showToast(`Loan advanced to ${stage?.label}`, 'success');
  }

  async function handleFundingTx() {
    setAdvancing(true);
    await new Promise(r => setTimeout(r, 2000));
    const sig = `${Math.random().toString(36).slice(2, 8)}…${Math.random().toString(36).slice(2, 6)}`;
    setTxSig(sig);
    setFunded(true);
    setAdvancing(false);
    showToast('Funding transaction confirmed on-chain!', 'success');
  }

  const stageIdx = PIPELINE_STAGES.findIndex(s => s.key === pipelineStage);

  return (
    <div style={{ padding: '32px 40px 64px', maxWidth: 1280 }}>
      {toastEl}

      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <button
          onClick={() => router.push('/loans')}
          style={{ background: 'none', border: 0, color: 'rgba(0,0,0,0.4)', fontSize: 13, cursor: 'pointer', padding: 0, marginBottom: 14 }}
        >
          ← Back to Loans
        </button>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
          <div>
            <h1 style={{ margin: '0 0 6px', fontSize: 30, fontWeight: 500, letterSpacing: '-1px', color: '#183758', lineHeight: 1 }}>
              {loan.name}
            </h1>
            <div style={{ fontSize: 13.5, color: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <span>{loan.operator}</span>
              <span style={{ color: 'rgba(0,0,0,0.2)' }}>·</span>
              <span style={{ fontVariantNumeric: 'tabular-nums' }}>{loan.id}</span>
              <span style={{ color: 'rgba(0,0,0,0.2)' }}>·</span>
              <span>{loan.term}</span>
              <span style={{ color: 'rgba(0,0,0,0.2)' }}>·</span>
              <span style={{ color: '#00a443', fontWeight: 500 }}>{loan.apr} APR</span>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', flexWrap: 'wrap' }}>
            {funded ? (
              <Pill label="Active · Funded" variant="success" />
            ) : (
              <Pill label={`Pipeline · ${PIPELINE_STAGES.find(s => s.key === pipelineStage)?.short}`} variant="blue" />
            )}
            {txSig && (
              <a
                href={`https://solscan.io/tx/${txSig}`}
                target="_blank" rel="noopener noreferrer"
                style={{
                  fontSize: 12, color: '#3B82F6', textDecoration: 'none',
                  padding: '4px 10px', borderRadius: 8, background: 'rgba(59,131,246,0.08)',
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                Tx: {txSig} ↗
              </a>
            )}
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 24, alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>

          {/* Loan financials */}
          <Card>
            <SectionHeader label="Loan Financials" />
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20, marginBottom: 24 }}>
              <FinancialTile label="Principal" value={fmt$(principal)} />
              <FinancialTile label="FFLP Deployment" value={fmt$(split.fflpDeployment)} sub={`${100 - equity}%`} />
              <FinancialTile label="Borrower Equity" value={fmt$(split.equityAmount)} sub={`${equity}%`} />
              <FinancialTile
                label={funded ? "Outstanding" : "Projected Outstanding"}
                value={fmt$('outstanding' in loan ? loan.outstanding : principal)}
                color={funded ? '#183758' : 'rgba(0,0,0,0.6)'}
              />
            </div>

            <SectionHeader label="Loan Economics" />
            <div style={{ background: '#FAFAFA', borderRadius: 12, padding: '6px 0' }}>
              <FeeRow label="Principal Amount" pct={0} amount={principal} />
              <FeeRow label="Origination Fee" pct={0.3} amount={fees.originationFee} />
              <div style={{ height: 1, background: 'rgba(0,0,0,0.07)', margin: '6px 16px' }}/>
              <FeeRow label="Total to Borrower" pct={0} amount={fees.totalCost} highlight />
            </div>
            <div style={{
              marginTop: 12, padding: '12px 14px',
              background: 'rgba(59,131,246,0.05)', border: '1px solid rgba(59,131,246,0.14)',
              borderRadius: 10,
            }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: '#183758', marginBottom: 8 }}>
                Protocol Yield Fees — 15% of all yield
              </div>
              <div style={{ display: 'flex', gap: 12 }}>
                {[
                  { label: 'Protocol Fee', pct: 10, sub: 'From all yield' },
                  { label: 'Insurance Fee', pct: 5, sub: 'From all yield' },
                  { label: 'Total', pct: 15, sub: 'On-chain + loan' },
                ].map(f => (
                  <div key={f.label} style={{ flex: 1, padding: '8px 10px', background: '#fff', borderRadius: 8, border: '1px solid rgba(0,0,0,0.07)' }}>
                    <div style={{ fontSize: 10, color: 'rgba(0,0,0,0.4)', marginBottom: 2 }}>{f.label}</div>
                    <div style={{ fontSize: 16, fontWeight: 600, color: '#183758' }}>{f.pct}%</div>
                    <div style={{ fontSize: 10, color: 'rgba(0,0,0,0.35)', marginTop: 1 }}>{f.sub}</div>
                  </div>
                ))}
              </div>
              <div style={{ fontSize: 11.5, color: 'rgba(0,0,0,0.45)', marginTop: 8, lineHeight: 1.55 }}>
                Protocol (10%) and insurance (5%) fees are taken from <strong>all yield</strong> generated — both on-chain USYC appreciation and loan interest repayments. The insurance fund covers losses from defaults beyond what FFC tranche holders can absorb.
              </div>
            </div>
          </Card>

          {/* Active loan repayment schedule */}
          {funded && 'nextPayment' in loan && (
            <Card>
              <SectionHeader label="Repayment Schedule" />
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
                <FinancialTile label="Next Payment" value={loan.nextPayment} />
                <FinancialTile label="Maturity Date" value={loan.maturity} />
                <FinancialTile label="Collateral (100%)" value={fmt$(principal)} sub="Full vehicle value" />
              </div>
              <div style={{ marginTop: 20 }}>
                <div style={{ fontSize: 12.5, color: 'rgba(0,0,0,0.4)', marginBottom: 10 }}>Collateral Coverage Split</div>
                <div style={{ height: 10, background: '#F0F0F0', borderRadius: 99, overflow: 'hidden' }}>
                  <div style={{ display: 'flex', height: '100%' }}>
                    <div style={{ width: `${100 - equity}%`, background: '#183758', borderRadius: '99px 0 0 99px' }}/>
                    <div style={{ width: `${equity}%`, background: 'rgba(59,131,246,0.4)', borderRadius: '0 99px 99px 0' }}/>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 16, marginTop: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12 }}>
                    <span style={{ width: 8, height: 8, borderRadius: 2, background: '#183758' }}/>
                    FFLP ({100 - equity}%)
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12 }}>
                    <span style={{ width: 8, height: 8, borderRadius: 2, background: 'rgba(59,131,246,0.4)' }}/>
                    Equity ({equity}%)
                  </div>
                </div>
              </div>
            </Card>
          )}

          {/* Pipeline progress */}
          {!funded && (
            <Card>
              <SectionHeader label="Origination Pipeline" />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {/* Progress bar */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <div style={{ fontSize: 13, fontWeight: 500 }}>
                      {PIPELINE_STAGES.find(s => s.key === pipelineStage)?.label}
                    </div>
                    <div style={{ fontSize: 12.5, color: 'rgba(0,0,0,0.4)', fontVariantNumeric: 'tabular-nums' }}>
                      Step {stageIdx + 1}/{PIPELINE_STAGES.length}
                    </div>
                  </div>
                  <div style={{ height: 8, background: '#E5E5E5', borderRadius: 99, overflow: 'hidden' }}>
                    <div style={{
                      height: '100%',
                      width: `${((stageIdx + 1) / PIPELINE_STAGES.length) * 100}%`,
                      background: '#00C951', borderRadius: 99, transition: 'width 0.4s ease',
                    }}/>
                  </div>
                </div>
                <PipelineVertical
                  stage={pipelineStage}
                  onAdvance={pipelineStage !== 'execute' ? handleAdvanceStage : undefined}
                  loading={advancing}
                  isAdmin
                />
                {pipelineStage === 'execute' && !funded && (
                  <div style={{
                    padding: '16px 20px', background: '#F0FFF5',
                    border: '1px solid rgba(0,201,81,0.2)', borderRadius: 14,
                  }}>
                    <div style={{ fontSize: 13.5, fontWeight: 600, color: '#00a443', marginBottom: 8 }}>
                      Ready for Funding Transaction
                    </div>
                    <p style={{ fontSize: 13, color: 'rgba(0,0,0,0.6)', margin: '0 0 14px', lineHeight: 1.5 }}>
                      All pre-funding steps are complete. Disburse{' '}
                      <strong>${Math.round(split.fflpDeployment).toLocaleString('en-US')} USDC</strong>
                      {' '}from the FFLP vault to the SPV borrower account.
                    </p>
                    <Btn variant="success" onClick={handleFundingTx} loading={advancing}>
                      Trigger Funding Transaction
                    </Btn>
                  </div>
                )}
              </div>
            </Card>
          )}

          {/* Funding confirmed banner */}
          {funded && txSig && (
            <Card pad="16px 20px" style={{ borderColor: 'rgba(0,201,81,0.25)', background: '#F0FFF5' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{
                  width: 36, height: 36, borderRadius: '50%', background: 'rgba(0,201,81,0.15)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                }}>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path d="M3 8.5l3.5 3.5L13 4" stroke="#00C951" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
                <div>
                  <div style={{ fontSize: 13.5, fontWeight: 600, color: '#00a443' }}>Funding Transaction Confirmed</div>
                  <div style={{ fontSize: 12.5, color: 'rgba(0,0,0,0.5)', marginTop: 2 }}>
                    {fmt$(split.fflpDeployment)} deployed from FFLP to SPV ·{' '}
                    <a href={`https://solscan.io/tx/${txSig}`} target="_blank" rel="noopener noreferrer"
                      style={{ color: '#3B82F6', textDecoration: 'none' }}>
                      {txSig} ↗
                    </a>
                  </div>
                </div>
              </div>
            </Card>
          )}
        </div>

        {/* Right panel */}
        <StatusPanel stats={PROTOCOL_STATS} lastTx={txSig ? { sig: txSig, type: 'Loan Funding', amount: split.fflpDeployment, ts: new Date() } : null} />
      </div>
    </div>
  );
}

function FinancialTile({ label, value, sub, color }: { label: string; value: string; sub?: string; color?: string }) {
  return (
    <div>
      <div style={{ fontSize: 12, color: 'rgba(0,0,0,0.45)', marginBottom: 6 }}>{label}</div>
      <div style={{ fontSize: 20, fontWeight: 500, letterSpacing: '-0.5px', color: color || '#000', fontVariantNumeric: 'tabular-nums' }}>
        {value}
      </div>
      {sub && <div style={{ fontSize: 11.5, color: 'rgba(0,0,0,0.4)', marginTop: 3 }}>{sub}</div>}
    </div>
  );
}
