'use client';
import { useState, useEffect, useRef, ReactNode, CSSProperties, InputHTMLAttributes } from 'react';

// ─── Btn ─────────────────────────────────────────────────
interface BtnProps {
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'success' | 'warn' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  full?: boolean;
  onClick?: () => void;
  disabled?: boolean;
  loading?: boolean;
  style?: CSSProperties;
  type?: 'button' | 'submit' | 'reset';
}

export function Btn({ children, variant = 'primary', size = 'md', full, onClick, disabled, loading, style, type = 'button' }: BtnProps) {
  const [hov, setHov] = useState(false);
  const cfg = {
    primary:   { bg: '#183758', hbg: '#1e4a74', color: '#fff' },
    secondary: { bg: '#fff',    hbg: '#f5f5f5', color: '#000', border: '1px solid rgba(0,0,0,0.1)' },
    ghost:     { bg: 'transparent', hbg: 'rgba(24,55,88,0.06)', color: '#183758' },
    danger:    { bg: '#EF4444', hbg: '#DC2626', color: '#fff' },
    success:   { bg: '#00C951', hbg: '#00a843', color: '#fff' },
    warn:      { bg: '#F59E0B', hbg: '#d97706', color: '#fff' },
    outline:   { bg: 'transparent', hbg: 'rgba(0,0,0,0.03)', color: '#183758', border: '1.5px solid rgba(0,0,0,0.14)' },
  }[variant]!;
  const pads = { sm: '8px 14px', md: '11px 20px', lg: '15px 28px' }[size];
  const fs   = { sm: 13,        md: 13.5,        lg: 15        }[size];
  const isDisabled = disabled || loading;
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={isDisabled}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        background: isDisabled ? (variant === 'primary' ? 'rgba(24,55,88,0.4)' : '#E5E5E5') : (hov ? cfg.hbg : cfg.bg),
        color: isDisabled ? 'rgba(255,255,255,0.6)' : cfg.color,
        border: (cfg as { border?: string }).border || 'none',
        padding: pads, borderRadius: 10,
        fontSize: fs, fontWeight: 600, letterSpacing: '-0.1px',
        width: full ? '100%' : 'auto',
        cursor: isDisabled ? 'not-allowed' : 'pointer',
        transition: 'all 0.15s',
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8,
        flexShrink: 0,
        ...style,
      }}
    >
      {loading ? <Spinner size={fs as number} /> : children}
    </button>
  );
}

// ─── Field ───────────────────────────────────────────────
interface FieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'prefix'> {
  label: string;
  hint?: string;
  error?: string;
  suffix?: ReactNode;
  prefix?: ReactNode;
}

export function Field({ label, hint, error, suffix, prefix, style, ...rest }: FieldProps) {
  return (
    <label style={{ display: 'flex', flexDirection: 'column', gap: 6, ...style }}>
      <span style={{ fontSize: 12.5, fontWeight: 500, color: 'rgba(0,0,0,0.55)' }}>{label}</span>
      <div style={{
        display: 'flex', alignItems: 'center', gap: 8,
        border: `1px solid ${error ? '#EF4444' : 'rgba(0,0,0,0.12)'}`,
        borderRadius: 10, padding: '10px 14px', background: '#fff',
        transition: 'border-color 0.15s',
      }}>
        {prefix && <span style={{ fontSize: 13.5, color: 'rgba(0,0,0,0.45)', flexShrink: 0 }}>{prefix}</span>}
        <input
          {...rest}
          style={{
            flex: 1, border: 0, outline: 'none', background: 'transparent',
            fontSize: 13.5, color: 'rgba(0,0,0,0.85)',
          }}
        />
        {suffix && <span style={{ fontSize: 13.5, color: 'rgba(0,0,0,0.45)', flexShrink: 0 }}>{suffix}</span>}
      </div>
      {hint && !error && <span style={{ fontSize: 11.5, color: 'rgba(0,0,0,0.4)' }}>{hint}</span>}
      {error && <span style={{ fontSize: 11.5, color: '#EF4444' }}>{error}</span>}
    </label>
  );
}

// ─── SelectField ─────────────────────────────────────────
interface SelectFieldProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  hint?: string;
}

