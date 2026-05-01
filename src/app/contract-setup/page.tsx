'use client';

import { useState, useRef } from 'react';
import { CONTRACT_SETUP_STEPS, MULTISIG_THRESHOLD } from '@/lib/constants';
import { Card, SectionHeader, Btn, useToast } from '@/components/primitives';

type StepStatus = 'pending' | 'active' | 'done';

interface StepState {
  status: StepStatus;
  txSig?: string;
  confirmedAt?: Date;
}

const INITIAL_STEPS: StepState[] = CONTRACT_SETUP_STEPS.map((_, i) => ({
  status: i === 0 ? 'active' : 'pending',
}));

// ── Tooltip ───────────────────────────────────────────────
function Tooltip({ text, label }: { text: string; label?: string }) {
  const [visible, setVisible] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);
  return (
    <span
      ref={ref}
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
      style={{ display: 'inline-flex', alignItems: 'center', marginLeft: 6, position: 'relative', cursor: 'help', flexShrink: 0 }}
    >
      {/* Info icon */}
      <span style={{
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        width: 15, height: 15, borderRadius: '50%',
        border: '1.5px solid rgba(0,0,0,0.2)', color: 'rgba(0,0,0,0.35)',
        transition: 'border-color 0.15s, color 0.15s',
      }}>
        <svg width="8" height="8" viewBox="0 0 8 8" fill="none">
          <path d="M4 3.5v3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
          <circle cx="4" cy="2" r="0.65" fill="currentColor"/>
        </svg>
      </span>

      {visible && (
        <span style={{
          position: 'absolute',
          bottom: 'calc(100% + 10px)',
          left: '50%',
          transform: 'translateX(-50%)',
          width: 320,
          background: '#192d44',
          borderRadius: 12,
          padding: '14px 16px',
          zIndex: 9999,
          boxShadow: '0 8px 32px rgba(0,0,0,0.28), 0 2px 8px rgba(0,0,0,0.18)',
          pointerEvents: 'none',
        }}>
          {/* Optional label heading */}
          {label && (
            <div style={{
              fontSize: 10.5, fontWeight: 700, letterSpacing: '0.8px',
              textTransform: 'uppercase', color: 'rgba(255,255,255,0.4)',
              marginBottom: 6, paddingBottom: 6,
              borderBottom: '1px solid rgba(255,255,255,0.08)',
            }}>
              {label}
            </div>
          )}
          <span style={{
            fontSize: 12.5, lineHeight: 1.7, color: 'rgba(255,255,255,0.88)',
            display: 'block', whiteSpace: 'normal',
          }}>
            {text}
          </span>
          {/* Caret */}
          <span style={{
            position: 'absolute', top: '100%', left: '50%',
            transform: 'translateX(-50%)',
            borderWidth: '6px 6px 0',
            borderStyle: 'solid',
            borderColor: '#192d44 transparent transparent',
          }}/>
        </span>
      )}
    </span>
  );
}

// ── FormField ─────────────────────────────────────────────
function FormField({
  label, tooltip, placeholder, value, onChange,
  suffix, mono = false, hint, bps = false,
}: {
  label: string; tooltip: string; placeholder?: string;
  value: string; onChange: (v: string) => void;
  suffix?: string; mono?: boolean; hint?: string; bps?: boolean;
}) {
  const [focused, setFocused] = useState(false);
  const bpsHint = bps && value !== '' && !isNaN(Number(value)) && Number(value) >= 0
    ? `${value} bps = ${(Number(value) / 100).toFixed(2)}%`
    : undefined;

  return (
    <div>
      <label style={{
        display: 'flex', alignItems: 'center', marginBottom: 5,
        fontSize: 11.5, fontWeight: 600, color: 'rgba(0,0,0,0.5)',
        textTransform: 'uppercase', letterSpacing: '0.5px',
      }}>
        {label}
        <Tooltip text={tooltip} label={label} />
      </label>
      <div style={{ position: 'relative' }}>
        <input
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={{
            width: '100%', padding: suffix ? '8px 44px 8px 12px' : '8px 12px',
            borderRadius: 8, boxSizing: 'border-box',
            border: focused ? '1.5px solid #3B83F6' : '1.5px solid rgba(0,0,0,0.1)',
            background: '#fff', fontSize: 13,
            fontFamily: mono ? 'var(--font-mono)' : 'inherit',
            color: '#183758', outline: 'none', transition: 'border-color 0.15s',
          }}
        />
        {suffix && (
          <span style={{
            position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)',
            fontSize: 11.5, color: 'rgba(0,0,0,0.35)', fontWeight: 500,
          }}>{suffix}</span>
        )}
      </div>
      {bpsHint && (
        <div style={{ fontSize: 11, color: '#3B83F6', marginTop: 3, fontVariantNumeric: 'tabular-nums' }}>
          {bpsHint}
        </div>
      )}
      {hint && <div style={{ fontSize: 11, color: 'rgba(0,0,0,0.35)', marginTop: 3 }}>{hint}</div>}
    </div>
  );
}

