'use client';

import { useState } from 'react';
import { PIPELINE_LOANS, ADMIN_TEAM } from '@/lib/loanData';
import { PIPELINE_STAGES, MULTISIG_THRESHOLD } from '@/lib/constants';
import type { PipelineLoan } from '@/lib/types';
import { Card, Btn, useToast } from '@/components/primitives';

function fmt$(n: number) {
  if (n >= 1e6) return `$${(n / 1e6).toFixed(2)}M`;
  if (n >= 1e3) return `$${(n / 1e3).toFixed(1)}K`;
  return `$${n.toLocaleString()}`;
}

type StageKey = typeof PIPELINE_STAGES[number]['key'];

export default function PipelinePage() {
  const [loans, setLoans] = useState(PIPELINE_LOANS);
  const [modal, setModal] = useState<PipelineLoan | null>(null);
  const { show: showToast, el: toastEl } = useToast();

  function advanceStage(id: string, next: StageKey) {
    setLoans(prev => prev.map(l => l.id === id ? { ...l, stage: next } : l));
    const loan = loans.find(l => l.id === id);
    if (loan) showToast(`${id} advanced to ${next}`, 'success');
  }

  async function executeMultisig(loan: PipelineLoan) {
    setModal(null);
    await new Promise(r => setTimeout(r, 1200));
    setLoans(prev => prev.filter(l => l.id !== loan.id));
    showToast(`${loan.id} funded and moved to active loans`, 'success');
  }

  return (
    <div style={{ padding: '32px 40px 64px', maxWidth: 1440 }}>
      {toastEl}

      <div style={{ marginBottom: 28 }}>
        <div style={{ fontSize: 11.5, color: 'rgba(0,0,0,0.4)', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 6 }}>
          Origination
        </div>
        <h1 style={{ margin: 0, fontSize: 34, fontWeight: 500, letterSpacing: '-1.2px', color: '#183758', lineHeight: 1 }}>
          Pipeline
        </h1>
        <p style={{ margin: '8px 0 0', fontSize: 13.5, color: 'rgba(0,0,0,0.45)' }}>
          Kanban board — advance loans through origination stages to funding execution.
        </p>
      </div>

      {/* Kanban Board */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 16, overflowX: 'auto' }}>
        {PIPELINE_STAGES.map((stage, si) => {
          const stageLoans = loans.filter(l => l.stage === stage.key);
          const nextStage = PIPELINE_STAGES[si + 1];
          return (
            <div key={stage.key}>
              {/* Column header */}
              <div style={{
                padding: '10px 14px', marginBottom: 10,
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              }}>
                <div>
                  <div style={{ fontSize: 12.5, fontWeight: 600, color: '#183758', letterSpacing: '-0.2px' }}>{stage.label}</div>
                  <div style={{ fontSize: 11, color: 'rgba(0,0,0,0.35)', marginTop: 1 }}>
                    {stageLoans.length} loan{stageLoans.length !== 1 ? 's' : ''}
                  </div>
                </div>
                <div style={{
                  width: 22, height: 22, borderRadius: '50%',
                  background: 'rgba(0,0,0,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 11, fontWeight: 600, color: 'rgba(0,0,0,0.4)',
                }}>
                  {stageLoans.length}
                </div>
              </div>

              {/* Cards */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {stageLoans.map(loan => (
                  <KanbanCard
                    key={loan.id}
                    loan={loan}
                    nextStage={nextStage?.key as StageKey | undefined}
                    onAdvance={nextStage ? () => advanceStage(loan.id, nextStage.key as StageKey) : undefined}
                    onExecute={loan.stage === 'execute' ? () => setModal(loan) : undefined}
                  />
                ))}
                {stageLoans.length === 0 && (
                  <div style={{
                    padding: '20px 16px', borderRadius: 12,
                    border: '1.5px dashed rgba(0,0,0,0.1)', textAlign: 'center',
                    fontSize: 12, color: 'rgba(0,0,0,0.3)',
                  }}>
                    No loans
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Execute Modal */}
      {modal && (
        <ExecuteModal
          loan={modal}
          onClose={() => setModal(null)}
          onExecute={() => executeMultisig(modal)}
        />
      )}
    </div>
  );
}

function KanbanCard({ loan, nextStage, onAdvance, onExecute }: {
  loan: PipelineLoan;
  nextStage?: StageKey;
  onAdvance?: () => void;
  onExecute?: () => void;
}) {
  const isMultisig = loan.stage === 'multisig';
  const isExecute = loan.stage === 'execute';
  const sigCount = loan.signers?.length || 0;
  const canExecute = sigCount >= MULTISIG_THRESHOLD;

  return (
    <div style={{
      background: '#fff', borderRadius: 14,
      border: isExecute && canExecute ? '1.5px solid rgba(0,201,81,0.3)' : '1px solid rgba(0,0,0,0.08)',
      padding: '14px 16px',
      boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
    }}>
      <div style={{ fontSize: 11, fontWeight: 600, color: 'rgba(0,0,0,0.35)', letterSpacing: '0.3px', marginBottom: 6 }}>
        {loan.id}
      </div>
      <div style={{ fontSize: 13.5, fontWeight: 600, color: '#183758', letterSpacing: '-0.3px', marginBottom: 2 }}>
        {loan.name}
      </div>
      <div style={{ fontSize: 12, color: 'rgba(0,0,0,0.45)', marginBottom: 10 }}>{loan.operator}</div>

      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10, fontSize: 13 }}>
        <span style={{ fontVariantNumeric: 'tabular-nums', fontWeight: 600, color: '#000' }}>{fmt$(loan.principal)}</span>
        <span style={{ color: '#00a443', fontWeight: 500 }}>{loan.apr}</span>
      </div>

      <div style={{ display: 'flex', gap: 6, fontSize: 11.5, color: 'rgba(0,0,0,0.4)', marginBottom: 12 }}>
        <span>{loan.term}</span>
        <span>·</span>
        <span>{loan.eta}</span>
      </div>

      {/* Multisig signatures */}
      {isMultisig && (
        <div style={{ marginBottom: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, color: 'rgba(0,0,0,0.4)', marginBottom: 6 }}>
            <span>Signatures</span>
            <span style={{ color: sigCount >= MULTISIG_THRESHOLD ? '#00a443' : 'rgba(0,0,0,0.5)', fontWeight: 500 }}>
              {sigCount}/{ADMIN_TEAM.length}
            </span>
          </div>
          <div style={{ height: 4, background: '#F0F0F0', borderRadius: 99, overflow: 'hidden' }}>
            <div style={{
              height: '100%',
              width: `${(sigCount / ADMIN_TEAM.length) * 100}%`,
              background: sigCount >= MULTISIG_THRESHOLD ? '#00C951' : '#3B83F6',
              borderRadius: 99,
            }}/>
          </div>
        </div>
      )}

      {/* Execute banner */}
      {isExecute && canExecute && (
        <div style={{
          padding: '6px 10px', marginBottom: 10,
          background: 'rgba(0,201,81,0.08)', borderRadius: 8,
          fontSize: 11.5, color: '#00a443', fontWeight: 500,
        }}>
          ✓ {sigCount} signatures collected — ready to fund
        </div>
      )}

      {/* Action buttons */}
      {onAdvance && !isExecute && (
        <button
          onClick={onAdvance}
          style={{
            width: '100%', padding: '7px 12px', borderRadius: 8,
            border: '1px solid rgba(0,0,0,0.12)', background: '#fff',
            fontSize: 12, fontWeight: 500, color: '#183758', cursor: 'pointer',
          }}
        >
          Advance →
        </button>
      )}
      {onExecute && (
        <Btn variant={canExecute ? 'success' : 'secondary'} onClick={onExecute} style={{ width: '100%', fontSize: 12 }}>
          {canExecute ? 'Execute Funding' : `Need ${MULTISIG_THRESHOLD - sigCount} more sig${MULTISIG_THRESHOLD - sigCount !== 1 ? 's' : ''}`}
        </Btn>
      )}
    </div>
  );
}

function ExecuteModal({ loan, onClose, onExecute }: {
  loan: PipelineLoan;
  onClose: () => void;
  onExecute: () => void;
}) {
  const signers = loan.signers || [];
  const signedIds = ADMIN_TEAM.filter(m => signers.includes(m.name));
  const unsignedIds = ADMIN_TEAM.filter(m => !signers.includes(m.name));

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(2px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 24,
    }} onClick={onClose}>
      <div style={{
        background: '#fff', borderRadius: 24, padding: '32px', maxWidth: 480, width: '100%',
        boxShadow: '0 24px 64px rgba(0,0,0,0.18)',
      }} onClick={e => e.stopPropagation()}>
        <div style={{ fontSize: 18, fontWeight: 600, color: '#183758', letterSpacing: '-0.4px', marginBottom: 6 }}>
          Execute Funding — {loan.id}
        </div>
        <div style={{ fontSize: 13, color: 'rgba(0,0,0,0.5)', marginBottom: 24 }}>
          {loan.name} · {loan.operator}
        </div>

        <div style={{ padding: '14px 16px', background: '#F8F8F8', borderRadius: 12, marginBottom: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 8 }}>
            <span style={{ color: 'rgba(0,0,0,0.5)' }}>Principal</span>
            <span style={{ fontWeight: 600, color: '#183758', fontVariantNumeric: 'tabular-nums' }}>{fmt$(loan.principal)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 8 }}>
            <span style={{ color: 'rgba(0,0,0,0.5)' }}>FFLP Deployment</span>
            <span style={{ fontWeight: 600, color: '#183758', fontVariantNumeric: 'tabular-nums' }}>{fmt$(loan.principal * (1 - loan.equity / 100))}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
            <span style={{ color: 'rgba(0,0,0,0.5)' }}>Borrower Equity ({loan.equity}%)</span>
            <span style={{ fontWeight: 600, color: '#183758', fontVariantNumeric: 'tabular-nums' }}>{fmt$(loan.principal * loan.equity / 100)}</span>
          </div>
        </div>

        {/* Signers */}
        <div style={{ marginBottom: 24 }}>
          <div style={{ fontSize: 12.5, fontWeight: 500, color: 'rgba(0,0,0,0.5)', marginBottom: 10 }}>
            Multisig Approvals ({signers.length}/{ADMIN_TEAM.length} · {MULTISIG_THRESHOLD} required)
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {ADMIN_TEAM.map(member => {
              const signed = signers.includes(member.name);
              return (
                <div key={member.id} style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  padding: '9px 12px', borderRadius: 10,
                  background: signed ? 'rgba(0,201,81,0.06)' : '#F8F8F8',
                  border: signed ? '1px solid rgba(0,201,81,0.2)' : '1px solid transparent',
                }}>
                  <div style={{
                    width: 28, height: 28, borderRadius: '50%', flexShrink: 0,
                    background: signed ? '#183758' : '#E5E7EB',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <span style={{ fontSize: 10, fontWeight: 700, color: signed ? '#fff' : '#9CA3AF' }}>
                      {member.avatar}
                    </span>
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 500, color: signed ? '#183758' : 'rgba(0,0,0,0.5)' }}>{member.name}</div>
                    <div style={{ fontSize: 11, color: 'rgba(0,0,0,0.35)' }}>{member.role}</div>
                  </div>
                  {signed ? (
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <circle cx="8" cy="8" r="7" fill="rgba(0,201,81,0.15)"/>
                      <path d="M4.5 8l2.5 2.5L11.5 6" stroke="#00C951" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  ) : (
                    <div style={{ width: 16, height: 16, borderRadius: '50%', border: '1.5px solid rgba(0,0,0,0.15)' }}/>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={onClose} style={{
            flex: 1, padding: '12px', borderRadius: 10,
            border: '1px solid rgba(0,0,0,0.12)', background: '#fff',
            fontSize: 13.5, fontWeight: 500, color: 'rgba(0,0,0,0.6)', cursor: 'pointer',
          }}>Cancel</button>
          <button onClick={onExecute} style={{
            flex: 2, padding: '12px', borderRadius: 10,
            border: 0, background: '#00C951',
            fontSize: 13.5, fontWeight: 600, color: '#fff', cursor: 'pointer',
          }}>
            Execute Funding Transaction
          </button>
        </div>
      </div>
    </div>
  );
}
