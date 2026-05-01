'use client';

import { PIPELINE_STAGES } from '@/lib/constants';
import type { PipelineStage as StageKey } from '@/lib/types';

// ─── Chevron-segmented progress bar (inline in table rows) ───
interface PipelineBarProps {
  stage: StageKey;
  width?: number;
}

export function PipelineBar({ stage, width = 260 }: PipelineBarProps) {
  const idx = PIPELINE_STAGES.findIndex(s => s.key === stage);
  const n = PIPELINE_STAGES.length;
  const segW = (width - (n - 1) * 2) / n;
  const h = 14;

  const chevronPath = (w: number, first: boolean) => {
    const tip = 6;
    if (first) return `M0,0 L${w - tip},0 L${w},${h / 2} L${w - tip},${h} L0,${h} Z`;
    return `M0,0 L${w - tip},0 L${w},${h / 2} L${w - tip},${h} L0,${h} L${tip},${h / 2} Z`;
  };

  return (
    <svg width={width} height={h} viewBox={`0 0 ${width} ${h}`} style={{ display: 'block' }}>
      {PIPELINE_STAGES.map((s, i) => {
        const done    = i < idx;
        const current = i === idx;
        const fill    = done || current ? '#00C951' : '#E5E5E5';
        const opacity = current ? 0.6 : 1;
        const x = i * (segW + 2);
        return (
          <g key={s.key} transform={`translate(${x},0)`}>
            <path d={chevronPath(segW, i === 0)} fill={fill} opacity={opacity} />
          </g>
        );
      })}
    </svg>
  );
}

// ─── Vertical pipeline stepper (setup wizard / loan detail) ───
interface PipelineVerticalProps {
  stage: StageKey;
  onAdvance?: (next: StageKey) => void;
  loading?: boolean;
  isAdmin?: boolean;
}

export function PipelineVertical({ stage, onAdvance, loading, isAdmin }: PipelineVerticalProps) {
  const idx = PIPELINE_STAGES.findIndex(s => s.key === stage);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
      {PIPELINE_STAGES.map((s, i) => {
        const done    = i < idx;
        const current = i === idx;
        const future  = i > idx;
        const color   = done || current ? '#00C951' : '#D9D9D9';
        const nextStage = PIPELINE_STAGES[i + 1];

        return (
          <div key={s.key} style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
            {/* Dot + line */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0 }}>
              <div style={{
                width: 16, height: 16, borderRadius: '50%',
                background: done ? '#00C951' : current ? '#fff' : '#fff',
                border: `2.5px solid ${color}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                {done && (
                  <svg width="8" height="8" viewBox="0 0 8 8" fill="none">
                    <path d="M1 4.3l2 2L7 1.5" stroke="#00C951" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                )}
                {current && (
                  <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#00C951' }}/>
                )}
              </div>
              {i < PIPELINE_STAGES.length - 1 && (
                <div style={{ width: 2, height: 36, background: done ? '#00C951' : '#E5E5E5', marginTop: 2 }}/>
              )}
            </div>

            {/* Content */}
            <div style={{ paddingBottom: 28, flex: 1, minWidth: 0 }}>
              <div style={{
                fontSize: 13.5,
                fontWeight: current ? 600 : 500,
                color: current ? '#000' : done ? 'rgba(0,0,0,0.6)' : 'rgba(0,0,0,0.35)',
                marginBottom: 3,
              }}>{s.label}</div>
              <div style={{ fontSize: 12, color: 'rgba(0,0,0,0.4)', lineHeight: 1.4 }}>
                {s.description}
              </div>
              {current && isAdmin && onAdvance && nextStage && (
                <button
                  onClick={() => onAdvance(nextStage.key)}
                  disabled={loading}
                  style={{
                    marginTop: 10, padding: '7px 14px',
                    background: loading ? 'rgba(24,55,88,0.4)' : '#183758',
                    color: '#fff', border: 0, borderRadius: 8,
                    fontSize: 12.5, fontWeight: 500, cursor: loading ? 'not-allowed' : 'pointer',
                    display: 'inline-flex', alignItems: 'center', gap: 6,
                  }}
                >
                  {loading ? 'Processing…' : `Advance to ${nextStage.short} →`}
                </button>
              )}
              {current && isAdmin && onAdvance && !nextStage && (
                <button
                  onClick={() => onAdvance('execute' as StageKey)}
                  disabled={loading}
                  style={{
                    marginTop: 10, padding: '7px 14px',
                    background: loading ? 'rgba(0,201,81,0.4)' : '#00C951',
                    color: '#fff', border: 0, borderRadius: 8,
                    fontSize: 12.5, fontWeight: 500, cursor: loading ? 'not-allowed' : 'pointer',
                    display: 'inline-flex', alignItems: 'center', gap: 6,
                  }}
                >
                  {loading ? 'Sending transaction…' : 'Trigger Funding Transaction'}
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ─── Stage chip (compact label + step count) ───
export function StageChip({ stage }: { stage: StageKey }) {
  const s = PIPELINE_STAGES.find(p => p.key === stage);
  const idx = PIPELINE_STAGES.findIndex(p => p.key === stage);
  return (
    <span style={{ display: 'inline-flex', flexDirection: 'column', gap: 4 }}>
      <span style={{ fontSize: 13, fontWeight: 500, color: 'rgba(0,0,0,0.85)' }}>{s?.label}</span>
      <span style={{ fontSize: 11, color: 'rgba(0,0,0,0.4)' }}>Step {idx + 1}/{PIPELINE_STAGES.length}</span>
    </span>
  );
}
