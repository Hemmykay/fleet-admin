'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Image from 'next/image';
import { useState } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { ADMIN_TEAM } from '@/lib/loanData';

const NAV_SECTIONS = [
  {
    items: [
      { href: '/dashboard',       label: 'Overview',       icon: 'overview' },
      { href: '/contract-setup',  label: 'Contract Setup', icon: 'contract' },
    ],
  },
  {
    label: 'Loans',
    items: [
      { href: '/loans',           label: 'Active Loans',   icon: 'loans' },
      { href: '/loans/new',       label: 'New Loan',       icon: 'plus' },
      { href: '/pipeline',        label: 'Pipeline',       icon: 'pipeline' },
      { href: '/auctions',        label: 'Defaults & Auctions', icon: 'auction' },
    ],
  },
  {
    label: 'Protocol',
    items: [
      { href: '/liquidity',       label: 'Liquidity',      icon: 'liquidity' },
      { href: '/tokens',          label: 'Token Analytics', icon: 'tokens' },
      { href: '/redemptions',     label: 'QT Redemptions', icon: 'qt' },
      { href: '/scheduled',       label: 'Scheduled',      icon: 'scheduled' },
      { href: '/treasury',        label: 'Treasury',       icon: 'treasury' },
    ],
  },
  {
    label: 'Admin',
    items: [
      { href: '/activity',        label: 'Activity Log',   icon: 'activity' },
      { href: '/team',            label: 'Admin Team',     icon: 'team' },
    ],
  },
];

interface NavItemProps {
  href: string;
  label: string;
  icon: string;
  active: boolean;
}

function shortAddr(addr: string) {
  return addr.length > 10 ? `${addr.slice(0, 4)}…${addr.slice(-4)}` : addr;
}

export default function Navbar() {
  const pathname = usePathname();
  const { publicKey, disconnect } = useWallet();
  const [showDisconnect, setShowDisconnect] = useState(false);
  const isActive = (href: string) => pathname === href || (href !== '/dashboard' && pathname.startsWith(href + '/'));

  const walletStr = publicKey?.toBase58() ?? '';
  const admin = ADMIN_TEAM.find(m => m.pubkey && m.pubkey === walletStr)
    ?? (publicKey ? ADMIN_TEAM[0] : null); // fallback to first admin in demo

  return (
    <aside className="admin-sidebar">
      {/* Logo + title */}
      <div style={{ padding: '20px 18px 14px' }}>
        <Link href="/dashboard" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
          <Image src="/assets/logo-mark.svg" alt="Fleets" width={32} height={22} style={{ flexShrink: 0 }} />
          <div>
            <div style={{ fontSize: 13.5, fontWeight: 700, letterSpacing: '-0.4px', color: '#183758', lineHeight: 1 }}>Fleets</div>
            <div style={{ fontSize: 10, fontWeight: 500, letterSpacing: '1px', color: 'rgba(0,0,0,0.4)', textTransform: 'uppercase', lineHeight: 1.4 }}>Admin Console</div>
          </div>
        </Link>

        {/* Mainnet badge */}
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 5,
          marginTop: 10, padding: '3px 8px', borderRadius: 20,
          background: 'rgba(0,201,81,0.08)', border: '1px solid rgba(0,201,81,0.2)',
        }}>
          <span style={{ width: 5, height: 5, borderRadius: '50%', background: '#00BC1E', flexShrink: 0 }}/>
          <span style={{ fontSize: 10.5, fontWeight: 500, color: '#00a443', letterSpacing: '0.2px' }}>Mainnet · Synced</span>
        </div>
      </div>

      <div style={{ height: 1, background: 'rgba(0,0,0,0.06)', margin: '0 14px' }}/>

      {/* Navigation */}
      <nav style={{ padding: '10px 8px', flex: 1, overflowY: 'auto' }}>
        {NAV_SECTIONS.map((section, si) => (
          <div key={si} style={{ marginBottom: si < NAV_SECTIONS.length - 1 ? 4 : 0 }}>
            {section.label && (
              <div style={{
                fontSize: 9.5, fontWeight: 600, letterSpacing: '1px',
                color: 'rgba(0,0,0,0.3)', textTransform: 'uppercase',
                padding: '12px 12px 4px',
              }}>
                {section.label}
              </div>
            )}
            {section.items.map(item => (
              <NavItem key={item.href} {...item} active={isActive(item.href)} />
            ))}
          </div>
        ))}
      </nav>

      {/* Admin profile */}
      {admin && (
        <div style={{ padding: '8px 8px 16px', position: 'relative' }}>
          <div style={{ height: 1, background: 'rgba(0,0,0,0.06)', marginBottom: 10 }}/>
          <button
            onClick={() => setShowDisconnect(o => !o)}
            style={{
              width: '100%', display: 'flex', alignItems: 'center', gap: 9,
              padding: '8px 10px', borderRadius: 10,
              background: 'rgba(59,131,246,0.06)', border: 0, cursor: 'pointer',
            }}
          >
            <div style={{
              width: 28, height: 28, borderRadius: '50%',
              background: '#183758', flexShrink: 0,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <span style={{ fontSize: 10, fontWeight: 700, color: '#fff' }}>{admin.avatar}</span>
            </div>
            <div style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: '#183758', lineHeight: 1 }}>{admin.name}</div>
              <div style={{ fontSize: 10.5, color: 'rgba(0,0,0,0.4)', marginTop: 2, fontFamily: 'var(--font-mono)' }}>
                {publicKey ? shortAddr(publicKey.toBase58()) : admin.wallet}
              </div>
            </div>
            <svg width="10" height="6" viewBox="0 0 10 6" fill="none">
              <path d="M1 1l4 4 4-4" stroke="rgba(0,0,0,0.3)" strokeWidth="1.4" strokeLinecap="round"/>
            </svg>
          </button>
          {showDisconnect && (
            <div style={{
              position: 'absolute', bottom: 'calc(100% - 4px)', left: 8, right: 8,
              background: '#fff', border: '1px solid rgba(0,0,0,0.1)',
              borderRadius: 12, padding: 6, boxShadow: '0 8px 24px rgba(0,0,0,0.12)', zIndex: 50,
            }}>
              <button
                onClick={() => { disconnect(); setShowDisconnect(false); }}
                style={{
                  width: '100%', padding: '9px 12px', border: 0,
                  background: 'transparent', color: '#EF4444',
                  fontSize: 13, textAlign: 'left', cursor: 'pointer', borderRadius: 8,
                }}
                onMouseOver={e => (e.currentTarget.style.background = '#FEF2F2')}
                onMouseOut={e => (e.currentTarget.style.background = 'transparent')}
              >
                Disconnect Wallet
              </button>
            </div>
          )}
        </div>
      )}
    </aside>
  );
}

