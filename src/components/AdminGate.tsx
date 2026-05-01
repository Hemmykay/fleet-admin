'use client';

import { ReactNode } from 'react';
import Image from 'next/image';
import { useWallet } from '@solana/wallet-adapter-react';
import { useWalletModal } from '@solana/wallet-adapter-react-ui';
import { ADMIN_TEAM } from '@/lib/loanData';

interface AdminGateProps { children: ReactNode; }

function shortAddr(addr: string) {
  return `${addr.slice(0, 4)}…${addr.slice(-4)}`;
}

export default function AdminGate({ children }: AdminGateProps) {
  const { connected, publicKey, disconnect } = useWallet();
  const { setVisible } = useWalletModal();

  if (!connected || !publicKey) {
    return <WalletLoginScreen onConnect={() => setVisible(true)} />;
  }

  const walletStr = publicKey.toBase58();
  const admin = ADMIN_TEAM.find(m =>
    m.pubkey && m.pubkey === walletStr
  ) ?? null;

  return <>{children}</>;
}

function WalletLoginScreen({ onConnect }: { onConnect: () => void }) {
  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: '#F7F8FA', padding: 24,
    }}>
      <div style={{
        background: '#fff', border: '1px solid rgba(0,0,0,0.07)', borderRadius: 28,
        padding: '48px 44px', maxWidth: 420, width: '100%',
        boxShadow: '0 8px 40px rgba(0,0,0,0.08)',
      }}>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, marginBottom: 36 }}>
          <Image src="/assets/logo-mark.svg" alt="Fleets" width={44} height={30} />
          <div>
            <div style={{ fontSize: 20, fontWeight: 700, letterSpacing: '-0.6px', color: '#183758', lineHeight: 1 }}>Fleets</div>
            <div style={{ fontSize: 10.5, fontWeight: 500, letterSpacing: '1.2px', color: 'rgba(0,0,0,0.35)', textTransform: 'uppercase', lineHeight: 1.5 }}>Admin Console</div>
          </div>
        </div>

        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ fontSize: 22, fontWeight: 500, color: '#183758', letterSpacing: '-0.5px', marginBottom: 8 }}>
            Connect your wallet
          </div>
          <div style={{ fontSize: 13.5, color: 'rgba(0,0,0,0.45)', lineHeight: 1.6 }}>
            Connect with an authorized admin wallet to access the protocol management console.
          </div>
        </div>

        {/* Authorized signers preview */}
        <div style={{
          background: '#F7F8FA', border: '1px solid rgba(0,0,0,0.07)',
          borderRadius: 16, padding: '14px 16px', marginBottom: 28,
        }}>
          <div style={{ fontSize: 11, fontWeight: 600, color: 'rgba(0,0,0,0.35)', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 12 }}>
            Authorized Signers · 3-of-5
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {ADMIN_TEAM.map(member => (
              <div key={member.id} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{
                  width: 28, height: 28, borderRadius: '50%',
                  background: '#E8EDF3',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                }}>
                  <span style={{ fontSize: 10, fontWeight: 700, color: '#183758' }}>{member.avatar}</span>
                </div>
                <div style={{ flex: 1 }}>
                  <span style={{ fontSize: 13, fontWeight: 500, color: '#183758' }}>{member.name}</span>
                  <span style={{ fontSize: 11.5, color: 'rgba(0,0,0,0.35)', marginLeft: 6 }}>{member.role}</span>
                </div>
                <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#00BC1E' }}/>
              </div>
            ))}
          </div>
        </div>

        {/* Connect button */}
        <button
          onClick={onConnect}
          style={{
            width: '100%', padding: '14px 20px',
            background: '#183758', color: '#fff',
            border: 0, borderRadius: 12,
            fontSize: 14.5, fontWeight: 600, cursor: 'pointer',
            letterSpacing: '-0.2px', transition: 'background 0.15s',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
          }}
          onMouseOver={e => (e.currentTarget.style.background = '#1e4a74')}
          onMouseOut={e => (e.currentTarget.style.background = '#183758')}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <rect x="2" y="6" width="20" height="14" rx="3" stroke="white" strokeWidth="1.6"/>
            <path d="M16 13a1 1 0 110 2 1 1 0 010-2z" fill="white"/>
            <path d="M2 10h20" stroke="white" strokeWidth="1.5"/>
          </svg>
          Connect Wallet
        </button>

        <div style={{ textAlign: 'center', fontSize: 11.5, color: 'rgba(0,0,0,0.3)', marginTop: 16 }}>
          Phantom · Solflare · Ledger · and more
        </div>
      </div>
    </div>
  );
}
