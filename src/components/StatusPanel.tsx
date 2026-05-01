'use client';

import { ProtocolStats } from '@/lib/types';
import { PROTOCOL_FEE, INSURANCE_FEE } from '@/lib/constants';
import { Card, SectionHeader, Pill } from './primitives';

interface StatusPanelProps {
  stats: ProtocolStats;
  lastTx?: { sig: string; type: string; amount: number; ts: Date } | null;
}

function fmt$(n: number) {
  if (n >= 1e6) return `$${(n / 1e6).toFixed(2)}M`;
  if (n >= 1e3) return `$${(n / 1e3).toFixed(1)}K`;
  return `$${n.toFixed(0)}`;
}

function timeSince(d: Date) {
  const s = Math.floor((Date.now() - d.getTime()) / 1000);
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  return `${Math.floor(s / 3600)}h ago`;
}

export default function StatusPanel({ stats, lastTx }: StatusPanelProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

      {/* On-chain status indicator */}
      <Card pad="16px 20px">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: '#183758' }}>Protocol Status</div>
          <Pill label="Live · Mainnet" variant="success" />
        </div>
        <div style={{ fontSize: 11.5, color: 'rgba(0,0,0,0.45)', lineHeight: 1.5 }}>
          On-chain state refreshes on each confirmed block. Transactions advance wizard steps automatically.
        </div>
        <div style={{
          marginTop: 12, paddingTop: 12, borderTop: '1px solid rgba(0,0,0,0.06)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          fontSize: 11.5, color: 'rgba(0,0,0,0.4)',
        }}>
          <span>Last sync</span>
          <span style={{ fontVariantNumeric: 'tabular-nums' }}>{timeSince(stats.lastUpdated)}</span>
        </div>
      </Card>

      {/* FFLP NAV breakdown */}
      <Card>
        <SectionHeader label="FFLP Vault" />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <StatRow label="Total NAV" value={fmt$(stats.fflpNav)} large />
          <StatRow label="Outstanding Principal" value={fmt$(stats.outstandingPrincipal)} />
          <StatRow label="Active Loans" value={String(stats.activeLoans)} />
          <div style={{ height: 1, background: 'rgba(0,0,0,0.06)', margin: '4px 0' }}/>
          <StatRow label="FYC (Senior 60%)" value={fmt$(stats.fycNav || stats.fflpNav * 0.60)} sub="Yield pool" />
          <StatRow label="FFC (Junior 40%)" value={fmt$(stats.ffcNav || stats.fflpNav * 0.40)} sub="FiLo coverage" />
        </div>
      </Card>

      {/* Fee configuration */}
      <Card>
        <SectionHeader label="Fee Configuration" />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <FeeConfigRow label="Protocol Fee" value={`${PROTOCOL_FEE * 100}%`} locked />
          <FeeConfigRow label="Insurance Fee" value={`${INSURANCE_FEE * 100}%`} locked />
          <div style={{ height: 1, background: 'rgba(0,0,0,0.06)', margin: '4px 0' }}/>
          <FeeConfigRow label="Total Fees" value={`${(PROTOCOL_FEE + INSURANCE_FEE) * 100}%`} total />
          <div style={{ marginTop: 8 }}>
            <StatRow label="Protocol Fees Collected" value={fmt$(stats.protocolFeesCollected)} />
            <StatRow label="Insurance Fund" value={fmt$(stats.insuranceFundBalance)} />
          </div>
        </div>
      </Card>

      {/* Defaults */}
      <Card>
        <SectionHeader label="Risk Metrics" />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <StatRow label="Cumulative Defaults" value={fmt$(stats.cumulativeDefaults)} color="#EF4444" />
          <StatRow label="Total Loans Issued" value={fmt$(stats.totalLoansIssued)} />
          <div style={{ marginTop: 4 }}>
            <div style={{ fontSize: 11.5, color: 'rgba(0,0,0,0.45)', marginBottom: 6 }}>Default Rate</div>
            <div style={{ height: 6, background: '#F0F0F0', borderRadius: 99, overflow: 'hidden' }}>
              <div style={{
                height: '100%', width: `${(stats.cumulativeDefaults / stats.totalLoansIssued * 100).toFixed(1)}%`,
                background: '#EF4444', borderRadius: 99,
              }}/>
            </div>
            <div style={{ fontSize: 11, color: '#EF4444', marginTop: 4, fontVariantNumeric: 'tabular-nums' }}>
              {(stats.cumulativeDefaults / stats.totalLoansIssued * 100).toFixed(2)}%
            </div>
          </div>
        </div>
      </Card>

      {/* Last confirmed transaction */}
      {lastTx && (
        <Card pad="14px 16px" style={{ borderColor: 'rgba(0,201,81,0.25)', background: '#F0FFF5' }}>
          <div style={{ fontSize: 11.5, fontWeight: 600, color: '#00a443', marginBottom: 8 }}>
            ✓ Last Transaction Confirmed
          </div>
          <div style={{ fontSize: 13, fontWeight: 500, color: '#000', marginBottom: 4 }}>
            {lastTx.type} — {fmt$(lastTx.amount)}
          </div>
          <a
            href={`https://solscan.io/tx/${lastTx.sig}`}
            target="_blank" rel="noopener noreferrer"
            style={{ fontSize: 11.5, color: '#3B82F6', textDecoration: 'none', fontVariantNumeric: 'tabular-nums' }}
          >
            {lastTx.sig} ↗
          </a>
          <div style={{ fontSize: 11, color: 'rgba(0,0,0,0.4)', marginTop: 4 }}>
            {timeSince(lastTx.ts)}
          </div>
        </Card>
      )}
    </div>
  );
}

function StatRow({ label, value, sub, large, color }: { label: string; value: string; sub?: string; large?: boolean; color?: string }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
      <span style={{ fontSize: 12.5, color: 'rgba(0,0,0,0.5)' }}>{label}</span>
      <div style={{ textAlign: 'right' }}>
        <div style={{
          fontSize: large ? 18 : 13.5, fontWeight: large ? 500 : 600,
          color: color || (large ? '#183758' : 'rgba(0,0,0,0.85)'),
          fontVariantNumeric: 'tabular-nums', letterSpacing: large ? '-0.5px' : 0,
        }}>{value}</div>
        {sub && <div style={{ fontSize: 11, color: 'rgba(0,0,0,0.35)', marginTop: 1 }}>{sub}</div>}
      </div>
    </div>
  );
}

function FeeConfigRow({ label, value, locked, total }: { label: string; value: string; locked?: boolean; total?: boolean }) {
  return (
    <div style={{
      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      padding: '8px 12px', borderRadius: 8,
      background: total ? 'rgba(24,55,88,0.05)' : 'transparent',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <span style={{ fontSize: 13, color: total ? '#183758' : 'rgba(0,0,0,0.6)', fontWeight: total ? 600 : 400 }}>
          {label}
        </span>
        {locked && (
          <span style={{
            fontSize: 10, padding: '1px 6px', borderRadius: 4,
            background: '#F0F0F0', color: 'rgba(0,0,0,0.4)', fontWeight: 500,
          }}>FIXED</span>
        )}
      </div>
      <span style={{
        fontSize: 13.5, fontWeight: 700,
        color: total ? '#183758' : 'rgba(0,0,0,0.8)',
      }}>{value}</span>
    </div>
  );
}