export function SelectField({ label, value, onChange, options, hint }: SelectFieldProps) {
  return (
    <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <span style={{ fontSize: 12.5, fontWeight: 500, color: 'rgba(0,0,0,0.55)' }}>{label}</span>
      <div style={{
        display: 'flex', alignItems: 'center',
        border: '1px solid rgba(0,0,0,0.12)', borderRadius: 10,
        padding: '10px 14px', background: '#fff',
      }}>
        <select
          value={value}
          onChange={e => onChange(e.target.value)}
          style={{
            flex: 1, border: 0, outline: 'none', background: 'transparent',
            fontSize: 13.5, color: 'rgba(0,0,0,0.85)', cursor: 'pointer',
          }}
        >
          {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </div>
      {hint && <span style={{ fontSize: 11.5, color: 'rgba(0,0,0,0.4)' }}>{hint}</span>}
    </label>
  );
}

// ─── Pill ────────────────────────────────────────────────
type PillVariant = 'success' | 'warn' | 'danger' | 'blue' | 'gray' | 'navy';

const PILL_STYLES: Record<PillVariant, { bg: string; color: string; dot: string }> = {
  success: { bg: 'rgba(0,201,81,0.12)', color: '#00a443', dot: '#00BC1E' },
  warn:    { bg: '#FEF3C7',            color: '#92400E', dot: '#F59E0B' },
  danger:  { bg: 'rgba(239,68,68,0.1)', color: '#DC2626', dot: '#EF4444' },
  blue:    { bg: 'rgba(59,131,246,0.14)', color: '#1e4a74', dot: '#3B83F6' },
  gray:    { bg: '#F0F0F0',             color: 'rgba(0,0,0,0.6)', dot: '#D9D9D9' },
  navy:    { bg: 'rgba(24,55,88,0.1)', color: '#183758', dot: '#183758' },
};

interface PillProps {
  label: string;
  variant?: PillVariant;
  dot?: boolean;
}

export function Pill({ label, variant = 'gray', dot = true }: PillProps) {
  const s = PILL_STYLES[variant];
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 6,
      padding: '3px 10px', borderRadius: 999,
      background: s.bg, color: s.color,
      fontSize: 11.5, fontWeight: 600,
    }}>
      {dot && <span style={{ width: 5, height: 5, borderRadius: '50%', background: s.dot, flexShrink: 0 }}/>}
      {label}
    </span>
  );
}

// ─── Card ────────────────────────────────────────────────
interface CardProps {
  children: ReactNode;
  style?: CSSProperties;
  pad?: number | string;
}

export function Card({ children, style, pad = 24 }: CardProps) {
  return (
    <div style={{
      background: '#fff',
      border: '1px solid rgba(0,0,0,0.08)',
      borderRadius: 20,
      padding: pad,
      ...style,
    }}>
      {children}
    </div>
  );
}

// ─── SectionHeader ───────────────────────────────────────
interface SectionHeaderProps {
  label: string;
  action?: ReactNode;
}

export function SectionHeader({ label, action }: SectionHeaderProps) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
      <div style={{
        fontSize: 11.5, color: 'rgba(0,0,0,0.45)',
        textTransform: 'uppercase', letterSpacing: '0.8px', fontWeight: 500, whiteSpace: 'nowrap',
      }}>{label}</div>
      <div style={{ flex: 1, height: 1, background: 'rgba(0,0,0,0.06)' }}/>
      {action && <div style={{ flexShrink: 0 }}>{action}</div>}
    </div>
  );
}

// ─── Toast ───────────────────────────────────────────────
interface ToastProps { msg: string; onDone: () => void; type?: 'success' | 'error' | 'info'; }

export function Toast({ msg, onDone, type = 'success' }: ToastProps) {
  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(onDone, 3200);
    return () => clearTimeout(t);
  }, [msg, onDone]);
  if (!msg) return null;
  const bg = type === 'error' ? '#EF4444' : type === 'info' ? '#3B82F6' : '#183758';
  return (
    <div style={{
      position: 'fixed', bottom: 32, left: '50%', transform: 'translateX(-50%)',
      background: bg, color: '#fff', padding: '12px 20px',
      borderRadius: 999, fontSize: 13.5, fontWeight: 500,
      boxShadow: '0 12px 32px rgba(0,0,0,0.18)', zIndex: 9999,
      animation: 'slideUp 0.2s ease', whiteSpace: 'nowrap',
      display: 'flex', alignItems: 'center', gap: 8,
    }}>
      {type === 'success' && <CheckIcon />}
      {msg}
    </div>
  );
}

