'use client';

import Image from 'next/image';
import { PROTOCOL_STATS, ACTIVE_LOANS } from '@/lib/loanData';
import { FFLP_SHARE_FYC, FFLP_SHARE_FFC } from '@/lib/constants';
import { Card, SectionHeader } from '@/components/primitives';

function fmt$(n: number) {
  if (n >= 1e6) return `$${(n / 1e6).toFixed(2)}M`;
  if (n >= 1e3) return `$${(n / 1e3).toFixed(1)}K`;
  return `$${n.toFixed(0)}`;
}

export default function LiquidityPage() {
  const totalOut = ACTIVE_LOANS.reduce((s, l) => s + l.outstanding, 0);
  const fycNav = PROTOCOL_STATS.fflpNav * FFLP_SHARE_FYC;
  const ffcNav = PROTOCOL_STATS.fflpNav * FFLP_SHARE_FFC;
  const deploymentPct = (totalOut / PROTOCOL_STATS.fflpNav) * 100;
  const ffcCoverage = (ffcNav / totalOut) * 100;

  return (
    <div style={{ padding: '32px 40px 64px', maxWidth: 1280 }}>
      <div style={{ marginBottom: 28 }}>
        <div style={{ fontSize: 11.5, color: 'rgba(0,0,0,0.4)', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 6 }}>Protocol</div>
        <h1 style={{ margin: 0, fontSize: 34, fontWeight: 500, letterSpacing: '-1.2px', color: '#183758', lineHeight: 1 }}>Liquidity</h1>
        <p style={{ margin: '8px 0 0', fontSize: 13.5, color: 'rgba(0,0,0,0.45)' }}>FFLP pool health, tranche balances, and capital deployment.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 }}>
        {[
          { label: 'FFLP NAV', value: fmt$(PROTOCOL_STATS.fflpNav), sub: 'Total pool', color: '#183758' },
          { label: 'FYC (Senior)', value: fmt$(fycNav), sub: `${(FFLP_SHARE_FYC * 100).toFixed(0)}% of pool`, color: '#3B83F6' },
          { label: 'FFC (Junior)', value: fmt$(ffcNav), sub: `${(FFLP_SHARE_FFC * 100).toFixed(0)}% of pool`, color: '#183758' },
          { label: 'FFC Coverage', value: `${ffcCoverage.toFixed(1)}%`, sub: 'vs outstanding', color: '#00C951' },
        ].map(t => (
          <Card key={t.label} pad="18px 20px">
            <div style={{ fontSize: 12, color: 'rgba(0,0,0,0.45)', marginBottom: 8 }}>{t.label}</div>
            <div style={{ fontSize: 24, fontWeight: 500, letterSpacing: '-0.8px', color: t.color, fontVariantNumeric: 'tabular-nums' }}>{t.value}</div>
            <div style={{ fontSize: 11.5, color: 'rgba(0,0,0,0.4)', marginTop: 4 }}>{t.sub}</div>
          </Card>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 24, alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <Card>
            <SectionHeader label="Pool Composition" />
            <div style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, color: 'rgba(0,0,0,0.45)', marginBottom: 8 }}>
                <span>FYC / FFC Split</span>
                <span>Total: {fmt$(PROTOCOL_STATS.fflpNav)}</span>
              </div>
              <div style={{ height: 20, background: '#F0F0F0', borderRadius: 99, overflow: 'hidden' }}>
                <div style={{ display: 'flex', height: '100%' }}>
                  <div style={{ width: `${FFLP_SHARE_FYC * 100}%`, background: '#3B83F6', borderRadius: '99px 0 0 99px', display: 'flex', alignItems: 'center', paddingLeft: 10 }}>
                    <span style={{ fontSize: 10.5, fontWeight: 600, color: '#fff' }}>FYC {(FFLP_SHARE_FYC * 100).toFixed(0)}%</span>
                  </div>
                  <div style={{ width: `${FFLP_SHARE_FFC * 100}%`, background: '#183758', borderRadius: '0 99px 99px 0', display: 'flex', alignItems: 'center', paddingLeft: 10 }}>
                    <span style={{ fontSize: 10.5, fontWeight: 600, color: '#fff' }}>FFC {(FFLP_SHARE_FFC * 100).toFixed(0)}%</span>
                  </div>
                </div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              {[
                { token: 'FYC', label: 'FYC Senior Tranche', pct: FFLP_SHARE_FYC, val: fycNav, color: '#3B83F6', desc: 'Yield-bearing · Stable NAV' },
                { token: 'FFC', label: 'FFC Junior Tranche', pct: FFLP_SHARE_FFC, val: ffcNav, color: '#183758', desc: 'First-loss · Higher yield' },
              ].map(t => (
                <div key={t.label} style={{ padding: '16px 18px', background: '#F8F8F8', borderRadius: 14 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                    <Image src={`/assets/${t.token}.svg`} width={20} height={20} alt={t.token} style={{ borderRadius: 5 }} />
                    <span style={{ fontSize: 12.5, fontWeight: 500, color: '#183758' }}>{t.label}</span>
                  </div>
                  <div style={{ fontSize: 22, fontWeight: 500, letterSpacing: '-0.6px', color: t.color, marginBottom: 4, fontVariantNumeric: 'tabular-nums' }}>
                    {fmt$(t.val)}
                  </div>
                  <div style={{ fontSize: 11.5, color: 'rgba(0,0,0,0.4)' }}>{t.desc}</div>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <SectionHeader label="Capital Deployment" />
            <div style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, color: 'rgba(0,0,0,0.45)', marginBottom: 8 }}>
                <span>Deployed vs. Available</span>
                <span>{deploymentPct.toFixed(1)}% utilized</span>
              </div>
              <div style={{ height: 12, background: '#F0F0F0', borderRadius: 99, overflow: 'hidden' }}>
                <div style={{ width: `${deploymentPct}%`, height: '100%', background: '#00C951', borderRadius: 99 }}/>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
              {[
                { label: 'Deployed', value: fmt$(totalOut), color: '#183758' },
                { label: 'Available', value: fmt$(PROTOCOL_STATS.fflpNav - totalOut), color: '#00a443' },
                { label: 'Utilization', value: `${deploymentPct.toFixed(1)}%`, color: '#3B83F6' },
              ].map(t => (
                <div key={t.label} style={{ padding: '12px 14px', background: '#F8F8F8', borderRadius: 10 }}>
                  <div style={{ fontSize: 11.5, color: 'rgba(0,0,0,0.4)', marginBottom: 4 }}>{t.label}</div>
                  <div style={{ fontSize: 18, fontWeight: 500, color: t.color, fontVariantNumeric: 'tabular-nums' }}>{t.value}</div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <Card>
          <SectionHeader label="Health Metrics" />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {[
              { label: 'FFC Coverage', value: `${ffcCoverage.toFixed(1)}%`, desc: 'vs outstanding principal', color: '#00C951' },
              { label: 'Protocol Fees', value: fmt$(PROTOCOL_STATS.protocolFeesCollected), desc: 'Cumulative since launch', color: '#3B83F6' },
              { label: 'Insurance Fund', value: fmt$(PROTOCOL_STATS.insuranceFundBalance), desc: 'First-loss buffer', color: '#183758' },
              { label: 'Default Rate', value: `${(PROTOCOL_STATS.cumulativeDefaults / PROTOCOL_STATS.totalLoansIssued * 100).toFixed(3)}%`, desc: 'Cumulative since launch', color: '#EF4444' },
            ].map(m => (
              <div key={m.label} style={{ padding: '14px 16px', background: '#F8F8F8', borderRadius: 12 }}>
                <div style={{ fontSize: 11.5, color: 'rgba(0,0,0,0.4)', marginBottom: 6 }}>{m.label}</div>
                <div style={{ fontSize: 22, fontWeight: 500, color: m.color, fontVariantNumeric: 'tabular-nums' }}>{m.value}</div>
                <div style={{ fontSize: 11, color: 'rgba(0,0,0,0.35)', marginTop: 3 }}>{m.desc}</div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
