export const PROTOCOL_FEE_BPS = 1000; // 10% — taken from all yield (on-chain + loan interest)
export const INSURANCE_FEE_BPS = 500;  // 5%  — taken from all yield (on-chain + loan interest)
export const PROTOCOL_FEE = PROTOCOL_FEE_BPS / 10000;
export const INSURANCE_FEE = INSURANCE_FEE_BPS / 10000;
export const TOTAL_FEE = PROTOCOL_FEE + INSURANCE_FEE;

// Origination fee charged to borrowers at loan creation
export const ORIGINATION_FEE_BPS = 30;  // 0.3%
export const ORIGINATION_FEE = ORIGINATION_FEE_BPS / 10000;

export const FFLP_SHARE_FYC = 0.60; // 60% FYC (senior)
export const FFLP_SHARE_FFC = 0.40; // 40% FFC (junior first-loss)

export const MULTISIG_THRESHOLD = 3; // 3-of-5

export const PIPELINE_STAGES = [
  { key: 'listed',   label: 'Listed',   short: 'Listed',   description: 'Loan opportunity listed on the borrower platform.' },
  { key: 'applied',  label: 'Applied',  short: 'Applied',  description: 'Fleet operator has applied. Application under review.' },
  { key: 'review',   label: 'Review',   short: 'Review',   description: 'Fleets team performing creditworthiness & operational review.' },
  { key: 'multisig', label: 'Multisig', short: 'Multisig', description: 'Collecting 3-of-5 admin signatures for loan approval.' },
  { key: 'execute',  label: 'Execute',  short: 'Execute',  description: 'Ready to execute. FFLP funds to be disbursed to SPV.' },
] as const;

export type StageKey = typeof PIPELINE_STAGES[number]['key'];

export const NETWORK_LABEL = 'Mainnet';

export const CONTRACT_SETUP_STEPS = [
  {
    id: 1,
    fn: 'initialize_contract',
    label: 'Initialize Contract',
    description: 'Bootstrap the on-chain Fleets program state. Sets the authority and upgrade authority.',
  },
  {
    id: 2,
    fn: 'initialize_pool',
    label: 'Initialize Pool',
    description: 'Create the FFLP liquidity pool with fee parameters, mint configuration, and oracle feeds.',
  },
  {
    id: 3,
    fn: 'initialize_tranche_fyc',
    label: 'Initialize FYC Tranche',
    description: 'Create the FYC senior tranche — yield-bearing token representing 60% of pool NAV.',
  },
  {
    id: 4,
    fn: 'initialize_tranche_ffc',
    label: 'Initialize FFC Tranche',
    description: 'Create the FFC junior tranche — first-loss token representing 40% of pool NAV.',
  },
  {
    id: 5,
    fn: 'finalize',
    label: 'Finalize & Activate',
    description: 'Set protocol to active, configure redemption fees, and transfer upgrade authority to multisig.',
  },
] as const;