// ─── Segmented ───────────────────────────────────────────
interface SegmentedProps<T extends string | number> {
  options: T[];
  value: T;
  onChange: (v: T) => void;
  size?: 'sm' | 'md';
}

export function Segmented<T extends string | number>({ options, value, onChange, size = 'md' }: SegmentedProps<T>) {
  const sm = size === 'sm';
  return (
    <div style={{
      background: '#E5E5E5', padding: 2, borderRadius: 5,
      display: 'inline-flex', fontSize: sm ? 11.5 : 12.5, fontWeight: 500,
    }}>
      {options.map(opt => (
        <button
          key={String(opt)}
          type="button"
          onClick={() => onChange(opt)}
          style={{
            background: value === opt ? '#fff' : 'transparent',
            border: 0, padding: sm ? '4px 10px' : '6px 14px',
            borderRadius: 3, fontSize: 'inherit', fontWeight: 'inherit',
            color: value === opt ? '#000' : 'rgba(0,0,0,0.5)',
            cursor: 'pointer', transition: 'all .15s',
          }}
        >{String(opt)}</button>
      ))}
    </div>
  );
}

// ─── StatTile ────────────────────────────────────────────
interface StatTileProps {
  label: string;
  value: string;
  sub?: string;
  color?: string;
  last?: boolean;
}

export function StatTile({ label, value, sub, color, last }: StatTileProps) {
  return (
    <div style={{
      padding: '4px 20px',
      borderRight: last ? 'none' : '1px solid rgba(0,0,0,0.08)',
    }}>
      <div style={{ fontSize: 12.5, color: 'rgba(0,0,0,0.5)', marginBottom: 8 }}>{label}</div>
      <div style={{
        fontSize: 28, letterSpacing: '-1.2px', fontWeight: 400,
        lineHeight: 1, color: color || '#000', fontVariantNumeric: 'tabular-nums',
      }}>{value}</div>
      {sub && <div style={{ fontSize: 11.5, color: 'rgba(0,0,0,0.45)', marginTop: 8 }}>{sub}</div>}
    </div>
  );
}

// ─── FeeRow ──────────────────────────────────────────────
interface FeeRowProps { label: string; pct: number; amount: number; highlight?: boolean; }

export function FeeRow({ label, pct, amount, highlight }: FeeRowProps) {
  return (
    <div style={{
      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      padding: '10px 16px', borderRadius: 10,
      background: highlight ? 'rgba(24,55,88,0.04)' : 'transparent',
    }}>
      <div style={{ fontSize: 13.5, color: highlight ? '#183758' : 'rgba(0,0,0,0.7)', fontWeight: highlight ? 600 : 400 }}>
        {label}
        {pct > 0 && <span style={{ marginLeft: 8, fontSize: 12, color: 'rgba(0,0,0,0.4)', fontWeight: 400 }}>{pct}%</span>}
      </div>
      <div style={{
        fontSize: 13.5, fontWeight: 600, fontVariantNumeric: 'tabular-nums',
        color: highlight ? '#183758' : 'rgba(0,0,0,0.85)',
      }}>
        ${amount.toLocaleString('en-US')}
      </div>
    </div>
  );
}