// ── Pool numeric fields (all bps) ─────────────────────────
const POOL_BPS_FIELDS: Array<{
  key: string; label: string; tooltip: string; placeholder: string;
  default: string; suffix?: string;
}> = [
  {
    key: 'full_cap_bps', label: 'Full Cap', default: '1000',
    placeholder: '1000',
    tooltip: 'Maximum APY that can be allocated to FYC holders, in basis points. This caps FYC yield at full pool deployment. Example: 1 000 bps = 10% — even at 100% loan deployment, FYC APY will not exceed 10%. Lower values protect yield stability; higher values allow more yield pass-through when loans perform well.',
  },
  {
    key: 'protocol_fee_bps', label: 'Protocol Fee', default: '1000',
    placeholder: '1000',
    tooltip: 'Protocol treasury fee in basis points, taken from ALL yield generated — both on-chain USYC appreciation and loan interest repayments. 1 000 bps = 10%. Combined with the insurance fee, the total must not exceed 1 500 bps (15%). Not charged to borrowers.',
  },
  {
    key: 'insurance_fee_bps', label: 'Insurance Fee', default: '500',
    placeholder: '500',
    tooltip: 'Insurance fund fee in basis points, taken from ALL yield generated — both on-chain USYC appreciation and loan interest. 500 bps = 5%. Combined with the protocol fee, max is 1 500 bps (15%). The insurance fund covers loan default losses that exceed what FFC tranche holders can absorb, protecting FYC holders.',
  },
  {
    key: 'min_peg_bps', label: 'Min NAV Peg', default: '9950',
    placeholder: '9950',
    tooltip: 'Minimum acceptable NAV-per-share ratio in basis points. If the FYC price falls below this threshold, the protocol pauses new deposits and activates the insurance mechanism. 9 950 bps = 99.50% (i.e., FYC must remain within $0.50 of its $1.00 target peg).',
  },
  {
    key: 'insurance_floor_bps', label: 'Insurance Floor', default: '2000',
    placeholder: '2000',
    tooltip: 'Minimum insurance fund coverage ratio in basis points, relative to total outstanding principal. The insurance fund is the last line of defense — it covers default losses that exceed the FFC junior tranche capacity. If it falls below this floor, the protocol pauses new originations until the fund is recapitalized. 2 000 bps = 20%.',
  },
  {
    key: 'standard_redemption_fee_bps', label: 'Std Redemption Fee', default: '50',
    placeholder: '50',
    tooltip: 'Fee charged on standard (retail) redemptions, in basis points of the redeemed USDC amount. Applied before sending USDC to the investor. 50 bps = 0.50%. Revenue flows to the protocol_fee_recipient wallet. Must be ≤ max_standard_redemption_fee_bps.',
  },
  {
    key: 'accelerated_redemption_fee_bps', label: 'Accelerated Redemption Fee', default: '100',
    placeholder: '100',
    tooltip: 'Fee for accelerated (QT / institutional) redemptions that bypass the standard queue. In basis points of the redeemed amount. 100 bps = 1.00%. Higher than standard fee because the user skips the epoch queue. Must be ≤ max_accelerated_redemption_fee_bps.',
  },
  {
    key: 'max_standard_redemption_fee_bps', label: 'Max Std Redemption Fee Cap', default: '200',
    placeholder: '200',
    tooltip: 'On-chain hard cap on the standard redemption fee, in basis points. The admin can update the fee via set_redemption_fees only up to this ceiling. Prevents admin from raising retail exit fees above this level without redeploying the contract. Must be ≤ 10 000 bps.',
  },
  {
    key: 'max_accelerated_redemption_fee_bps', label: 'Max Accelerated Redemption Fee Cap', default: '500',
    placeholder: '500',
    tooltip: 'On-chain hard cap on the accelerated (QT) redemption fee, in basis points. Admin may adjust the fee upward only to this ceiling. Provides investor protection by bounding the maximum exit cost. Must be ≤ 10 000 bps.',
  },
];

const POOL_TIME_FIELDS: Array<{
  key: string; label: string; tooltip: string; placeholder: string;
  default: string; suffix?: string;
}> = [
  {
    key: 'epoch_interval_secs', label: 'Epoch Duration', default: '86400',
    placeholder: '86400', suffix: 'sec',
    tooltip: 'Length of each redemption epoch in seconds. Standard redemption requests are processed once per epoch. 86 400 sec = 1 day. Shorter epochs improve liquidity but increase operational overhead for the keeper. Must be > 0.',
  },
];

