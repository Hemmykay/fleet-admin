'use client';

import { PROTOCOL_STATS } from '@/lib/loanData';
import { Card, SectionHeader, Btn } from '@/components/primitives';

function fmt$(n: number) {
  if (n >= 1e6) return `$${(n / 1e6).toFixed(2)}M`;
  if (n >= 1e3) return `$${(n / 1e3).toFixed(1)}K`;
  return `$${n.toFixed(0)}`;
}

const WALLETS = [
  { label: 'Protocol Treasury', address: 'TrEa…sUrY', balance: 387450, token: 'USDC', type: 'treasury' },
  { label: 'Insurance Fund', address: 'InSr…FnD2', balance: 214750, token: 'USDC', type: 'insurance' },
  { label: 'FFLP Vault', address: 'FFLp…VLt3', balance: 12480000, token: 'USYC', type: 'pool' },
  { label: 'Fee Recipient', address: 'FeEr…cPt4', balance: 42100, token: 'USDC', type: 'fee' },
];

export default function TreasuryPage() {
  return (
    <div style={{ padding: '32px 40px 64px', maxWidth: 1280 }}>
      <div style={{ marginBottom: 28 }}>
        <div style={{ fontSize: 11.5, color: 'rgba(0,0,0,0.4)', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 6 }}>Protocol</div>
        <h1 style={{ margin: 0, fontSize: 34, fontWeight: 500, letterSpacing: '-1.2px', color: '#183758', lineHeight: 1 }}>Treasury</h1>
        <p style={{ margin: '8px 0 0', fontSize: 13.5, color: 'rgba(0,0,0,0.45)' }}>Protocol treasury, fee accounts, insurance fund, and on-chain wallets.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 }}>
        {[
          { label: 'Protocol Fees Earned', value: fmt$(PROTOCOL_STATS.protocolFeesCollected), color: '#3B83F6' },
          { label: 'Insurance Fund', value: fmt$(PROTOCOL_STATS.insuranceFundBalance), color: '#183758' },
          { label: 'FFLP TVL', value: fmt$(PROTOCOL_STATS.fflpNav), color: '#00a443' },
          { label: 'Multisig Signers', value: '5', color: '#8B5CF6' },
        ].map(t => (
          <Card key={t.label} pad="18px 20px">
            <div style={{ fontSize: 12, color: 'rgba(0,0,0,0.45)', marginBottom: 8 }}>{t.label}</div>
            <div style={{ fontSize: 24, fontWeight: 500, letterSpacing: '-0.8px', color: t.color, fontVariantNumeric: 'tabular-nums' }}>{t.value}</div>
          </Card>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 24, alignItems: 'start' }}>
        <Card>
          <SectionHeader label="On-chain Wallets" />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {WALLETS.map(w => (
              <div key={w.label} style={{
                display: 'flex', alignItems: 'center', gap: 14,
                padding: '14px 16px', background: '#F8F8F8', borderRadius: 12,
              }}>
                <div style={{
                  width: 36, height: 36, borderRadius: 10, flexShrink: 0,
                  background: w.type === 'treasury' ? 'rgba(59,131,246,0.15)' :
                              w.type === 'insurance' ? 'rgba(239,68,68,0.12)' :
                              w.type === 'pool' ? 'rgba(0,201,81,0.12)' : 'rgba(0,0,0,0.08)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                    <rect x="3" y="9" width="18" height="12" rx="2" stroke={
                      w.type === 'treasury' ? '#3B83F6' :
                      w.type === 'insurance' ? '#EF4444' :
                      w.type === 'pool' ? '#00a443' : 'rgba(0,0,0,0.4)'
                    } strokeWidth="1.5"/>
                    <path d="M7 9V7a5 5 0 0110 0v2" stroke={
                      w.type === 'treasury' ? '#3B83F6' :
                      w.type === 'insurance' ? '#EF4444' :
                      w.type === 'pool' ? '#00a443' : 'rgba(0,0,0,0.4)'
                    } strokeWidth="1.4"/>
                  </svg>
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13.5, fontWeight: 500, color: '#183758' }}>{w.label}</div>
                  <code style={{ fontSize: 11.5, color: 'rgba(0,0,0,0.4)', fontFamily: 'var(--font-mono)' }}>{w.address}</code>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 15, fontWeight: 600, color: '#183758', fontVariantNumeric: 'tabular-nums' }}>{fmt$(w.balance)}</div>
                  <div style={{ fontSize: 11.5, color: 'rgba(0,0,0,0.4)' }}>{w.token}</div>
                </div>
                <a
                  href={`https://solscan.io/account/${w.address}`}
                  target="_blank" rel="noopener noreferrer"
                  style={{ fontSize: 11.5, color: '#3B83F6', textDecoration: 'none' }}
                >↗</a>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <SectionHeader label="Multisig Config" />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ padding: '12px 14px', background: '#F8F8F8', borderRadius: 10 }}>
              <div style={{ fontSize: 11.5, color: 'rgba(0,0,0,0.4)', marginBottom: 4 }}>Threshold</div>
              <div style={{ fontSize: 20, fontWeight: 500, color: '#183758' }}>3 of 5</div>
            </div>
            <div style={{ padding: '12px 14px', background: '#F8F8F8', borderRadius: 10 }}>
              <div style={{ fontSize: 11.5, color: 'rgba(0,0,0,0.4)', marginBottom: 4 }}>Multisig Address</div>
              <code style={{ fontSize: 12, fontFamily: 'var(--font-mono)', color: '#3B83F6' }}>mSig…3oF5</code>
            </div>
            <div style={{ padding: '12px 14px', background: '#F8F8F8', borderRadius: 10 }}>
              <div style={{ fontSize: 11.5, color: 'rgba(0,0,0,0.4)', marginBottom: 4 }}>Program Authority</div>
              <code style={{ fontSize: 12, fontFamily: 'var(--font-mono)', color: '#183758' }}>FLTs…PrGm</code>
            </div>
            <Btn variant="outline" style={{ marginTop: 4 }}>View on Solscan ↗</Btn>
          </div>
        </Card>
      </div>
    </div>
  );
}
