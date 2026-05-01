'use client';

import { ADMIN_TEAM } from '@/lib/loanData';
import { MULTISIG_THRESHOLD } from '@/lib/constants';
import { Card, SectionHeader, Btn, useToast } from '@/components/primitives';

export default function TeamPage() {
  const { show: showToast, el: toastEl } = useToast();

  return (
    <div style={{ padding: '32px 40px 64px', maxWidth: 1280 }}>
      {toastEl}
      <div style={{ marginBottom: 28 }}>
        <div style={{ fontSize: 11.5, color: 'rgba(0,0,0,0.4)', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 6 }}>Admin</div>
        <h1 style={{ margin: 0, fontSize: 34, fontWeight: 500, letterSpacing: '-1.2px', color: '#183758', lineHeight: 1 }}>Admin Team</h1>
        <p style={{ margin: '8px 0 0', fontSize: 13.5, color: 'rgba(0,0,0,0.45)' }}>
          Authorized multisig signers — {MULTISIG_THRESHOLD}-of-{ADMIN_TEAM.length} threshold required for on-chain actions.
        </p>
      </div>

      {/* Multisig config */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 24,
        padding: '20px 24px', background: '#183758', borderRadius: 16, marginBottom: 24, flexWrap: 'wrap',
      }}>
        <div>
          <div style={{ fontSize: 11.5, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '0.6px', marginBottom: 4 }}>Multisig Configuration</div>
          <div style={{ fontSize: 22, fontWeight: 500, color: '#fff', letterSpacing: '-0.5px' }}>
            {MULTISIG_THRESHOLD}-of-{ADMIN_TEAM.length} Threshold
          </div>
        </div>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 24 }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 24, fontWeight: 500, color: '#fff' }}>{ADMIN_TEAM.length}</div>
            <div style={{ fontSize: 11.5, color: 'rgba(255,255,255,0.5)' }}>Signers</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 24, fontWeight: 500, color: '#00C951' }}>{MULTISIG_THRESHOLD}</div>
            <div style={{ fontSize: 11.5, color: 'rgba(255,255,255,0.5)' }}>Required</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 13, fontWeight: 500, color: '#3B83F6', fontFamily: 'var(--font-mono)' }}>mSig…3oF5</div>
            <div style={{ fontSize: 11.5, color: 'rgba(255,255,255,0.5)' }}>On-chain</div>
          </div>
        </div>
      </div>

      {/* Team grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
        {ADMIN_TEAM.map(member => (
          <Card key={member.id}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 16 }}>
              <div style={{
                width: 48, height: 48, borderRadius: '50%', background: '#183758',
                display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
              }}>
                <span style={{ fontSize: 16, fontWeight: 700, color: '#fff' }}>{member.avatar}</span>
              </div>
              <div>
                <div style={{ fontSize: 15, fontWeight: 600, color: '#183758', letterSpacing: '-0.3px' }}>{member.name}</div>
                <div style={{ fontSize: 12.5, color: 'rgba(0,0,0,0.45)', marginTop: 2 }}>{member.role}</div>
              </div>
              <div style={{
                marginLeft: 'auto', width: 8, height: 8, borderRadius: '50%', background: '#00BC1E',
              }}/>
            </div>
            <div style={{ padding: '10px 12px', background: '#F8F8F8', borderRadius: 10, marginBottom: 12 }}>
              <div style={{ fontSize: 11, color: 'rgba(0,0,0,0.4)', marginBottom: 4 }}>Wallet</div>
              <code style={{ fontSize: 12.5, fontFamily: 'var(--font-mono)', color: '#183758' }}>{member.wallet}</code>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <span style={{
                flex: 1, textAlign: 'center', fontSize: 11.5, fontWeight: 500,
                padding: '5px 10px', borderRadius: 8,
                background: 'rgba(0,201,81,0.08)', color: '#00a443',
                border: '1px solid rgba(0,201,81,0.15)',
              }}>
                ✓ Signer Active
              </span>
              <button
                onClick={() => showToast(`Viewing ${member.name} on-chain`, 'success')}
                style={{
                  padding: '5px 10px', borderRadius: 8,
                  border: '1px solid rgba(0,0,0,0.1)', background: '#fff',
                  fontSize: 11.5, color: '#3B83F6', cursor: 'pointer',
                }}
              >
                ↗
              </button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
