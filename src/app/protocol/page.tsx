'use client';

import { PROTOCOL_FEE, INSURANCE_FEE, TOTAL_FEE, FFLP_SHARE_FYC, FFLP_SHARE_FFC } from '@/lib/constants';
import { PROTOCOL_STATS, ACTIVE_LOANS, PIPELINE_LOANS } from '@/lib/loanData';
import { Card, SectionHeader, Pill, Tooltip } from '@/components/primitives';
import StatusPanel from '@/components/StatusPanel';

function fmt$(n: number) {
  if (n >= 1e6) return `$${(n / 1e6).toFixed(2)}M`;
  if (n >= 1e3) return `$${(n / 1e3).toFixed(1)}K`;
  return `$${n.toFixed(0)}`;
}

export default function ProtocolPage() {
  return (
    <div style={{ padding: '32px 40px 64px', maxWidth: 1280 }}>
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <div style={{ fontSize: 11.5, color: 'rgba(0,0,0,0.4)', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 6 }}>
          Protocol Settings
        </div>
        <h1 style={{ margin: 0, fontSize: 34, fontWeight: 500, letterSpacing: '-1.2px', color: '#183758', lineHeight: 1 }}>
          Protocol
        </h1>
        <p style={{ margin: '8px 0 0', fontSize: 13.5, color: 'rgba(0,0,0,0.45)' }}>
          On-chain protocol configuration and immutable fee parameters
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 24, alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>

          {/* Fee parameters — read-only, enforced on-chain */}
          <Card>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 20, gap: 12 }}>
              <div>
                <SectionHeader label="Fee Parameters" />
              </div>
              <Pill label="Immutable · On-chain" variant="navy" />
            </div>

            <div style={{
              background: '#EEF4FF', border: '1px solid rgba(59,131,246,0.15)',
              borderRadius: 12, padding: '12px 16px', marginBottom: 20,
              display: 'flex', alignItems: 'flex-start', gap: 10,
            }}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ marginTop: 1, flexShrink: 0 }}>
                <circle cx="8" cy="8" r="7" stroke="#3B83F6" strokeWidth="1.4"/>
                <path d="M8 7v4" stroke="#3B83F6" strokeWidth="1.5" strokeLinecap="round"/>
                <circle cx="8" cy="5" r="0.8" fill="#3B83F6"/>
              </svg>
              <div style={{ fontSize: 12.5, color: '#1e4a74', lineHeight: 1.5 }}>
                These fee parameters are enforced on-chain by the Fleets protocol program and cannot be changed
                through this console. Any modification requires a multisig governance proposal.
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 24 }}>
              <FeeCard
                label="Protocol Fee"
                value={`${PROTOCOL_FEE * 100}%`}
                desc="Collected on every loan disbursement. Goes to the Fleets treasury."
                color="#183758"
              />
              <FeeCard
                label="Insurance Fee"
                value={`${INSURANCE_FEE * 100}%`}
                desc="Held in the insurance fund as a first-loss buffer against defaults."
                color="#3B83F6"
              />
              <FeeCard
                label="Total Fees"
                value={`${TOTAL_FEE * 100}%`}
                desc="Combined protocol + insurance fee applied to every loan principal."
                color="#00C951"
                highlight
              />
            </div>

            <SectionHeader label="Fee Accrual" />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <StatBlock
                label="Protocol Fees Collected"
                value={fmt$(PROTOCOL_STATS.protocolFeesCollected)}
                sub="Cumulative since launch"
              />
              <StatBlock
                label="Insurance Fund Balance"
                value={fmt$(PROTOCOL_STATS.insuranceFundBalance)}
                sub="Available for default coverage"
              />
            </div>
          </Card>

          {/* Token share parameters */}
          <Card>
            <SectionHeader label="Token Share Parameters" />
            <div style={{
              background: '#EEF4FF', border: '1px solid rgba(59,131,246,0.15)',
              borderRadius: 12, padding: '12px 16px', marginBottom: 20,
              display: 'flex', alignItems: 'flex-start', gap: 10,
            }}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ marginTop: 1, flexShrink: 0 }}>
                <circle cx="8" cy="8" r="7" stroke="#3B83F6" strokeWidth="1.4"/>
                <path d="M8 7v4" stroke="#3B83F6" strokeWidth="1.5" strokeLinecap="round"/>
                <circle cx="8" cy="5" r="0.8" fill="#3B83F6"/>
              </svg>
              <div style={{ fontSize: 12.5, color: '#1e4a74', lineHeight: 1.5 }}>
                FFLP is a single liquidity pool. FYC holds the senior 80% claim (yield-bearing),
                while FFC holds the junior 20% first-loss position (FiLo coverage).
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
              <FeeCard
                label="FYC Share (Senior)"
                value={`${FFLP_SHARE_FYC * 100}%`}
                desc="Yield Coin — senior claim on FFLP. Stable yield-bearing position."
                color="#3B83F6"
              />
              <FeeCard
                label="FFC Share (Junior)"
                value={`${FFLP_SHARE_FFC * 100}%`}
                desc="FiLo Coin — first-loss junior tranche. Higher risk, higher APR."
                color="#183758"
              />
            </div>

            {/* Visual split */}
            <div style={{ marginBottom: 8 }}>
              <div style={{ height: 12, background: '#F0F0F0', borderRadius: 99, overflow: 'hidden' }}>
                <div style={{ display: 'flex', height: '100%' }}>
                  <div style={{ width: `${FFLP_SHARE_FYC * 100}%`, background: '#3B83F6', borderRadius: '99px 0 0 99px' }}/>
                  <div style={{ width: `${FFLP_SHARE_FFC * 100}%`, background: '#183758', borderRadius: '0 99px 99px 0' }}/>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, fontSize: 12, color: 'rgba(0,0,0,0.45)' }}>
                <div style={{ display: 'flex', gap: 12 }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    <span style={{ width: 8, height: 8, borderRadius: 2, background: '#3B83F6' }}/>
                    FYC {FFLP_SHARE_FYC * 100}% — {fmt$(PROTOCOL_STATS.fflpNav * FFLP_SHARE_FYC)}
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    <span style={{ width: 8, height: 8, borderRadius: 2, background: '#183758' }}/>
                    FFC {FFLP_SHARE_FFC * 100}% — {fmt$(PROTOCOL_STATS.fflpNav * FFLP_SHARE_FFC)}
                  </span>
                </div>
                <span>Total NAV: {fmt$(PROTOCOL_STATS.fflpNav)}</span>
              </div>
            </div>
          </Card>

          {/* Risk overview */}
          <Card>
            <SectionHeader label="Risk Overview" />
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
              <StatBlock
                label="Cumulative Defaults"
                value={fmt$(PROTOCOL_STATS.cumulativeDefaults)}
                sub="Since protocol launch"
                color="#EF4444"
              />
              <StatBlock
                label="Default Rate"
                value={`${(PROTOCOL_STATS.cumulativeDefaults / PROTOCOL_STATS.totalLoansIssued * 100).toFixed(2)}%`}
                sub="Of total loans issued"
              />
              <StatBlock
                label="FiLo Coverage"
                value="20.4%"
                sub="Outstanding principal coverage"
                color="#00C951"
              />
            </div>
            <div style={{ marginTop: 20 }}>
              <div style={{ fontSize: 12.5, color: 'rgba(0,0,0,0.4)', marginBottom: 8 }}>
                Cumulative Default Rate
              </div>
              <div style={{ height: 8, background: '#F0F0F0', borderRadius: 99, overflow: 'hidden' }}>
                <div style={{
                  height: '100%',
                  width: `${(PROTOCOL_STATS.cumulativeDefaults / PROTOCOL_STATS.totalLoansIssued * 100).toFixed(2)}%`,
                  background: '#EF4444', borderRadius: 99,
                }}/>
              </div>
              <div style={{ fontSize: 11.5, color: '#EF4444', marginTop: 4, fontVariantNumeric: 'tabular-nums' }}>
                {(PROTOCOL_STATS.cumulativeDefaults / PROTOCOL_STATS.totalLoansIssued * 100).toFixed(3)}% · Well within FiLo coverage buffer
              </div>
            </div>
          </Card>
        </div>

        {/* Status panel */}
        <StatusPanel stats={PROTOCOL_STATS} lastTx={null} />
      </div>
    </div>
  );
}

