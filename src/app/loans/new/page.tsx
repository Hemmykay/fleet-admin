import SetupWizard from '@/components/SetupWizard';

export const metadata = { title: 'New Loan — Fleets Admin' };

export default function NewLoanPage() {
  return (
    <div style={{ padding: '32px 40px 64px', maxWidth: 1280 }}>
      <div style={{ marginBottom: 28 }}>
        <div style={{ fontSize: 11.5, color: 'rgba(0,0,0,0.4)', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 6 }}>
          Loan Origination
        </div>
        <h1 style={{ margin: 0, fontSize: 34, fontWeight: 500, letterSpacing: '-1.2px', color: '#183758', lineHeight: 1 }}>
          New Loan
        </h1>
        <p style={{ margin: '8px 0 0', fontSize: 13.5, color: 'rgba(0,0,0,0.45)' }}>
          Create a new vehicle loan and advance it through the origination pipeline.
        </p>
      </div>
      <SetupWizard />
    </div>
  );
}
