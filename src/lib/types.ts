export type LoanStatus = 'active' | 'pipeline' | 'completed' | 'defaulted';

export type PipelineStage = 'listed' | 'applied' | 'review' | 'multisig' | 'execute';

export interface ActiveLoan {
  id: string;
  name: string;
  operator: string;
  outstanding: number;
  principal: number;
  equity: number;
  apr: string;
  maturity: string;
  nextPayment: string;
  term: string;
  status: 'active';
  txSig?: string;
  country?: string;
}

export interface PipelineLoan {
  id: string;
  name: string;
  operator: string;
  principal: number;
  equity: number;
  apr: string;
  term: string;
  eta: string;
  stage: PipelineStage;
  status: 'pipeline';
  signers?: string[];
  country?: string;
}

export type Loan = ActiveLoan | PipelineLoan;

export interface AuctionLoan {
  id: string;
  name: string;
  operator: string;
  outstanding: number;
  reserve: number;
  status: 'open' | 'pending' | 'closed';
  closes: string;
  country?: string;
}

export interface AdminMember {
  id: string;
  name: string;
  role: string;
  wallet: string;   // short display form
  pubkey?: string;  // full Solana base58 pubkey (optional for demo)
  avatar: string;
  signed?: boolean;
}

export interface ActivityItem {
  id: string;
  type: 'loan' | 'payment' | 'stage' | 'tx' | 'admin' | 'auction';
  label: string;
  sub: string;
  ts: string;
  amount?: number;
}

export interface ProtocolStats {
  fflpNav: number;
  fycNav: number;
  ffcNav: number;
  activeLoans: number;
  outstandingPrincipal: number;
  cumulativeDefaults: number;
  totalLoansIssued: number;
  protocolFeesCollected: number;
  insuranceFundBalance: number;
  lastUpdated: Date;
}

export interface NewLoanForm {
  vehicleName: string;
  vehicleType: string;
  year: string;
  country: string;
  principal: string;
  equity: number;
  term: string;
  apr: string;
  eta: string;
}
