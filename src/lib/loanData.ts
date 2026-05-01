import type { ActiveLoan, PipelineLoan, AuctionLoan, AdminMember, ActivityItem, ProtocolStats } from './types';

export const ACTIVE_LOANS: ActiveLoan[] = [
  {
    id: 'L-0421', name: 'Toyota Coaster 2023', operator: 'Nairobi Logistics Co.',
    principal: 975000, outstanding: 780000, equity: 20, apr: '15%',
    maturity: '13 Jun 2029', nextPayment: '30 Apr 2026', term: '3 yrs', status: 'active',
    txSig: '5xmKqP2…wR8f', country: 'KE',
  },
  {
    id: 'L-0419', name: 'Toyota Coaster 2023', operator: 'Lagos Freight Ltd.',
    principal: 765000, outstanding: 612000, equity: 30, apr: '13%',
    maturity: '02 Oct 2028', nextPayment: '28 Apr 2026', term: '3 yrs', status: 'active',
    txSig: '3nJpLm7…aT4c', country: 'NG',
  },
  {
    id: 'L-0417', name: 'Higer KLQ6119', operator: 'Accra Fleet Services',
    principal: 556250, outstanding: 445000, equity: 40, apr: '12%',
    maturity: '18 Mar 2027', nextPayment: '02 May 2026', term: '2 yrs', status: 'active',
    txSig: '7rBvNk9…sQ2d', country: 'GH',
  },
  {
    id: 'L-0414', name: 'Toyota Coaster 2023', operator: 'Dar es Salaam Haulage',
    principal: 1025000, outstanding: 820000, equity: 20, apr: '14%',
    maturity: '09 Aug 2030', nextPayment: '30 Apr 2026', term: '5 yrs', status: 'active',
    txSig: '9kCwFh3…mP6g', country: 'TZ',
  },
  {
    id: 'L-0410', name: 'Yutong ZK6122', operator: 'Abidjan Cargo Co.',
    principal: 1137500, outstanding: 910000, equity: 25, apr: '15%',
    maturity: '22 Nov 2029', nextPayment: '30 Apr 2026', term: '4 yrs', status: 'active',
    txSig: '2hDqRt5…vL9n', country: 'CI',
  },
  {
    id: 'L-0408', name: 'Yutong ZK6122', operator: 'Kampala Transport Group',
    principal: 890000, outstanding: 712000, equity: 25, apr: '14%',
    maturity: '15 Jul 2029', nextPayment: '01 May 2026', term: '3 yrs', status: 'active',
    txSig: '8pTqXn4…kM7r', country: 'UG',
  },
  {
    id: 'L-0405', name: 'Higer KLQ6119', operator: 'Addis Freight Co.',
    principal: 712000, outstanding: 569600, equity: 30, apr: '13%',
    maturity: '28 Feb 2028', nextPayment: '15 May 2026', term: '2 yrs', status: 'active',
    txSig: '4mYvBr6…hJ3p', country: 'ET',
  },
  {
    id: 'L-0402', name: 'Toyota Coaster 2022', operator: 'Mombasa Coastal Lines',
    principal: 825000, outstanding: 660000, equity: 20, apr: '15%',
    maturity: '11 Dec 2029', nextPayment: '30 Apr 2026', term: '4 yrs', status: 'active',
    txSig: '6nWqCk8…tR5j', country: 'KE',
  },
];

export const PIPELINE_LOANS: PipelineLoan[] = [
  {
    id: 'L-0431', name: 'Toyota Coaster 2024', operator: 'Kigali Transit Partners',
    principal: 800000, equity: 20, apr: '15%', term: '3 yrs', eta: 'Q3 2026',
    stage: 'listed', status: 'pipeline', country: 'RW',
  },
  {
    id: 'L-0430', name: 'Yutong ZK6122', operator: 'Nairobi Logistics Co.',
    principal: 950000, equity: 25, apr: '14%', term: '4 yrs', eta: 'Q3 2026',
    stage: 'listed', status: 'pipeline', country: 'KE',
  },
  {
    id: 'L-0428', name: 'Higer KLQ6119', operator: 'Addis Ababa Fleet Ltd.',
    principal: 620000, equity: 30, apr: '13%', term: '2 yrs', eta: 'Q2 2026',
    stage: 'applied', status: 'pipeline', country: 'ET',
  },
  {
    id: 'L-0427', name: 'Toyota Coaster 2023', operator: 'Abuja City Transport',
    principal: 800000, equity: 20, apr: '15%', term: '3 yrs', eta: 'Q2 2026',
    stage: 'review', status: 'pipeline', country: 'NG',
  },
  {
    id: 'L-0425', name: 'Toyota Coaster 2023', operator: 'Mombasa Coach Services',
    principal: 720000, equity: 35, apr: '14%', term: '2 yrs', eta: 'Q2 2026',
    stage: 'multisig', status: 'pipeline',
    signers: ['Taylor Morgan', 'Noor Ali', 'Jordan Chen'], country: 'KE',
  },
  {
    id: 'L-0423', name: 'Yutong ZK6122', operator: 'Kampala Shuttle Co.',
    principal: 880000, equity: 20, apr: '15%', term: '4 yrs', eta: 'Q2 2026',
    stage: 'execute', status: 'pipeline',
    signers: ['Taylor Morgan', 'Noor Ali', 'Jordan Chen', 'Priya Patel'], country: 'UG',
  },
  {
    id: 'L-0422', name: 'Higer KLQ6119', operator: 'Dar es Salaam Transit',
    principal: 540000, equity: 30, apr: '13%', term: '2 yrs', eta: 'Q2 2026',
    stage: 'review', status: 'pipeline', country: 'TZ',
  },
];

