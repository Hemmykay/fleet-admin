'use client';

import Link from 'next/link';
import Image from 'next/image';
import { ACTIVE_LOANS, PIPELINE_LOANS, PROTOCOL_STATS, ACTIVITY } from '@/lib/loanData';
import { FFLP_SHARE_FYC, FFLP_SHARE_FFC } from '@/lib/constants';
import { Card, SectionHeader, Pill, Btn } from '@/components/primitives';

function fmt$(n: number) {
  if (n >= 1e6) return `$${(n / 1e6).toFixed(2)}M`;
  if (n >= 1e3) return `$${(n / 1e3).toFixed(1)}K`;
  return `$${n.toFixed(0)}`;
}

const SPARKLINE_FYC = [1.00, 1.00, 1.001, 1.001, 1.002, 1.002, 1.003, 1.003, 1.004, 1.004, 1.004, 1.005];
const SPARKLINE_FFC = [1.00, 1.012, 1.018, 1.024, 1.019, 1.028, 1.031, 1.039, 1.044, 1.052, 1.058, 1.064];
const SPARKLINE_NAV = [11.2, 11.4, 11.6, 11.8, 12.0, 12.1, 12.2, 12.3, 12.4, 12.5, 12.5, 12.48];

function MiniSparkline({ values, color }: { values: number[]; color: string }) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const w = 80, h = 28;
  const pts = values.map((v, i) => {
    const x = (i / (values.length - 1)) * w;
    const y = h - ((v - min) / range) * (h - 4) - 2;
    return `${x},${y}`;
  });
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ display: 'block' }}>
      <polyline points={pts.join(' ')} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

