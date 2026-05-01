'use client';

import Image from 'next/image';
import { PROTOCOL_STATS } from '@/lib/loanData';
import { FFLP_SHARE_FYC, FFLP_SHARE_FFC } from '@/lib/constants';
import { Card, SectionHeader } from '@/components/primitives';

function fmt$(n: number) {
  if (n >= 1e6) return `$${(n / 1e6).toFixed(2)}M`;
  if (n >= 1e3) return `$${(n / 1e3).toFixed(1)}K`;
  return `$${n.toFixed(0)}`;
}

const PRICE_HISTORY = [
  { date: 'Dec', fyc: 1.000, ffc: 1.000 },
  { date: 'Jan', fyc: 1.001, ffc: 1.018 },
  { date: 'Feb', fyc: 1.002, ffc: 1.031 },
  { date: 'Mar', fyc: 1.003, ffc: 1.044 },
  { date: 'Apr', fyc: 1.004, ffc: 1.058 },
  { date: 'May', fyc: 1.005, ffc: 1.064 },
];

export default function TokensPage() {
  const fycNav = PROTOCOL_STATS.fflpNav * FFLP_SHARE_FYC;
  const ffcNav = PROTOCOL_STATS.fflpNav * FFLP_SHARE_FFC;

  return (
    <div style={{ padding: '32px 40px 64px', maxWidth: 1280 }}>
      <div style={{ marginBottom: 28 }}>
        <div style={{ fontSize: 11.5, color: 'rgba(0,0,0,0.4)', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 6 }}>Protocol</div>
        <h1 style={{ margin: 0, fontSize: 34, fontWeight: 500, letterSpacing: '-1.2px', color: '#183758', lineHeight: 1 }}>Token Analytics</h1>
        <p style={{ margin: '8px 0 0', fontSize: 13.5, color: 'rgba(0,0,0,0.45)' }}>FYC and FFC token prices, NAV composition, and yield attribution.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>
        <TokenCard
          symbol="FYC"
          name="Fleets Yield Coin"
          tranche="Senior · 60% of FFLP"
          price="$1.005"
          change="+0.50%"
          nav={fycNav}
          pct={FFLP_SHARE_FYC}
          color="#3B83F6"
          desc="Yield-bearing senior tranche. Stable NAV targeting $1.00 peg."
          mint="FYC…mNt1"
          apy="7.2%"
        />
        <TokenCard
          symbol="FFC"
          name="Fleets FiLo Coin"
          tranche="Junior · 40% of FFLP"
          price="$1.064"
          change="+6.40%"
          nav={ffcNav}
          pct={FFLP_SHARE_FFC}
          color="#183758"
          desc="First-loss junior tranche. Higher risk, higher APR from protocol fees."
          mint="FFC…mNt2"
          apy="15.8%"
        />
      </div>

      <Card>
        <SectionHeader label="Price History (6-month)" />
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 0, height: 120, marginBottom: 8 }}>
          {PRICE_HISTORY.map((d, i) => {
            const fycH = ((d.fyc - 1) / 0.005) * 80 + 8;
            const ffcH = ((d.ffc - 1) / 0.064) * 80 + 8;
            return (
              <div key={d.date} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
                <div style={{ width: '100%', display: 'flex', gap: 3, alignItems: 'flex-end', justifyContent: 'center', height: 100 }}>
                  <div style={{ width: 12, height: fycH, background: '#3B83F6', borderRadius: '3px 3px 0 0', opacity: 0.8 }}/>
                  <div style={{ width: 12, height: ffcH, background: '#183758', borderRadius: '3px 3px 0 0', opacity: 0.8 }}/>
                </div>
                <span style={{ fontSize: 10, color: 'rgba(0,0,0,0.35)' }}>{d.date}</span>
              </div>
            );
          })}
        </div>
        <div style={{ display: 'flex', gap: 16, fontSize: 12 }}>
          {[{ label: 'FYC', color: '#3B83F6' }, { label: 'FFC', color: '#183758' }].map(t => (
            <span key={t.label} style={{ display: 'flex', alignItems: 'center', gap: 5, color: 'rgba(0,0,0,0.5)' }}>
              <span style={{ width: 10, height: 10, borderRadius: 2, background: t.color }}/>
              {t.label}
            </span>
          ))}
        </div>
      </Card>
    </div>
  );
}

function TokenCard({ symbol, name, tranche, price, change, nav, pct, color, desc, mint, apy }: {
  symbol: string; name: string; tranche: string; price: string; change: string;
  nav: number; pct: number; color: string; desc: string; mint: string; apy: string;
}) {
  const isPos = change.startsWith('+');
  return (
    <Card>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Image src={`/assets/${symbol}.svg`} width={40} height={40} alt={symbol} style={{ borderRadius: 10 }} />
          <div>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#183758' }}>{symbol}</div>
            <div style={{ fontSize: 12, color: 'rgba(0,0,0,0.4)' }}>{tranche}</div>
          </div>
        </div>
        <span style={{
          fontSize: 11, fontWeight: 500, padding: '2px 7px', borderRadius: 99,
          background: isPos ? 'rgba(0,201,81,0.1)' : 'rgba(239,68,68,0.1)',
          color: isPos ? '#00a443' : '#EF4444',
        }}>{change}</span>
      </div>
      <div style={{ fontSize: 32, fontWeight: 500, letterSpacing: '-1px', color, marginBottom: 4, fontVariantNumeric: 'tabular-nums' }}>{price}</div>
      <div style={{ fontSize: 12.5, color: 'rgba(0,0,0,0.45)', marginBottom: 16 }}>{desc}</div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
        {[
          { label: 'NAV', value: `$${(nav / 1e6).toFixed(2)}M` },
          { label: 'Pool Share', value: `${(pct * 100).toFixed(0)}%` },
          { label: 'APY', value: apy },
        ].map(t => (
          <div key={t.label} style={{ padding: '10px 12px', background: '#F8F8F8', borderRadius: 10 }}>
            <div style={{ fontSize: 10.5, color: 'rgba(0,0,0,0.4)', marginBottom: 4 }}>{t.label}</div>
            <div style={{ fontSize: 15, fontWeight: 500, color: '#183758', fontVariantNumeric: 'tabular-nums' }}>{t.value}</div>
          </div>
        ))}
      </div>
      <div style={{ marginTop: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ fontSize: 11.5, color: 'rgba(0,0,0,0.4)' }}>Mint:</span>
        <code style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: '#3B83F6', background: 'rgba(59,131,246,0.08)', padding: '2px 6px', borderRadius: 4 }}>{mint}</code>
      </div>
    </Card>
  );
}