export const AUCTION_LOANS: AuctionLoan[] = [
  {
    id: 'L-0388', name: 'Toyota Coaster 2020', operator: 'Kano Freight Co.',
    outstanding: 480000, reserve: 390000, status: 'open', closes: '3 May 2026', country: 'NG',
  },
  {
    id: 'L-0375', name: 'Higer KLQ6119 2019', operator: 'Lusaka Transport Ltd.',
    outstanding: 310000, reserve: 248000, status: 'pending', closes: '28 Apr 2026', country: 'ZM',
  },
];

export const ADMIN_TEAM: AdminMember[] = [
  { id: 'tm', name: 'Taylor Morgan', role: 'Protocol Admin', wallet: 'TaYL…mrGn', avatar: 'TM' },
  { id: 'na', name: 'Noor Ali', role: 'Risk Officer', wallet: 'NoOR…aLi2', avatar: 'NA' },
  { id: 'jc', name: 'Jordan Chen', role: 'Treasury Lead', wallet: 'JrDn…cH3n', avatar: 'JC' },
  { id: 'pp', name: 'Priya Patel', role: 'Compliance', wallet: 'PrYa…pT3l', avatar: 'PP' },
  { id: 'mk', name: 'Marcus Kone', role: 'Operations', wallet: 'MrKs…kN3m', avatar: 'MK' },
];

export const ACTIVITY: ActivityItem[] = [
  { id: 'a1', type: 'loan', label: 'Loan L-0421 payment received', sub: 'Nairobi Logistics · $42,500', ts: '2 min ago', amount: 42500 },
  { id: 'a2', type: 'stage', label: 'L-0425 advanced to Multisig', sub: '3 of 5 signatures collected', ts: '18 min ago' },
  { id: 'a3', type: 'tx', label: 'FFLP rebalance executed', sub: 'FYC/FFC ratio adjusted · $380K', ts: '1 hr ago', amount: 380000 },
  { id: 'a4', type: 'payment', label: 'L-0419 payment received', sub: 'Lagos Freight · $28,900', ts: '3 hrs ago', amount: 28900 },
  { id: 'a5', type: 'loan', label: 'L-0431 listed in pipeline', sub: 'Kigali Transit Partners · $800K', ts: '5 hrs ago', amount: 800000 },
  { id: 'a6', type: 'admin', label: 'Marcus Kone joined team', sub: 'Operations role · Wallet verified', ts: '1 day ago' },
  { id: 'a7', type: 'auction', label: 'Auction L-0388 opened', sub: 'Reserve $390K · Kano Freight Co.', ts: '2 days ago', amount: 390000 },
  { id: 'a8', type: 'tx', label: 'L-0423 funding transaction', sub: 'Kampala Shuttle · $704K disbursed', ts: '3 days ago', amount: 704000 },
];

const totalActive = ACTIVE_LOANS.reduce((s, l) => s + l.outstanding, 0);
const totalIssued = ACTIVE_LOANS.reduce((s, l) => s + l.principal, 0);
const ELB_AMOUNT = 9_390_000;
const FFLP_NAV = ELB_AMOUNT + totalActive;

export const PROTOCOL_STATS: ProtocolStats = {
  fflpNav: FFLP_NAV,
  fycNav: FFLP_NAV * 0.60,
  ffcNav: FFLP_NAV * 0.40,
  activeLoans: ACTIVE_LOANS.length,
  outstandingPrincipal: totalActive,
  cumulativeDefaults: 42500,
  totalLoansIssued: totalIssued + 2_180_000,
  protocolFeesCollected: 387450,
  insuranceFundBalance: 214750,
  lastUpdated: new Date(),
};

export function computeLoanFees(principal: number, originationFeeBps = 30) {
  const originationFee = Math.round(principal * (originationFeeBps / 10000));
  return {
    originationFee,
    protocolFee: 0,   // protocol & insurance fees come from yield, not loans
    insuranceFee: 0,
    totalFees: originationFee,
    totalCost: principal + originationFee,
  };
}

export function computeEquitySplit(principal: number, equityPct: number) {
  const equityAmount = principal * (equityPct / 100);
  const fflpDeployment = principal - equityAmount;
  return { equityAmount, fflpDeployment, fflpPct: 100 - equityPct };
}