export default function DashboardPage() {
  const totalOutstanding = ACTIVE_LOANS.reduce((s, l) => s + l.outstanding, 0);
  const totalPipeline = PIPELINE_LOANS.reduce((s, l) => s + l.principal, 0);
  const weightedApr = ACTIVE_LOANS.reduce((s, l) => s + (parseFloat(l.apr) * l.outstanding), 0) / totalOutstanding;
  const ffcCoverage = (PROTOCOL_STATS.ffcNav / totalOutstanding) * 100;

  return (
    <div style={{ padding: '32px 40px 64px', maxWidth: 1280 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 28, flexWrap: 'wrap', gap: 16 }}>
        <div>
          <div style={{ fontSize: 11.5, color: 'rgba(0,0,0,0.4)', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 6 }}>
            Admin Console
          </div>
          <h1 style={{ margin: 0, fontSize: 34, fontWeight: 500, letterSpacing: '-1.2px', color: '#183758', lineHeight: 1 }}>
            Overview
          </h1>
        </div>
        <Link href="/loans/new" style={{ textDecoration: 'none' }}>
          <Btn>+ New Loan</Btn>
        </Link>
      </div>

      {/* TVL Hero */}
      <div style={{
        background: '#183758', borderRadius: 20, padding: '28px 32px',
        marginBottom: 24, position: 'relative', overflow: 'hidden',
      }}>
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg, rgba(59,131,246,0.15) 0%, transparent 60%)', pointerEvents: 'none' }}/>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 24, position: 'relative' }}>
          <div>
            <div style={{ fontSize: 11.5, color: 'rgba(255,255,255,0.5)', letterSpacing: '0.6px', textTransform: 'uppercase', marginBottom: 8 }}>FFLP Total NAV</div>
            <div style={{ fontSize: 38, fontWeight: 500, letterSpacing: '-1.5px', color: '#fff', lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>
              {fmt$(PROTOCOL_STATS.fflpNav)}
            </div>
            <div style={{ fontSize: 12.5, color: 'rgba(255,255,255,0.4)', marginTop: 6 }}>ELB + outstanding principal</div>
          </div>
          <HeroStat label="Outstanding" value={fmt$(totalOutstanding)} sub={`${ACTIVE_LOANS.length} active loans`} />
          <HeroStat label="Pipeline" value={fmt$(totalPipeline)} sub={`${PIPELINE_LOANS.length} in origination`} />
          <HeroStat label="Weighted APR" value={`${weightedApr.toFixed(1)}%`} sub="Active book" color="#00C951" />
        </div>
      </div>

      {/* KPI Cards: FYC, FFC, FFC Coverage */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, marginBottom: 24 }}>
        <KpiCard
          label="FYC Token (Senior)"
          value="$1.005"
          sub={`${fmt$(PROTOCOL_STATS.fycNav)} NAV · ${(FFLP_SHARE_FYC * 100)}% pool`}
          color="#3B83F6"
          sparkline={<MiniSparkline values={SPARKLINE_FYC} color="#3B83F6" />}
          badge="+0.5% 30d"
          badgeColor="#3B83F6"
        />
        <KpiCard
          label="FFC Token (Junior)"
          value="$1.064"
          sub={`${fmt$(PROTOCOL_STATS.ffcNav)} NAV · ${(FFLP_SHARE_FFC * 100)}% pool`}
          color="#183758"
          sparkline={<MiniSparkline values={SPARKLINE_FFC} color="#183758" />}
          badge="+6.4% 30d"
          badgeColor="#00a443"
        />
        <KpiCard
          label="FFC Coverage Ratio"
          value={`${ffcCoverage.toFixed(1)}%`}
          sub="Junior tranche vs outstanding"
          color="#00C951"
          sparkline={null}
          badge="Buffer: healthy"
          badgeColor="#00a443"
          gauge={ffcCoverage}
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 24, alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

          {/* Liquidity Health */}
          <Card>
            <SectionHeader label="Liquidity Health" />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
              {/* Pool composition bar */}
              <div>
                <div style={{ fontSize: 12.5, color: 'rgba(0,0,0,0.45)', marginBottom: 10 }}>Pool Composition</div>
                <div style={{ height: 10, background: '#F0F0F0', borderRadius: 99, overflow: 'hidden', marginBottom: 10 }}>
                  <div style={{ display: 'flex', height: '100%' }}>
                    <div style={{ width: `${FFLP_SHARE_FYC * 100}%`, background: '#3B83F6', borderRadius: '99px 0 0 99px' }}/>
                    <div style={{ width: `${FFLP_SHARE_FFC * 100}%`, background: '#183758', borderRadius: '0 99px 99px 0' }}/>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 16 }}>
                  {[{ token: 'FYC', label: 'FYC (Senior)', pct: FFLP_SHARE_FYC, val: PROTOCOL_STATS.fycNav, color: '#3B83F6' },
                    { token: 'FFC', label: 'FFC (Junior)', pct: FFLP_SHARE_FFC, val: PROTOCOL_STATS.ffcNav, color: '#183758' }].map(t => (
                    <div key={t.label}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11.5, marginBottom: 2 }}>
                        <Image src={`/assets/${t.token}.svg`} width={14} height={14} alt={t.token} style={{ borderRadius: 3 }} />
                        <span style={{ color: 'rgba(0,0,0,0.45)' }}>{t.label}</span>
                      </div>
                      <div style={{ fontSize: 14, fontWeight: 600, color: '#183758', fontVariantNumeric: 'tabular-nums' }}>{(t.pct * 100).toFixed(0)}% · {fmt$(t.val)}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Deployment */}
              <div>
                <div style={{ fontSize: 12.5, color: 'rgba(0,0,0,0.45)', marginBottom: 10 }}>Capital Deployment</div>
                <div style={{ height: 10, background: '#F0F0F0', borderRadius: 99, overflow: 'hidden', marginBottom: 10 }}>
                  <div style={{ width: `${(totalOutstanding / PROTOCOL_STATS.fflpNav) * 100}%`, height: '100%', background: '#00C951', borderRadius: 99 }}/>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'rgba(0,0,0,0.45)' }}>
                  <span>Deployed: {fmt$(totalOutstanding)}</span>
                  <span>{((totalOutstanding / PROTOCOL_STATS.fflpNav) * 100).toFixed(0)}%</span>
                </div>
              </div>
            </div>
          </Card>

          {/* Active Loans preview */}
          <Card>
            <SectionHeader
              label="Active Loans"
              action={<Link href="/loans" style={{ fontSize: 12.5, color: '#3B83F6', textDecoration: 'none', fontWeight: 500 }}>View all →</Link>}
            />
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  {['Loan', 'Outstanding', 'APR', 'Next Payment', 'Maturity'].map(h => (
                    <th key={h} style={{ textAlign: 'left', padding: '8px 10px', fontSize: 11.5, color: 'rgba(0,0,0,0.4)', fontWeight: 500, borderBottom: '1px solid rgba(0,0,0,0.07)' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ACTIVE_LOANS.slice(0, 5).map((l, i) => (
                  <tr key={l.id} style={{ borderBottom: i < 4 ? '1px solid rgba(0,0,0,0.05)' : 'none' }}>
                    <td style={{ padding: '10px 10px' }}>
                      <Link href={`/loans/${l.id}`} style={{ textDecoration: 'none' }}>
                        <div style={{ fontSize: 13, fontWeight: 500, color: '#183758' }}>{l.name}</div>
                        <div style={{ fontSize: 11.5, color: 'rgba(0,0,0,0.4)', marginTop: 1 }}>{l.operator}</div>
                      </Link>
                    </td>
                    <td style={{ padding: '10px 10px', fontSize: 13, fontVariantNumeric: 'tabular-nums', fontWeight: 500 }}>
                      {fmt$(l.outstanding)}
                    </td>
                    <td style={{ padding: '10px 10px', fontSize: 13, color: '#00a443', fontWeight: 500 }}>{l.apr}</td>
                    <td style={{ padding: '10px 10px', fontSize: 12.5, color: 'rgba(0,0,0,0.6)', fontVariantNumeric: 'tabular-nums' }}>{l.nextPayment}</td>
                    <td style={{ padding: '10px 10px', fontSize: 12, color: 'rgba(0,0,0,0.4)', fontVariantNumeric: 'tabular-nums' }}>{l.maturity}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>

          {/* Pipeline preview */}
          <Card>
            <SectionHeader
              label="Origination Pipeline"
              action={<Link href="/pipeline" style={{ fontSize: 12.5, color: '#3B83F6', textDecoration: 'none', fontWeight: 500 }}>View pipeline →</Link>}
            />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {PIPELINE_LOANS.slice(0, 5).map(l => (
                <div key={l.id} style={{
                  display: 'flex', alignItems: 'center', gap: 12,
                  padding: '10px 12px', background: '#F8F8F8', borderRadius: 10,
                }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 500, color: '#183758' }}>{l.name}</div>
                    <div style={{ fontSize: 11.5, color: 'rgba(0,0,0,0.45)', marginTop: 1 }}>{l.operator}</div>
                  </div>
                  <div style={{ fontSize: 13, fontVariantNumeric: 'tabular-nums', fontWeight: 500, color: '#000' }}>{fmt$(l.principal)}</div>
                  <StagePill stage={l.stage} />
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Right: Activity feed */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Protocol stats card */}
          <Card>
            <SectionHeader label="Protocol" />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <StatRow label="Fees Collected" value={fmt$(PROTOCOL_STATS.protocolFeesCollected)} />
              <StatRow label="Insurance Fund" value={fmt$(PROTOCOL_STATS.insuranceFundBalance)} />
              <StatRow label="Cumulative Defaults" value={fmt$(PROTOCOL_STATS.cumulativeDefaults)} color="#EF4444" />
              <StatRow label="Total Loans Issued" value={fmt$(PROTOCOL_STATS.totalLoansIssued)} />
            </div>
          </Card>

          {/* Activity feed */}
          <Card>
            <SectionHeader
              label="Activity"
              action={<Link href="/activity" style={{ fontSize: 12.5, color: '#3B83F6', textDecoration: 'none' }}>All →</Link>}
            />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {ACTIVITY.slice(0, 6).map(item => (
                <div key={item.id} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                  <div style={{
                    width: 28, height: 28, borderRadius: '50%', flexShrink: 0, marginTop: 1,
                    background: ACTIVITY_COLORS[item.type] + '18',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <ActivityDot type={item.type} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 12.5, fontWeight: 500, color: '#000', lineHeight: 1.3 }}>{item.label}</div>
                    <div style={{ fontSize: 11.5, color: 'rgba(0,0,0,0.4)', marginTop: 2 }}>{item.sub}</div>
                    <div style={{ fontSize: 11, color: 'rgba(0,0,0,0.3)', marginTop: 2 }}>{item.ts}</div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

const ACTIVITY_COLORS: Record<string, string> = {
  loan: '#3B83F6', payment: '#00C951', stage: '#183758',
  tx: '#F59E0B', admin: '#8B5CF6', auction: '#EF4444',
};

function ActivityDot({ type }: { type: string }) {
  const color = ACTIVITY_COLORS[type] || '#999';
  return <span style={{ width: 8, height: 8, borderRadius: '50%', background: color, display: 'block' }}/>;
}

function HeroStat({ label, value, sub, color }: { label: string; value: string; sub: string; color?: string }) {
  return (
    <div>
      <div style={{ fontSize: 11.5, color: 'rgba(255,255,255,0.5)', letterSpacing: '0.6px', textTransform: 'uppercase', marginBottom: 8 }}>{label}</div>
      <div style={{ fontSize: 26, fontWeight: 500, letterSpacing: '-1px', color: color || '#fff', lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>{value}</div>
      <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.35)', marginTop: 5 }}>{sub}</div>
    </div>
  );
}

function KpiCard({ label, value, sub, color, sparkline, badge, badgeColor, gauge }: {
  label: string; value: string; sub: string; color: string;
  sparkline: React.ReactNode; badge: string; badgeColor: string; gauge?: number;
}) {
  return (
    <Card>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ fontSize: 12, color: 'rgba(0,0,0,0.45)' }}>{label}</div>
        <span style={{
          fontSize: 10.5, fontWeight: 500, color: badgeColor,
          background: badgeColor + '14', padding: '2px 7px', borderRadius: 99,
        }}>{badge}</span>
      </div>
      <div style={{ fontSize: 26, fontWeight: 500, letterSpacing: '-0.8px', color, marginTop: 8, fontVariantNumeric: 'tabular-nums' }}>{value}</div>
      <div style={{ fontSize: 11.5, color: 'rgba(0,0,0,0.4)', marginTop: 3 }}>{sub}</div>
      {sparkline && <div style={{ marginTop: 12 }}>{sparkline}</div>}
      {gauge !== undefined && (
        <div style={{ marginTop: 12 }}>
          <div style={{ height: 6, background: '#F0F0F0', borderRadius: 99, overflow: 'hidden' }}>
            <div style={{ width: `${Math.min(gauge, 100)}%`, height: '100%', background: '#00C951', borderRadius: 99 }}/>
          </div>
        </div>
      )}
    </Card>
  );
}

function StatRow({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <span style={{ fontSize: 12.5, color: 'rgba(0,0,0,0.5)' }}>{label}</span>
      <span style={{ fontSize: 13, fontWeight: 500, color: color || '#183758', fontVariantNumeric: 'tabular-nums' }}>{value}</span>
    </div>
  );
}

function StagePill({ stage }: { stage: string }) {
  const styles: Record<string, { bg: string; color: string }> = {
    listed:   { bg: 'rgba(0,0,0,0.06)',       color: 'rgba(0,0,0,0.5)' },
    applied:  { bg: 'rgba(59,131,246,0.1)',   color: '#3B83F6' },
    review:   { bg: 'rgba(245,158,11,0.1)',   color: '#D97706' },
    multisig: { bg: 'rgba(139,92,246,0.1)',   color: '#7C3AED' },
    execute:  { bg: 'rgba(0,201,81,0.1)',     color: '#00a443' },
  };
  const s = styles[stage] || styles.listed;
  const labels: Record<string, string> = { listed: 'Listed', applied: 'Applied', review: 'Review', multisig: 'Multisig', execute: 'Execute' };
  return (
    <span style={{
      fontSize: 11.5, fontWeight: 500, padding: '3px 8px', borderRadius: 20,
      background: s.bg, color: s.color, whiteSpace: 'nowrap',
    }}>
      {labels[stage] || stage}
    </span>
  );
}
