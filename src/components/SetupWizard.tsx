'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { PIPELINE_STAGES, ORIGINATION_FEE_BPS } from '@/lib/constants';
import type { PipelineStage as StageKey } from '@/lib/types';
import { NewLoanForm } from '@/lib/types';
import { computeLoanFees, computeEquitySplit } from '@/lib/loanData';
import { Btn, Field, SelectField, Segmented, FeeRow, Card, SectionHeader, useToast } from './primitives';
import { PipelineVertical } from './PipelineProgress';

const EQUITY_OPTIONS = [
  { value: '20', label: '20% — Standard' },
  { value: '25', label: '25%' },
  { value: '30', label: '30%' },
  { value: '35', label: '35%' },
  { value: '40', label: '40% — Conservative' },
];

const TERM_OPTIONS = [
  { value: '2', label: '2 Years' },
  { value: '3', label: '3 Years' },
  { value: '4', label: '4 Years' },
  { value: '5', label: '5 Years' },
];

const BLANK_FORM: NewLoanForm = {
  vehicleName: '',
  vehicleType: 'Bus',
  year: '2024',
  country: 'Kenya',
  principal: '',
  equity: 20,
  term: '3',
  apr: '15',
  eta: 'Q3 2026',
};

type Step = 'form' | 'review' | StageKey | 'done';

function nextId() {
  return `L-${Math.floor(Math.random() * 9000 + 1000)}`;
}