// ─── Internal helpers ─────────────────────────────────────
function Spinner({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" style={{ animation: 'spin 0.8s linear infinite' }}>
      <circle cx="8" cy="8" r="6" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2.5"/>
      <path d="M8 2a6 6 0 016 6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
      <path d="M2 7.5l3.5 3.5L12 3.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

// ─── VehicleMark ─────────────────────────────────────────
export function VehicleMark({ size = 36, color = '#3B83F6' }: { size?: number; color?: string }) {
  return (
    <div style={{
      width: size, height: size, borderRadius: 8,
      background: 'rgba(59,131,246,0.12)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      flexShrink: 0,
    }}>
      <svg width={size * 0.58} height={size * 0.58} viewBox="0 0 24 24" fill="none">
        <rect x="3" y="5" width="18" height="12" rx="2.5" stroke={color} strokeWidth="1.6"/>
        <line x1="3" y1="10.5" x2="21" y2="10.5" stroke={color} strokeWidth="1.4"/>
        <line x1="12" y1="5.5" x2="12" y2="10.5" stroke={color} strokeWidth="1.2"/>
        <circle cx="7.5" cy="18.5" r="1.6" fill={color}/>
        <circle cx="16.5" cy="18.5" r="1.6" fill={color}/>
      </svg>
    </div>
  );
}

// ─── SearchInput ─────────────────────────────────────────
interface SearchInputProps {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}

export function SearchInput({ value, onChange, placeholder }: SearchInputProps) {
  return (
    <div style={{
      display: 'inline-flex', alignItems: 'center', gap: 8,
      background: '#fff', border: '1px solid rgba(0,0,0,0.1)',
      borderRadius: 10, padding: '8px 12px', width: 240,
    }}>
      <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
        <circle cx="6" cy="6" r="4.5" stroke="rgba(0,0,0,0.5)" strokeWidth="1.4"/>
        <line x1="9.5" y1="9.5" x2="12.5" y2="12.5" stroke="rgba(0,0,0,0.5)" strokeWidth="1.4" strokeLinecap="round"/>
      </svg>
      <input
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder || 'Search…'}
        style={{
          border: 0, outline: 0, background: 'transparent',
          flex: 1, minWidth: 0, fontSize: 13, color: 'rgba(0,0,0,0.85)',
        }}
      />
    </div>
  );
}

// ─── Tooltip ─────────────────────────────────────────────
interface TooltipProps { text: string; children: ReactNode; }

export function Tooltip({ text, children }: TooltipProps) {
  const [show, setShow] = useState(false);
  return (
    <span style={{ position: 'relative', display: 'inline-flex' }}
      onMouseEnter={() => setShow(true)} onMouseLeave={() => setShow(false)}>
      {children}
      {show && (
        <span style={{
          position: 'absolute', bottom: 'calc(100% + 6px)', left: '50%',
          transform: 'translateX(-50%)',
          background: '#183758', color: '#fff',
          fontSize: 11.5, fontWeight: 500, padding: '5px 10px', borderRadius: 6,
          whiteSpace: 'nowrap', pointerEvents: 'none', zIndex: 9000,
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
        }}>{text}</span>
      )}
    </span>
  );
}

// ─── ConfirmModal ────────────────────────────────────────
interface ConfirmModalProps {
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
  confirmLabel?: string;
  danger?: boolean;
}

export function ConfirmModal({ title, message, onConfirm, onCancel, confirmLabel = 'Confirm', danger }: ConfirmModalProps) {
  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.35)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 8000,
      backdropFilter: 'blur(2px)',
    }}>
      <div style={{
        background: '#fff', borderRadius: 20, padding: 28, maxWidth: 400, width: '90%',
        boxShadow: '0 24px 64px rgba(0,0,0,0.16)', animation: 'slideUp 0.2s ease',
      }}>
        <div style={{ fontSize: 17, fontWeight: 600, color: '#183758', marginBottom: 10 }}>{title}</div>
        <p style={{ fontSize: 13.5, color: 'rgba(0,0,0,0.65)', lineHeight: 1.5, margin: '0 0 24px' }}>{message}</p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <Btn variant="secondary" size="sm" onClick={onCancel}>Cancel</Btn>
          <Btn variant={danger ? 'danger' : 'primary'} size="sm" onClick={onConfirm}>{confirmLabel}</Btn>
        </div>
      </div>
    </div>
  );
}

export function useToast() {
  const [toast, setToast] = useState<{ msg: string; type?: 'success' | 'error' | 'info' } | null>(null);
  const show = (msg: string, type: 'success' | 'error' | 'info' = 'success') => setToast({ msg, type });
  const clear = () => setToast(null);
  const el = toast ? <Toast msg={toast.msg} type={toast.type} onDone={clear} /> : null;
  return { show, el };
}