function FeeCard({ label, value, desc, color, highlight }: {
  label: string; value: string; desc: string; color: string; highlight?: boolean;
}) {
  return (
    <div style={{
      padding: '16px 18px',
      background: highlight ? 'rgba(0,201,81,0.06)' : '#F8F8F8',
      border: `1px solid ${highlight ? 'rgba(0,201,81,0.2)' : 'rgba(0,0,0,0.07)'}`,
      borderRadius: 14,
    }}>
      <div style={{ fontSize: 12, color: 'rgba(0,0,0,0.45)', marginBottom: 6 }}>{label}</div>
      <div style={{ fontSize: 28, fontWeight: 500, letterSpacing: '-1px', color, lineHeight: 1, marginBottom: 8 }}>
        {value}
      </div>
      <div style={{ fontSize: 12, color: 'rgba(0,0,0,0.4)', lineHeight: 1.4 }}>{desc}</div>
    </div>
  );
}

function StatBlock({ label, value, sub, color }: { label: string; value: string; sub?: string; color?: string }) {
  return (
    <div style={{ padding: '14px 16px', background: '#F8F8F8', borderRadius: 12 }}>
      <div style={{ fontSize: 12, color: 'rgba(0,0,0,0.45)', marginBottom: 6 }}>{label}</div>
      <div style={{ fontSize: 22, fontWeight: 500, letterSpacing: '-0.5px', color: color || '#000', fontVariantNumeric: 'tabular-nums' }}>
        {value}
      </div>
      {sub && <div style={{ fontSize: 11.5, color: 'rgba(0,0,0,0.4)', marginTop: 4 }}>{sub}</div>}
    </div>
  );
}