function NavItem({ href, label, icon, active }: NavItemProps) {
  return (
    <Link href={href} style={{ textDecoration: 'none', display: 'block' }}>
      <div style={{
        display: 'flex', alignItems: 'center', gap: 8,
        padding: '7px 10px', borderRadius: 8, marginBottom: 1,
        background: active ? 'rgba(24,55,88,0.08)' : 'transparent',
        color: active ? '#183758' : 'rgba(0,0,0,0.5)',
        fontSize: 13, fontWeight: active ? 600 : 400,
        transition: 'background 0.1s, color 0.1s',
      }}>
        <NavIcon name={icon} />
        <span>{label}</span>
        {active && (
          <div style={{ marginLeft: 'auto', width: 4, height: 4, borderRadius: '50%', background: '#3B83F6' }}/>
        )}
      </div>
    </Link>
  );
}

function NavIcon({ name }: { name: string }) {
  const s: React.CSSProperties = { flexShrink: 0 };
  switch (name) {
    case 'overview': return (
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" style={s}>
        <rect x="1" y="1" width="5" height="5" rx="1.2" stroke="currentColor" strokeWidth="1.3"/>
        <rect x="8" y="1" width="5" height="5" rx="1.2" stroke="currentColor" strokeWidth="1.3"/>
        <rect x="1" y="8" width="5" height="5" rx="1.2" stroke="currentColor" strokeWidth="1.3"/>
        <rect x="8" y="8" width="5" height="5" rx="1.2" stroke="currentColor" strokeWidth="1.3"/>
      </svg>
    );
    case 'contract': return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" style={s}>
        <path d="M9 12l2 2 4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M5 5h14a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2z" stroke="currentColor" strokeWidth="1.5"/>
      </svg>
    );
    case 'loans': return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" style={s}>
        <rect x="3" y="6" width="18" height="12" rx="2" stroke="currentColor" strokeWidth="1.5"/>
        <path d="M3 10h18" stroke="currentColor" strokeWidth="1.3"/>
        <circle cx="7" cy="15" r="1.2" fill="currentColor"/>
        <circle cx="17" cy="15" r="1.2" fill="currentColor"/>
      </svg>
    );
    case 'plus': return (
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" style={s}>
        <path d="M7 2v10M2 7h10" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
      </svg>
    );
    case 'pipeline': return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" style={s}>
        <path d="M8 6h13M8 12h13M8 18h13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
        <circle cx="4" cy="6" r="1.5" fill="currentColor"/>
        <circle cx="4" cy="12" r="1.5" fill="currentColor"/>
        <circle cx="4" cy="18" r="1.5" fill="currentColor"/>
      </svg>
    );
    case 'auction': return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" style={s}>
        <path d="M3 17l5-5 4 4 5-6 4 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M3 20h18" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
      </svg>
    );
    case 'liquidity': return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" style={s}>
        <path d="M12 3C12 3 6 9.5 6 14a6 6 0 0012 0c0-4.5-6-11-6-11z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
      </svg>
    );
    case 'tokens': return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" style={s}>
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5"/>
        <path d="M9 12h6M12 9v6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
      </svg>
    );
    case 'qt': return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" style={s}>
        <path d="M4 12h16M4 6h16M4 18h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    );
    case 'scheduled': return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" style={s}>
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5"/>
        <path d="M12 8v4l3 2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
      </svg>
    );
    case 'treasury': return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" style={s}>
        <rect x="3" y="9" width="18" height="12" rx="2" stroke="currentColor" strokeWidth="1.5"/>
        <path d="M7 9V7a5 5 0 0110 0v2" stroke="currentColor" strokeWidth="1.4"/>
        <circle cx="12" cy="15" r="2" stroke="currentColor" strokeWidth="1.3"/>
      </svg>
    );
    case 'activity': return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" style={s}>
        <path d="M2 12h4l3-6 4 12 3-8 2 2h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    );
    case 'team': return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" style={s}>
        <circle cx="9" cy="8" r="3" stroke="currentColor" strokeWidth="1.4"/>
        <path d="M3 20c0-4 3-6 6-6s6 2 6 6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
        <circle cx="17" cy="8" r="2.5" stroke="currentColor" strokeWidth="1.3"/>
        <path d="M21 20c0-3.5-2-5.5-4-5.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
      </svg>
    );
    default: return <span style={{ width: 14, height: 14, display: 'block' }}/>;
  }
}