const ACCOUNT_FIELDS: Array<{
  key: string; label: string; tooltip: string; placeholder: string; hint?: string;
}> = [
  {
    key: 'deposit_token_mint', label: 'Deposit Token Mint (USDC)', placeholder: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
    hint: 'Mainnet USDC: EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
    tooltip: 'SPL token mint address for the deposit asset. This is the token investors deposit to provide liquidity and the token borrowers receive. On Solana mainnet, USDC mint is EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v.',
  },
  {
    key: 'base_yield_token_mint', label: 'Base Yield Token Mint (USYC)', placeholder: 'USYC mint address',
    hint: 'The yield-bearing reserve asset (e.g., Hashnote USYC)',
    tooltip: 'SPL token mint for the on-chain yield-bearing reserve asset. Idle USDC in the pool is swapped into this token via Jupiter. Its price appreciation generates gross yield that is then split: 85% to investors (NET_YIELD_BPS = 8 500) and 15% to the protocol/insurance fund.',
  },
  {
    key: 'deposit_token_oracle', label: 'Deposit Token Oracle (USDC)', placeholder: 'Pyth PriceUpdateV2 account address',
    hint: 'Pyth Network PriceUpdateV2 account for USDC/USD',
    tooltip: 'Pyth Network PriceUpdateV2 account address for the deposit asset price feed (USDC/USD). Used to verify NAV calculations and validate deposit amounts. The program checks the oracle discriminator and freshness on every relevant instruction.',
  },
  {
    key: 'base_yield_token_oracle', label: 'Base Yield Token Oracle (USYC)', placeholder: 'Pyth PriceUpdateV2 account address',
    hint: 'Pyth Network PriceUpdateV2 account for USYC/USD',
    tooltip: 'Pyth Network PriceUpdateV2 account for the yield token price (USYC/USD). The program reads this oracle on every yield epoch to compute gross yield (price delta × c_tokens). This oracle is also validated at pool initialization to set the base price reference.',
  },
];

const DEFAULT_POOL = Object.fromEntries([
  ...POOL_BPS_FIELDS,
  ...POOL_TIME_FIELDS,
  ...ACCOUNT_FIELDS.map(f => ({ ...f, default: '' })),
].map(f => [f.key, f.default ?? ''])) as Record<string, string>;

// ── Tranche fields ────────────────────────────────────────
const TRANCHE_META_FIELDS: Record<'fyc' | 'ffc', Array<{
  key: string; label: string; tooltip: string; placeholder: string;
  hint?: string; mono?: boolean;
}>> = {
  fyc: [
    {
      key: 'genesis_deposit_token', label: 'Genesis Seed Amount', placeholder: '1000000',
      hint: 'In USDC base units (6 decimals). 1 000 000 = 1.00 USDC',
      tooltip: 'Initial USDC amount (in base units, 6 decimals) that the protocol team deposits to bootstrap the FYC tranche. Must be > 0. This amount is minted as FYC tokens to the protocol_wallet, establishing the starting conservative price at 1.000 000 (PRECISION constant). Example: 1 000 000 = 1 USDC seed.',
    },
    {
      key: 'name', label: 'Token Name', placeholder: 'Fleets Yield Coin',
      tooltip: 'Human-readable name for the FYC SPL token, stored in on-chain Metaplex metadata. Displayed in wallets and block explorers. Suggested: "Fleets Yield Coin".',
    },
    {
      key: 'symbol', label: 'Token Symbol', placeholder: 'FYC',
      tooltip: 'Ticker symbol for the FYC token, stored in Metaplex metadata. Max 10 characters. Suggested: "FYC". Displayed in DEXs and wallets alongside the token name.',
    },
    {
      key: 'uri', label: 'Metadata URI', placeholder: 'https://arweave.net/...',
      tooltip: 'URL to the off-chain JSON metadata file following the Metaplex standard. Should contain the token logo, description, and external links. Host on Arweave or IPFS for permanence. The URI is stored in the Metaplex Metadata account on-chain.',
    },
    {
      key: 'protocol_wallet', label: 'Protocol Fee Wallet', placeholder: 'Solana base58 pubkey', mono: true,
      hint: 'Receives 2/3 of fee tokens minted each yield epoch',
      tooltip: 'Wallet pubkey that accumulates FYC tokens representing the protocol\'s fee claim. Each yield epoch, 2/3 of the minted fee tokens are credited to this wallet\'s balance in the TrancheState. The wallet can redeem these tokens via the standard redemption flow. Typically the Fleets treasury multisig.',
    },
    {
      key: 'insurance_wallet', label: 'Insurance Fee Wallet', placeholder: 'Solana base58 pubkey', mono: true,
      hint: 'Receives 1/3 of fee tokens minted each yield epoch',
      tooltip: 'Wallet pubkey that accumulates FYC tokens representing the insurance fund\'s fee claim. Each yield epoch, 1/3 of minted fee tokens are credited here. Acts as the first-loss capital buffer before FFC holders are impacted by loan defaults.',
    },
  ],
  ffc: [
    {
      key: 'genesis_deposit_token', label: 'Genesis Seed Amount', placeholder: '1000000',
      hint: 'In USDC base units (6 decimals). 1 000 000 = 1.00 USDC',
      tooltip: 'Initial USDC amount (in base units, 6 decimals) to bootstrap the FFC junior tranche. Must be > 0. Minted as FFC tokens to the protocol_wallet. The FFC tranche acts as a first-loss buffer — FFC holders absorb losses before FYC holders, but earn higher APY from protocol fee revenue.',
    },
    {
      key: 'name', label: 'Token Name', placeholder: 'Fleets FiLo Coin',
      tooltip: 'Human-readable name for the FFC SPL token. "FiLo" = First-Loss Coin. Stored in Metaplex metadata and displayed in wallets and block explorers. Suggested: "Fleets FiLo Coin".',
    },
    {
      key: 'symbol', label: 'Token Symbol', placeholder: 'FFC',
      tooltip: 'Ticker symbol for the FFC token. Max 10 characters. Suggested: "FFC". The junior tranche token with higher yield and higher risk than FYC.',
    },
    {
      key: 'uri', label: 'Metadata URI', placeholder: 'https://arweave.net/...',
      tooltip: 'URL to the off-chain JSON metadata file (Metaplex standard) for the FFC token. Include logo, description, and risk disclosure. Host on Arweave or IPFS for permanence.',
    },
    {
      key: 'protocol_wallet', label: 'Protocol Fee Wallet', placeholder: 'Solana base58 pubkey', mono: true,
      hint: 'Same wallet as FYC protocol_wallet (shared fee recipient)',
      tooltip: 'Protocol wallet for the FFC tranche. Stored in TrancheState.protocol_wallet. For FFC, fee minting is less significant than FYC (fees are primarily minted into FYC), but this wallet must be specified for the account constraint. Typically the same as the FYC protocol_wallet.',
    },
    {
      key: 'insurance_wallet', label: 'Insurance Fee Wallet', placeholder: 'Solana base58 pubkey', mono: true,
      hint: 'Same wallet as FYC insurance_wallet (shared)',
      tooltip: 'Insurance wallet for the FFC tranche. Stored in TrancheState.insurance_wallet. Typically the same as the FYC insurance_wallet. This wallet provides the first-loss capital backing for the FFC tranche.',
    },
  ],
};