export default function SetupWizard() {
  const router = useRouter();
  const [step, setStep] = useState<Step>('form');
  const [form, setForm] = useState<NewLoanForm>(BLANK_FORM);
  const [pipelineStage, setPipelineStage] = useState<StageKey>('listed');
  const [loanId] = useState(nextId);
  const [txSig, setTxSig] = useState('');
  const [advancingStage, setAdvancingStage] = useState(false);
  const { show: showToast, el: toastEl } = useToast();

  const [errors, setErrors] = useState<Partial<NewLoanForm>>({});

  const principal = parseFloat(form.principal.replace(/,/g, '')) || 0;
  const fees = computeLoanFees(principal);
  const split = computeEquitySplit(principal, form.equity);

  function validate() {
    const e: Partial<Record<keyof NewLoanForm, string>> = {};
    if (!form.vehicleName.trim()) e.vehicleName = 'Vehicle name is required';
    if (!principal || principal < 10_000) e.principal = 'Minimum principal is $10,000';
    if (principal > 5_000_000) e.principal = 'Maximum principal is $5,000,000';
    setErrors(e as Partial<NewLoanForm>);
    return Object.keys(e).length === 0;
  }

  function handleReview() {
    if (validate()) setStep('review');
  }

  function handleConfirmAndCreate() {
    setStep('listed');
    setPipelineStage('listed');
    showToast(`Loan ${loanId} created — Listed in pipeline`, 'success');
  }

  async function handleAdvanceStage(next: StageKey) {
    setAdvancingStage(true);
    await new Promise(r => setTimeout(r, 1400)); // simulate on-chain confirmation
    setPipelineStage(next);
    setAdvancingStage(false);
    const stage = PIPELINE_STAGES.find(s => s.key === next);
    showToast(`Loan advanced to ${stage?.label}`, 'success');

    if (next === 'execute') {
      // execute stage requires multisig + on-chain tx
    }
  }

  async function handleFundingTx() {
    setAdvancingStage(true);
    await new Promise(r => setTimeout(r, 2000)); // simulate on-chain tx
    const sig = `${Math.random().toString(36).slice(2, 8)}…${Math.random().toString(36).slice(2, 6)}`;
    setTxSig(sig);
    setAdvancingStage(false);
    setStep('done');
    showToast('Funding transaction confirmed on-chain!', 'success');
  }

  const stageIndex = PIPELINE_STAGES.findIndex(s => s.key === pipelineStage);

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 24, alignItems: 'start' }}>
      {toastEl}

      {/* Main content */}
      <div>
        {/* STEP: Form */}
        {step === 'form' && (
          <Card>
            <div style={{ marginBottom: 24 }}>
              <h2 style={{ margin: '0 0 6px', fontSize: 22, fontWeight: 500, letterSpacing: '-0.5px', color: '#183758' }}>
                New Loan Application
              </h2>
              <p style={{ margin: 0, fontSize: 13.5, color: 'rgba(0,0,0,0.5)' }}>
                Enter the vehicle and borrower details. Fees are fixed at 10% protocol + 5% insurance.
              </p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <SectionHeader label="Vehicle Details" />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <Field
                  label="Vehicle Name / Model"
                  placeholder="e.g. Toyota Coaster 2024"
                  value={form.vehicleName}
                  onChange={e => setForm(f => ({ ...f, vehicleName: e.target.value }))}
                  error={errors.vehicleName as string}
                />
                <Field
                  label="Year"
                  placeholder="2024"
                  value={form.year}
                  onChange={e => setForm(f => ({ ...f, year: e.target.value }))}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <Field
                  label="Vehicle Type"
                  placeholder="Bus / Minibus / Truck"
                  value={form.vehicleType}
                  onChange={e => setForm(f => ({ ...f, vehicleType: e.target.value }))}
                />
                <Field
                  label="Country of Operation"
                  placeholder="Kenya"
                  value={form.country}
                  onChange={e => setForm(f => ({ ...f, country: e.target.value }))}
                />
              </div>

              <SectionHeader label="Loan Terms" />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
                <Field
                  label="Principal Amount"
                  placeholder="800,000"
                  prefix="$"
                  value={form.principal}
                  onChange={e => setForm(f => ({ ...f, principal: e.target.value }))}
                  error={errors.principal as string}
                  hint="USDC"
                />
                <SelectField
                  label="Loan Term"
                  value={form.term}
                  onChange={v => setForm(f => ({ ...f, term: v }))}
                  options={TERM_OPTIONS}
                />
                <Field
                  label="Target APR"
                  placeholder="15"
                  suffix="%"
                  value={form.apr}
                  onChange={e => setForm(f => ({ ...f, apr: e.target.value }))}
                  hint="Annual percentage rate"
                />
              </div>

              <div>
                <div style={{ fontSize: 12.5, fontWeight: 500, color: 'rgba(0,0,0,0.55)', marginBottom: 10 }}>
                  Equity Contribution
                </div>
                <Segmented
                  options={[20, 25, 30, 35, 40] as const}
                  value={form.equity}
                  onChange={v => setForm(f => ({ ...f, equity: v }))}
                />
                <div style={{ fontSize: 11.5, color: 'rgba(0,0,0,0.4)', marginTop: 8 }}>
                  Borrower contributes {form.equity}% → FFLP deploys {100 - form.equity}%
                  {principal > 0 && ` ($${Math.round(split.fflpDeployment).toLocaleString('en-US')} USDC)`}
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <Field
                  label="Expected Close"
                  placeholder="Q3 2026"
                  value={form.eta}
                  onChange={e => setForm(f => ({ ...f, eta: e.target.value }))}
                />
              </div>

              {/* Fixed fee notice */}
              <div style={{
                background: '#EEF4FF', borderRadius: 12, padding: '12px 16px',
                display: 'flex', alignItems: 'flex-start', gap: 10,
              }}>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ marginTop: 1, flexShrink: 0 }}>
                  <circle cx="8" cy="8" r="7" stroke="#3B83F6" strokeWidth="1.4"/>
                  <path d="M8 7v4" stroke="#3B83F6" strokeWidth="1.5" strokeLinecap="round"/>
                  <circle cx="8" cy="5" r="0.8" fill="#3B83F6"/>
                </svg>
                <div style={{ fontSize: 12.5, color: '#1e4a74', lineHeight: 1.5 }}>
                  <strong>Origination Fee:</strong> A one-time {ORIGINATION_FEE_BPS / 100}% origination fee is charged to the borrower at funding. Protocol and insurance fees (10% + 5%) are taken from yield generated by the reserve — not from loan principal.
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, paddingTop: 8 }}>
                <Btn variant="secondary" onClick={() => router.push('/loans')}>Cancel</Btn>
                <Btn onClick={handleReview} disabled={!form.vehicleName || !form.principal}>
                  Review & Continue →
                </Btn>
              </div>
            </div>
          </Card>
        )}

        {/* STEP: Review */}
        {step === 'review' && (
          <Card>
            <div style={{ marginBottom: 24 }}>
              <button
                onClick={() => setStep('form')}
                style={{ background: 'none', border: 0, color: 'rgba(0,0,0,0.4)', fontSize: 13, cursor: 'pointer', padding: 0, marginBottom: 12 }}
              >
                ← Edit details
              </button>
              <h2 style={{ margin: '0 0 6px', fontSize: 22, fontWeight: 500, letterSpacing: '-0.5px', color: '#183758' }}>
                Review Loan Terms
              </h2>
              <p style={{ margin: 0, fontSize: 13.5, color: 'rgba(0,0,0,0.5)' }}>
                Confirm all parameters before submitting. Origination fee is {ORIGINATION_FEE_BPS / 100}%.
              </p>
            </div>

            {/* Summary */}
            <div style={{ background: '#F0F0F0', borderRadius: 16, padding: '16px 20px', marginBottom: 20 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <ReviewItem label="Vehicle" value={form.vehicleName} />
                <ReviewItem label="Country" value={form.country} />
                <ReviewItem label="Loan ID" value={loanId} />
                <ReviewItem label="Loan Term" value={`${form.term} years`} />
                <ReviewItem label="APR" value={`${form.apr}%`} />
                <ReviewItem label="Expected Close" value={form.eta} />
              </div>
            </div>

            {/* Fee breakdown */}
            <SectionHeader label="Loan Cost to Borrower" />
            <div style={{ background: '#FAFAFA', borderRadius: 12, padding: '6px 0', marginBottom: 20 }}>
              <FeeRow label="Principal Amount" pct={0} amount={principal} />
              <FeeRow label={`Origination Fee`} pct={ORIGINATION_FEE_BPS / 100} amount={fees.originationFee} />
              <div style={{ height: 1, background: 'rgba(0,0,0,0.07)', margin: '6px 16px' }}/>
              <FeeRow label="Total to Borrower" pct={0} amount={fees.totalCost} highlight />
            </div>

            {/* Equity split */}
            <SectionHeader label="Financing Split" />
            <div style={{ background: '#FAFAFA', borderRadius: 12, padding: '6px 0', marginBottom: 24 }}>
              <FeeRow label={`Borrower Equity (${form.equity}%)`} pct={0} amount={Math.round(split.equityAmount)} />
              <FeeRow label={`FFLP Deployment (${100 - form.equity}%)`} pct={0} amount={Math.round(split.fflpDeployment)} highlight />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
              <Btn variant="secondary" onClick={() => setStep('form')}>Back</Btn>
              <Btn variant="success" onClick={handleConfirmAndCreate}>
                ✓ Create Loan & Start Pipeline
              </Btn>
            </div>
          </Card>
        )}

        {/* STEP: Pipeline stages */}
        {step !== 'form' && step !== 'review' && step !== 'done' && (
          <Card>
            <div style={{ marginBottom: 24 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                <h2 style={{ margin: 0, fontSize: 22, fontWeight: 500, letterSpacing: '-0.5px', color: '#183758' }}>
                  {form.vehicleName}
                </h2>
                <span style={{
                  padding: '4px 10px', borderRadius: 999, fontSize: 12, fontWeight: 600,
                  background: 'rgba(59,131,246,0.12)', color: '#1e4a74',
                }}>{loanId}</span>
              </div>
              <p style={{ margin: 0, fontSize: 13.5, color: 'rgba(0,0,0,0.5)' }}>
                {form.country} · ${principal.toLocaleString('en-US')} principal · {form.term}-year · {form.apr}% APR
              </p>
            </div>

            <PipelineVertical
              stage={pipelineStage}
              onAdvance={pipelineStage !== 'execute' ? handleAdvanceStage : undefined}
              loading={advancingStage}
              isAdmin
            />

            {pipelineStage === 'execute' && (
              <div style={{
                marginTop: 20, padding: '16px 20px', background: '#F0FFF5',
                border: '1px solid rgba(0,201,81,0.2)', borderRadius: 14,
              }}>
                <div style={{ fontSize: 13.5, fontWeight: 600, color: '#00a443', marginBottom: 8 }}>
                  Ready for Funding Transaction
                </div>
                <p style={{ fontSize: 13, color: 'rgba(0,0,0,0.6)', margin: '0 0 14px', lineHeight: 1.5 }}>
                  All pre-funding steps are complete. Trigger the on-chain transaction to
                  disburse ${Math.round(split.fflpDeployment).toLocaleString('en-US')} USDC
                  from the FFLP vault to the SPV borrower account.
                </p>
                <Btn variant="success" onClick={handleFundingTx} loading={advancingStage}>
                  Trigger Funding Transaction
                </Btn>
              </div>
            )}
          </Card>
        )}

        {/* STEP: Done */}
        {step === 'done' && (
          <Card>
            <div style={{ textAlign: 'center', padding: '32px 0' }}>
              <div style={{
                width: 56, height: 56, borderRadius: '50%', background: 'rgba(0,201,81,0.12)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px',
              }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <path d="M5 12.5l5 5L19 7" stroke="#00C951" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <h2 style={{ margin: '0 0 8px', fontSize: 24, fontWeight: 500, color: '#183758', letterSpacing: '-0.5px' }}>
                Loan Funded!
              </h2>
              <p style={{ fontSize: 13.5, color: 'rgba(0,0,0,0.5)', margin: '0 0 24px', lineHeight: 1.5 }}>
                {loanId} has been successfully funded. ${Math.round(split.fflpDeployment).toLocaleString('en-US')} USDC
                deployed from FFLP to the SPV borrower account.
              </p>
              {txSig && (
                <div style={{
                  background: '#F0F0F0', borderRadius: 10, padding: '12px 16px',
                  margin: '0 auto 24px', display: 'inline-block',
                }}>
                  <div style={{ fontSize: 11.5, color: 'rgba(0,0,0,0.45)', marginBottom: 4 }}>Transaction Signature</div>
                  <a
                    href={`https://solscan.io/tx/${txSig}`}
                    target="_blank" rel="noopener noreferrer"
                    style={{ fontSize: 13.5, color: '#3B82F6', fontFamily: 'monospace', fontVariantNumeric: 'tabular-nums' }}
                  >
                    {txSig} ↗
                  </a>
                </div>
              )}
              <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
                <Btn variant="secondary" onClick={() => router.push('/loans')}>View All Loans</Btn>
                <Btn onClick={() => router.push(`/loans/${loanId}`)}>Manage This Loan</Btn>
              </div>
            </div>
          </Card>
        )}
      </div>

      {/* Right sidebar: fee summary + progress */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {/* Fee summary card */}
        {(step === 'form' || step === 'review') && principal > 0 && (
          <Card pad="20px">
            <SectionHeader label="Fee Preview" />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginBottom: 16 }}>
              <FeeRow label="Principal" pct={0} amount={principal} />
              <FeeRow label="Origination Fee" pct={ORIGINATION_FEE_BPS / 100} amount={fees.originationFee} />
              <div style={{ height: 1, background: 'rgba(0,0,0,0.07)', margin: '6px 0' }}/>
              <FeeRow label="Total Cost" pct={0} amount={fees.totalCost} highlight />
            </div>
            <SectionHeader label="Financing Split" />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <FeeRow label={`Borrower (${form.equity}%)`} pct={0} amount={Math.round(split.equityAmount)} />
              <FeeRow label={`FFLP (${100 - form.equity}%)`} pct={0} amount={Math.round(split.fflpDeployment)} highlight />
            </div>
          </Card>
        )}

        {/* Pipeline overview card — always visible during pipeline steps */}
        {step !== 'form' && step !== 'review' && step !== 'done' && (
          <Card pad="20px">
            <SectionHeader label="Pipeline Progress" />
            <div style={{ marginBottom: 8 }}>
              <div style={{ fontSize: 13.5, fontWeight: 500, color: '#000', marginBottom: 4 }}>
                {PIPELINE_STAGES.find(s => s.key === pipelineStage)?.label}
              </div>
              <div style={{ fontSize: 12.5, color: 'rgba(0,0,0,0.45)', fontVariantNumeric: 'tabular-nums' }}>
                Step {stageIndex + 1} of {PIPELINE_STAGES.length}
              </div>
            </div>
            {/* progress bar */}
            <div style={{ height: 6, background: '#E5E5E5', borderRadius: 99, marginBottom: 16, overflow: 'hidden' }}>
              <div style={{
                height: '100%',
                width: `${((stageIndex + 1) / PIPELINE_STAGES.length) * 100}%`,
                background: '#00C951', borderRadius: 99, transition: 'width 0.4s ease',
              }}/>
            </div>
            {PIPELINE_STAGES.map((s, i) => (
              <div key={s.key} style={{
                display: 'flex', alignItems: 'center', gap: 8, padding: '4px 0',
                opacity: i > stageIndex ? 0.4 : 1,
              }}>
                <div style={{
                  width: 8, height: 8, borderRadius: '50%', flexShrink: 0,
                  background: i < stageIndex ? '#00C951' : i === stageIndex ? '#00C951' : '#D9D9D9',
                  opacity: i === stageIndex ? 0.7 : 1,
                }}/>
                <span style={{
                  fontSize: 12.5, color: i === stageIndex ? '#000' : 'rgba(0,0,0,0.6)',
                  fontWeight: i === stageIndex ? 600 : 400,
                }}>{s.label}</span>
              </div>
            ))}
          </Card>
        )}

        {/* Loan summary during pipeline */}
        {step !== 'form' && step !== 'review' && (
          <Card pad="20px">
            <SectionHeader label="Loan Summary" />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <SummaryRow label="Loan ID" value={loanId} />
              <SummaryRow label="Principal" value={`$${principal.toLocaleString('en-US')}`} />
              <SummaryRow label="FFLP Deployment" value={`$${Math.round(split.fflpDeployment).toLocaleString('en-US')}`} />
              <SummaryRow label={`Origination Fee (${ORIGINATION_FEE_BPS / 100}%)`} value={`$${fees.originationFee.toLocaleString('en-US')}`} />
              <SummaryRow label="APR" value={`${form.apr}%`} />
              <SummaryRow label="Term" value={`${form.term} years`} />
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}

function ReviewItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div style={{ fontSize: 11.5, color: 'rgba(0,0,0,0.4)', marginBottom: 3 }}>{label}</div>
      <div style={{ fontSize: 13.5, fontWeight: 500, color: 'rgba(0,0,0,0.85)' }}>{value}</div>
    </div>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
      <span style={{ fontSize: 12.5, color: 'rgba(0,0,0,0.5)' }}>{label}</span>
      <span style={{ fontSize: 13, fontWeight: 500, fontVariantNumeric: 'tabular-nums' }}>{value}</span>
    </div>
  );
}