const DEFAULT_TRANCHE = {
  genesis_deposit_token: '', name: '', symbol: '', uri: '', protocol_wallet: '', insurance_wallet: '',
};

export default function ContractSetupPage() {
  const [steps, setSteps] = useState<StepState[]>(INITIAL_STEPS);
  const [poolForm, setPoolForm] = useState<Record<string, string>>(DEFAULT_POOL);
  const [fycForm, setFycForm] = useState<Record<string, string>>({ ...DEFAULT_TRANCHE });
  const [ffcForm, setFfcForm] = useState<Record<string, string>>({ ...DEFAULT_TRANCHE });
  const [executing, setExecuting] = useState(false);
  const { show: showToast, el: toastEl } = useToast();

  const currentStep = steps.findIndex(s => s.status === 'active');
  const allDone = steps.every(s => s.status === 'done');
  const doneCount = steps.filter(s => s.status === 'done').length;

  async function executeStep(idx: number) {
    setExecuting(true);
    await new Promise(r => setTimeout(r, 1800));
    const sig = `${Math.random().toString(36).slice(2, 8)}…${Math.random().toString(36).slice(2, 6)}`;
    setSteps(prev => {
      const next = [...prev];
      next[idx] = { status: 'done', txSig: sig, confirmedAt: new Date() };
      if (idx + 1 < next.length) next[idx + 1] = { ...next[idx + 1], status: 'active' };
      return next;
    });
    setExecuting(false);
    showToast(`${CONTRACT_SETUP_STEPS[idx].label} confirmed on-chain`, 'success');
  }

  return (
    <div style={{ padding: '32px 40px 64px', maxWidth: 1280 }}>
      {toastEl}

      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <div style={{ fontSize: 11.5, color: 'rgba(0,0,0,0.4)', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 6 }}>
          On-chain Initialization
        </div>
        <h1 style={{ margin: '0 0 8px', fontSize: 34, fontWeight: 500, letterSpacing: '-1.2px', color: '#183758', lineHeight: 1 }}>
          Contract Setup
        </h1>
        <p style={{ margin: 0, fontSize: 13.5, color: 'rgba(0,0,0,0.45)' }}>
          Execute the 5 on-chain initialization transactions to bootstrap the Fleets protocol. Each step requires {MULTISIG_THRESHOLD}-of-5 multisig approval.
        </p>
      </div>

      {allDone && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: 12,
          padding: '16px 20px', background: '#F0FFF5',
          border: '1px solid rgba(0,201,81,0.25)', borderRadius: 14, marginBottom: 24,
        }}>
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <circle cx="10" cy="10" r="9" fill="rgba(0,201,81,0.15)"/>
            <path d="M6 10.5l3 3L14 7" stroke="#00C951" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <div>
            <div style={{ fontSize: 13.5, fontWeight: 600, color: '#00a443' }}>Protocol Initialized</div>
            <div style={{ fontSize: 12.5, color: 'rgba(0,0,0,0.5)' }}>All 5 on-chain steps completed. The Fleets FFLP is live on Mainnet.</div>
          </div>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 284px', gap: 24, alignItems: 'start' }}>
        {/* Steps */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {CONTRACT_SETUP_STEPS.map((step, i) => {
            const state = steps[i];
            const isActive = state.status === 'active';
            const isDone = state.status === 'done';
            const isPending = state.status === 'pending';

            return (
              <Card key={step.id} style={{
                borderColor: isActive ? 'rgba(59,131,246,0.3)' : isDone ? 'rgba(0,201,81,0.2)' : undefined,
                background: isActive ? 'rgba(59,131,246,0.015)' : undefined,
                opacity: isPending ? 0.65 : 1,
              }}>
                <div style={{ display: 'flex', gap: 16 }}>
                  {/* Circle */}
                  <div style={{ flexShrink: 0, marginTop: 2 }}>
                    <div style={{
                      width: 34, height: 34, borderRadius: '50%',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      background: isDone ? 'rgba(0,201,81,0.12)' : isActive ? '#183758' : '#F0F0F0',
                      border: isActive ? 'none' : isDone ? '1.5px solid rgba(0,201,81,0.3)' : '1.5px solid rgba(0,0,0,0.1)',
                    }}>
                      {isDone ? (
                        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                          <path d="M3 7l3 3 5-6" stroke="#00C951" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      ) : (
                        <span style={{ fontSize: 13, fontWeight: 600, color: isActive ? '#fff' : 'rgba(0,0,0,0.3)' }}>
                          {step.id}
                        </span>
                      )}
                    </div>
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4, flexWrap: 'wrap' }}>
                      <div style={{ fontSize: 15, fontWeight: 600, color: isPending ? 'rgba(0,0,0,0.4)' : '#183758', letterSpacing: '-0.3px' }}>
                        {step.label}
                      </div>
                      <code style={{
                        fontSize: 11.5, color: isActive ? '#3B83F6' : 'rgba(0,0,0,0.35)',
                        background: isActive ? 'rgba(59,131,246,0.08)' : 'rgba(0,0,0,0.04)',
                        padding: '2px 8px', borderRadius: 5, fontFamily: 'var(--font-mono)',
                      }}>
                        {step.fn}
                      </code>
                    </div>
                    <p style={{ fontSize: 13, color: 'rgba(0,0,0,0.5)', margin: '0', lineHeight: 1.5 }}>
                      {step.description}
                    </p>

                    {isActive && i === 0 && <InitContractForm />}
                    {isActive && i === 1 && (
                      <PoolConfigForm
                        poolForm={poolForm}
                        onChange={(k, v) => setPoolForm(f => ({ ...f, [k]: v }))}
                      />
                    )}
                    {isActive && i === 2 && (
                      <TrancheForm
                        tranche="fyc"
                        form={fycForm}
                        onChange={(k, v) => setFycForm(f => ({ ...f, [k]: v }))}
                      />
                    )}
                    {isActive && i === 3 && (
                      <TrancheForm
                        tranche="ffc"
                        form={ffcForm}
                        onChange={(k, v) => setFfcForm(f => ({ ...f, [k]: v }))}
                      />
                    )}
                    {isActive && i === 4 && <FinalizePanel />}

                    {isActive && (
                      <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginTop: 20 }}>
                        <Btn variant="primary" onClick={() => executeStep(i)} loading={executing}>
                          Execute {step.fn}
                        </Btn>
                        <span style={{ fontSize: 12, color: 'rgba(0,0,0,0.35)' }}>
                          {MULTISIG_THRESHOLD}-of-5 multisig approval required
                        </span>
                      </div>
                    )}

                    {isDone && state.txSig && (
                      <div style={{
                        display: 'flex', alignItems: 'center', gap: 8,
                        padding: '8px 12px', background: '#F0FFF5',
                        border: '1px solid rgba(0,201,81,0.15)', borderRadius: 8, marginTop: 12,
                      }}>
                        <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                          <circle cx="6" cy="6" r="5" fill="rgba(0,201,81,0.15)"/>
                          <path d="M3.5 6l2 2 3-4" stroke="#00C951" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                        <span style={{ fontSize: 12, color: '#00a443', fontWeight: 500 }}>Confirmed</span>
                        <a
                          href={`https://solscan.io/tx/${state.txSig}`}
                          target="_blank" rel="noopener noreferrer"
                          style={{ fontSize: 11.5, color: '#3B83F6', textDecoration: 'none', fontFamily: 'var(--font-mono)', marginLeft: 4 }}
                        >
                          {state.txSig} ↗
                        </a>
                        <span style={{ fontSize: 11.5, color: 'rgba(0,0,0,0.3)', marginLeft: 'auto' }}>
                          {state.confirmedAt?.toLocaleTimeString()}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        {/* Right panel */}
        <div style={{ position: 'sticky', top: 24 }}>
          <Card>
            <SectionHeader label="On-chain State" />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[
                { label: 'Program ID', value: 'H8p4…WNGg' },
                { label: 'Multisig', value: 'mSig…3oF5' },
                { label: 'Network', value: 'Mainnet Beta' },
              ].map(r => (
                <div key={r.label} style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  padding: '9px 12px', background: '#F8F8F8', borderRadius: 9,
                }}>
                  <span style={{ fontSize: 12, color: 'rgba(0,0,0,0.45)' }}>{r.label}</span>
                  <code style={{ fontSize: 11.5, color: '#183758', fontFamily: 'var(--font-mono)' }}>{r.value}</code>
                </div>
              ))}

              <div style={{ height: 1, background: 'rgba(0,0,0,0.07)', margin: '4px 0' }}/>

              {CONTRACT_SETUP_STEPS.map((s, i) => {
                const st = steps[i];
                return (
                  <div key={s.id} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{
                      width: 20, height: 20, borderRadius: '50%', flexShrink: 0,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      background: st.status === 'done' ? 'rgba(0,201,81,0.15)' :
                                  st.status === 'active' ? '#183758' : '#F0F0F0',
                    }}>
                      {st.status === 'done' ? (
                        <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                          <path d="M2 5l2.5 2.5L8 3" stroke="#00C951" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      ) : (
                        <span style={{ fontSize: 9, fontWeight: 700, color: st.status === 'active' ? '#fff' : 'rgba(0,0,0,0.3)' }}>{s.id}</span>
                      )}
                    </div>
                    <span style={{
                      fontSize: 12.5, flex: 1,
                      color: st.status === 'done' ? '#00a443' : st.status === 'active' ? '#183758' : 'rgba(0,0,0,0.35)',
                      fontWeight: st.status === 'active' ? 600 : 400,
                    }}>{s.label}</span>
                    {st.status === 'active' && <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#3B83F6', flexShrink: 0 }}/>}
                  </div>
                );
              })}

              <div style={{ height: 1, background: 'rgba(0,0,0,0.07)', margin: '4px 0' }}/>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 11.5, color: 'rgba(0,0,0,0.4)' }}>
                  <span>Progress</span>
                  <span>{doneCount}/{CONTRACT_SETUP_STEPS.length} steps</span>
                </div>
                <div style={{ height: 6, background: '#F0F0F0', borderRadius: 99, overflow: 'hidden' }}>
                  <div style={{
                    height: '100%',
                    width: `${(doneCount / CONTRACT_SETUP_STEPS.length) * 100}%`,
                    background: allDone ? '#00C951' : '#3B83F6',
                    borderRadius: 99, transition: 'width 0.5s ease',
                  }}/>
                </div>
              </div>

              {allDone && (
                <div style={{ padding: '12px 14px', background: '#F0FFF5', border: '1px solid rgba(0,201,81,0.2)', borderRadius: 10, marginTop: 4 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: '#00a443', marginBottom: 2 }}>Protocol Live</div>
                  <div style={{ fontSize: 11.5, color: 'rgba(0,0,0,0.5)' }}>FFLP pool active · Accepting deposits</div>
                </div>
              )}

              {/* Fee model reference */}
              <div style={{ height: 1, background: 'rgba(0,0,0,0.07)', margin: '4px 0' }}/>
              <div style={{ fontSize: 11.5, color: 'rgba(0,0,0,0.45)', lineHeight: 1.6 }}>
                <div style={{ fontWeight: 600, color: 'rgba(0,0,0,0.5)', marginBottom: 4 }}>Protocol Constants</div>
                {[
                  { k: 'NET_YIELD_BPS', v: '8 500 (85%)' },
                  { k: 'FEE_LIABILITY_BPS', v: '1 500 (15%)' },
                  { k: 'MAX_COMBINED_FEE', v: '1 500 bps' },
                  { k: 'LOAN_ALLOCATION', v: '8 000 bps (80%)' },
                  { k: 'FYC_LOCK', v: '30 days' },
                  { k: 'FFC_LOCK', v: '90 days' },
                ].map(r => (
                  <div key={r.k} style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginBottom: 2 }}>
                    <code style={{ fontSize: 10.5, color: '#3B83F6' }}>{r.k}</code>
                    <span style={{ fontSize: 10.5 }}>{r.v}</span>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

// ── Step 1: initialize_contract ───────────────────────────
function InitContractForm() {
  return (
    <div style={{ marginTop: 16, padding: '16px 18px', background: 'rgba(59,131,246,0.04)', border: '1px solid rgba(59,131,246,0.12)', borderRadius: 12 }}>
      <div style={{ fontSize: 12, fontWeight: 600, color: 'rgba(0,0,0,0.45)', textTransform: 'uppercase', letterSpacing: '0.6px', marginBottom: 10 }}>
        What this transaction does
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {[
          'Creates the singleton ProtocolConfig PDA at seeds [b"config"] — can only be called once.',
          'The connected wallet (your signing key) becomes the super_admin — the only key authorized to call initialize_pool.',
          'No configurable parameters. The transaction is signed by your wallet; no additional inputs are required.',
        ].map((t, i) => (
          <div key={i} style={{ display: 'flex', gap: 10 }}>
            <span style={{ width: 18, height: 18, borderRadius: '50%', background: '#183758', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 1 }}>
              <span style={{ fontSize: 9, fontWeight: 700, color: '#fff' }}>{i + 1}</span>
            </span>
            <span style={{ fontSize: 13, color: 'rgba(0,0,0,0.65)', lineHeight: 1.5 }}>{t}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Step 2: initialize_pool ───────────────────────────────
function PoolConfigForm({
  poolForm, onChange,
}: {
  poolForm: Record<string, string>;
  onChange: (k: string, v: string) => void;
}) {
  const [admin, setAdmin] = useState('');

  return (
    <div style={{ marginTop: 16, padding: '18px 18px', background: '#F8F8F8', borderRadius: 12 }}>
      {/* Admin pubkey */}
      <div style={{ marginBottom: 18 }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: 'rgba(0,0,0,0.45)', textTransform: 'uppercase', letterSpacing: '0.6px', marginBottom: 12 }}>
          Pool Admin
        </div>
        <FormField
          label="Admin Pubkey"
          tooltip="Solana wallet address that acts as the pool admin. Can originate loans, flag defaults, process redemptions, and set paused state. Distinct from the super_admin — can be the 3-of-5 multisig PDA or a hot wallet used by the operations team."
          placeholder="Solana base58 pubkey"
          value={admin}
          onChange={setAdmin}
          mono
          hint="Ops wallet or multisig — separate from the super_admin signing key"
        />
      </div>

      <div style={{ height: 1, background: 'rgba(0,0,0,0.08)', marginBottom: 16 }}/>

      {/* Yield fee info banner */}
      <div style={{
        padding: '10px 14px', marginBottom: 16,
        background: 'rgba(59,131,246,0.05)', border: '1px solid rgba(59,131,246,0.15)', borderRadius: 10,
      }}>
        <div style={{ fontSize: 12, color: '#183758', lineHeight: 1.5 }}>
          <strong>Fee model:</strong> Protocol and insurance fees are extracted from on-chain yield generated by the USYC reserve — they are <em>not</em> charged to borrowers or deducted from loan principal. Total fee = 15% of gross yield (NET_YIELD_BPS = 8 500). Fee split: 2/3 protocol, 1/3 insurance.
        </div>
      </div>

      {/* BPS parameters */}
      <div style={{ fontSize: 12, fontWeight: 600, color: 'rgba(0,0,0,0.45)', textTransform: 'uppercase', letterSpacing: '0.6px', marginBottom: 12 }}>
        Pool Parameters <span style={{ fontSize: 10, fontWeight: 400, textTransform: 'none', letterSpacing: 0, color: 'rgba(0,0,0,0.3)' }}>— all rate fields in basis points (bps), 100 bps = 1%</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 20 }}>
        {POOL_BPS_FIELDS.map(f => (
          <FormField
            key={f.key}
            label={f.label}
            tooltip={f.tooltip}
            placeholder={f.placeholder}
            value={poolForm[f.key] ?? ''}
            onChange={v => onChange(f.key, v)}
            suffix="bps"
            bps
          />
        ))}
        {POOL_TIME_FIELDS.map(f => (
          <FormField
            key={f.key}
            label={f.label}
            tooltip={f.tooltip}
            placeholder={f.placeholder}
            value={poolForm[f.key] ?? ''}
            onChange={v => onChange(f.key, v)}
            suffix={f.suffix}
          />
        ))}
      </div>

      <div style={{ height: 1, background: 'rgba(0,0,0,0.08)', marginBottom: 16 }}/>

      <div style={{ fontSize: 12, fontWeight: 600, color: 'rgba(0,0,0,0.45)', textTransform: 'uppercase', letterSpacing: '0.6px', marginBottom: 12 }}>
        On-chain Accounts
      </div>
      <div style={{
        padding: '10px 14px', marginBottom: 14,
        background: 'rgba(245,158,11,0.05)', border: '1px solid rgba(245,158,11,0.18)', borderRadius: 8,
      }}>
        <div style={{ fontSize: 11.5, color: '#92400e', lineHeight: 1.5 }}>
          The deposit vault and yield vault token accounts are automatically created by the program as Program Derived Addresses (PDAs). You only need to provide the mint and oracle addresses below.
        </div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {ACCOUNT_FIELDS.map(f => (
          <FormField
            key={f.key}
            label={f.label}
            tooltip={f.tooltip}
            placeholder={f.placeholder}
            value={poolForm[f.key] ?? ''}
            onChange={v => onChange(f.key, v)}
            mono
            hint={f.hint}
          />
        ))}
      </div>
    </div>
  );
}

// ── Steps 3 & 4: initialize_tranche ──────────────────────
function TrancheForm({
  tranche, form, onChange,
}: {
  tranche: 'fyc' | 'ffc';
  form: Record<string, string>;
  onChange: (k: string, v: string) => void;
}) {
  const fields = TRANCHE_META_FIELDS[tranche];
  const isFyc = tranche === 'fyc';

  return (
    <div style={{ marginTop: 16, padding: '16px 18px', background: '#F8F8F8', borderRadius: 12 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
        <div style={{
          width: 28, height: 28, borderRadius: 8, flexShrink: 0,
          background: isFyc ? '#3B83F6' : '#183758',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <span style={{ fontSize: 9, fontWeight: 700, color: '#fff' }}>{isFyc ? 'FYC' : 'FFC'}</span>
        </div>
        <div>
          <div style={{ fontSize: 12, fontWeight: 600, color: 'rgba(0,0,0,0.45)', textTransform: 'uppercase', letterSpacing: '0.6px' }}>
            {isFyc ? 'Senior Tranche — tranche_type = 0' : 'Junior First-Loss Tranche — tranche_type = 1'}
          </div>
          <div style={{ fontSize: 11.5, color: 'rgba(0,0,0,0.4)', marginTop: 1 }}>
            {isFyc
              ? 'Stable yield · 30-day redemption lock · FYC token mint auto-derived as PDA'
              : 'Higher yield · 90-day redemption lock · FFC token mint auto-derived as PDA'}
          </div>
        </div>
      </div>

      {/* Tranche PDA info */}
      <div style={{ padding: '9px 13px', background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.07)', borderRadius: 8, marginBottom: 16 }}>
        <div style={{ fontSize: 11.5, color: 'rgba(0,0,0,0.5)', lineHeight: 1.5 }}>
          The tranche PDA is derived as <code style={{ fontFamily: 'var(--font-mono)', fontSize: 11, background: 'rgba(0,0,0,0.05)', padding: '1px 5px', borderRadius: 3 }}>
            [b&quot;tranche&quot;, pool_key, &amp;[{isFyc ? '0' : '1'}]]
          </code> — no address input needed. The program also creates and initializes the Metaplex metadata account on-chain.
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
        {fields.map(f => (
          <FormField
            key={f.key}
            label={f.label}
            tooltip={f.tooltip}
            placeholder={f.placeholder}
            value={form[f.key] ?? ''}
            onChange={v => onChange(f.key, v)}
            mono={f.mono}
            hint={f.hint}
          />
        ))}
      </div>
    </div>
  );
}

// ── Step 5: Finalize ──────────────────────────────────────
function FinalizePanel() {
  return (
    <div style={{ marginTop: 16 }}>
      <div style={{ padding: '16px 18px', background: '#F8F8F8', borderRadius: 12, marginBottom: 14 }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: 'rgba(0,0,0,0.45)', textTransform: 'uppercase', letterSpacing: '0.6px', marginBottom: 12 }}>
          Finalization Checklist
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {[
            { label: 'ProtocolConfig PDA created', sub: 'super_admin set — initialize_contract done' },
            { label: 'PoolState PDA created', sub: 'All bps parameters, vaults, and oracles registered' },
            { label: 'FYC tranche initialized', sub: 'Senior SPL token mint + Metaplex metadata live' },
            { label: 'FFC tranche initialized', sub: 'Junior SPL token mint + Metaplex metadata live' },
            { label: 'Upgrade authority transfer', sub: 'Transfer BPF upgrade authority to 3-of-5 multisig' },
          ].map((item, i) => (
            <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
              <div style={{
                width: 18, height: 18, borderRadius: '50%', flexShrink: 0, marginTop: 1,
                background: i < 4 ? 'rgba(0,201,81,0.12)' : 'rgba(245,158,11,0.1)',
                border: `1.5px solid ${i < 4 ? 'rgba(0,201,81,0.3)' : 'rgba(245,158,11,0.3)'}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                {i < 4 ? (
                  <svg width="9" height="9" viewBox="0 0 9 9" fill="none">
                    <path d="M2 4.5l2 2 3-3.5" stroke="#00C951" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                ) : (
                  <svg width="9" height="9" viewBox="0 0 9 9" fill="none">
                    <path d="M4.5 2v3M4.5 6.5v.5" stroke="#D97706" strokeWidth="1.4" strokeLinecap="round"/>
                  </svg>
                )}
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 500, color: '#183758' }}>{item.label}</div>
                <div style={{ fontSize: 11.5, color: 'rgba(0,0,0,0.4)', marginTop: 1 }}>{item.sub}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div style={{
        padding: '12px 16px',
        background: 'rgba(245,158,11,0.07)', border: '1px solid rgba(245,158,11,0.22)',
        borderRadius: 10,
      }}>
        <div style={{ fontSize: 12.5, color: '#92400e', lineHeight: 1.55 }}>
          <strong>⚠ Irreversible:</strong> Transferring the BPF upgrade authority to the multisig makes future program upgrades require {MULTISIG_THRESHOLD}-of-5 signatures. Confirm the multisig address before executing.
        </div>
      </div>
    </div>
  );
}
