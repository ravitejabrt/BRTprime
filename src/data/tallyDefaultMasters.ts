import {
  Group,
  Ledger,
  Company,
  UnitOfMeasure,
  StockGroup,
  StockItem,
  CompanyBankAccount,
} from '../types/accounting';

export const DEFAULT_COMPANY: Company = {
  id: 'comp_01',
  name: 'BRT ENTERPRISES',
  mailingName: 'BRT Enterprises',
  address: '',
  state: 'Telangana',
  country: 'India',
  pinCode: '',
  telephone: '',
  email: '',
  currencySymbol: '₹',
  formalName: 'INR',
  financialYearFrom: '2024-04-01',
  booksBeginningFrom: '2024-04-01',
  pan: '',
  gstin: '',
  theme: 'prime',
};

// Canonical 28 Tally Groups
export const TALLY_CANONICAL_GROUPS: Group[] = [
  // 15 Primary Groups
  { id: 'grp_capital', name: 'Capital Account', parentGroupId: null, nature: 'Liabilities', affectsGrossProfit: false, isPrimary: true },
  { id: 'grp_loans_liab', name: 'Loans (Liability)', parentGroupId: null, nature: 'Liabilities', affectsGrossProfit: false, isPrimary: true },
  { id: 'grp_curr_liab', name: 'Current Liabilities', parentGroupId: null, nature: 'Liabilities', affectsGrossProfit: false, isPrimary: true },
  { id: 'grp_fixed_assets', name: 'Fixed Assets', parentGroupId: null, nature: 'Assets', affectsGrossProfit: false, isPrimary: true },
  { id: 'grp_curr_assets', name: 'Current Assets', parentGroupId: null, nature: 'Assets', affectsGrossProfit: false, isPrimary: true },
  { id: 'grp_investments', name: 'Investments', parentGroupId: null, nature: 'Assets', affectsGrossProfit: false, isPrimary: true },
  { id: 'grp_direct_exp', name: 'Direct Expenses', parentGroupId: null, nature: 'Expenses', affectsGrossProfit: true, isPrimary: true },
  { id: 'grp_indirect_exp', name: 'Indirect Expenses', parentGroupId: null, nature: 'Expenses', affectsGrossProfit: false, isPrimary: true },
  { id: 'grp_direct_inc', name: 'Direct Incomes', parentGroupId: null, nature: 'Income', affectsGrossProfit: true, isPrimary: true },
  { id: 'grp_indirect_inc', name: 'Indirect Incomes', parentGroupId: null, nature: 'Income', affectsGrossProfit: false, isPrimary: true },
  { id: 'grp_suspense', name: 'Suspense A/c', parentGroupId: null, nature: 'Liabilities', affectsGrossProfit: false, isPrimary: true },
  { id: 'grp_misc_exp', name: 'Misc. Expenses (Asset)', parentGroupId: null, nature: 'Assets', affectsGrossProfit: false, isPrimary: true },
  { id: 'grp_branch_div', name: 'Branch / Divisions', parentGroupId: null, nature: 'Liabilities', affectsGrossProfit: false, isPrimary: true },
  { id: 'grp_sales_acc', name: 'Sales Accounts', parentGroupId: null, nature: 'Income', affectsGrossProfit: true, isPrimary: true },
  { id: 'grp_purch_acc', name: 'Purchase Accounts', parentGroupId: null, nature: 'Expenses', affectsGrossProfit: true, isPrimary: true },

  // 13 Sub-Groups (Secondary)
  { id: 'grp_reserves', name: 'Reserves & Surplus', parentGroupId: 'grp_capital', nature: 'Liabilities', affectsGrossProfit: false, isPrimary: false },
  { id: 'grp_bank_od', name: 'Bank OD A/c', parentGroupId: 'grp_loans_liab', nature: 'Liabilities', affectsGrossProfit: false, isPrimary: false },
  { id: 'grp_secured_loans', name: 'Secured Loans', parentGroupId: 'grp_loans_liab', nature: 'Liabilities', affectsGrossProfit: false, isPrimary: false },
  { id: 'grp_unsecured_loans', name: 'Unsecured Loans', parentGroupId: 'grp_loans_liab', nature: 'Liabilities', affectsGrossProfit: false, isPrimary: false },
  { id: 'grp_duties_taxes', name: 'Duties & Taxes', parentGroupId: 'grp_curr_liab', nature: 'Liabilities', affectsGrossProfit: false, isPrimary: false },
  { id: 'grp_provisions', name: 'Provisions', parentGroupId: 'grp_curr_liab', nature: 'Liabilities', affectsGrossProfit: false, isPrimary: false },
  { id: 'grp_sundry_creditors', name: 'Sundry Creditors', parentGroupId: 'grp_curr_liab', nature: 'Liabilities', affectsGrossProfit: false, isPrimary: false },
  { id: 'grp_bank_accounts', name: 'Bank Accounts', parentGroupId: 'grp_curr_assets', nature: 'Assets', affectsGrossProfit: false, isPrimary: false },
  { id: 'grp_cash_in_hand', name: 'Cash-in-hand', parentGroupId: 'grp_curr_assets', nature: 'Assets', affectsGrossProfit: false, isPrimary: false },
  { id: 'grp_deposits_asset', name: 'Deposits (Asset)', parentGroupId: 'grp_curr_assets', nature: 'Assets', affectsGrossProfit: false, isPrimary: false },
  { id: 'grp_loans_adv_asset', name: 'Loans & Advances (Asset)', parentGroupId: 'grp_curr_assets', nature: 'Assets', affectsGrossProfit: false, isPrimary: false },
  { id: 'grp_stock_in_hand', name: 'Stock-in-hand', parentGroupId: 'grp_curr_assets', nature: 'Assets', affectsGrossProfit: true, isPrimary: false },
  { id: 'grp_sundry_debtors', name: 'Sundry Debtors', parentGroupId: 'grp_curr_assets', nature: 'Assets', affectsGrossProfit: false, isPrimary: false },
];

export const INITIAL_LEDGERS: Ledger[] = [
  // Standard Cash & Profit/Loss (Clean 0 opening balances)
  {
    id: 'led_cash',
    name: 'Cash',
    alias: 'Cash A/c',
    groupId: 'grp_cash_in_hand',
    openingBalance: 0,
    openingBalanceType: 'Dr',
  },
  {
    id: 'led_pnl',
    name: 'Profit & Loss A/c',
    alias: 'P&L A/c',
    groupId: 'grp_reserves',
    openingBalance: 0,
    openingBalanceType: 'Cr',
  },

  // Standard Sales & Purchase Ledgers
  {
    id: 'led_sales_18',
    name: 'Sales Account @ 18% GST',
    alias: 'Sales',
    groupId: 'grp_sales_acc',
    openingBalance: 0,
    openingBalanceType: 'Cr',
  },
  {
    id: 'led_purchases_18',
    name: 'Purchase Account @ 18% GST',
    alias: 'Purchase',
    groupId: 'grp_purch_acc',
    openingBalance: 0,
    openingBalanceType: 'Dr',
  },

  // Standard Duties & Taxes (GST Input & Output)
  {
    id: 'led_cgst_input',
    name: 'Input CGST @ 9%',
    alias: 'Input CGST',
    groupId: 'grp_duties_taxes',
    openingBalance: 0,
    openingBalanceType: 'Dr',
  },
  {
    id: 'led_sgst_input',
    name: 'Input SGST @ 9%',
    alias: 'Input SGST',
    groupId: 'grp_duties_taxes',
    openingBalance: 0,
    openingBalanceType: 'Dr',
  },
  {
    id: 'led_igst_input',
    name: 'Input IGST @ 18%',
    alias: 'Input IGST',
    groupId: 'grp_duties_taxes',
    openingBalance: 0,
    openingBalanceType: 'Dr',
  },
  {
    id: 'led_cgst_output',
    name: 'Output CGST @ 9%',
    alias: 'Output CGST',
    groupId: 'grp_duties_taxes',
    openingBalance: 0,
    openingBalanceType: 'Cr',
  },
  {
    id: 'led_sgst_output',
    name: 'Output SGST @ 9%',
    alias: 'Output SGST',
    groupId: 'grp_duties_taxes',
    openingBalance: 0,
    openingBalanceType: 'Cr',
  },
  {
    id: 'led_igst_output',
    name: 'Output IGST @ 18%',
    alias: 'Output IGST',
    groupId: 'grp_duties_taxes',
    openingBalance: 0,
    openingBalanceType: 'Cr',
  },
  {
    id: 'led_round_off',
    name: 'Round Off A/c',
    alias: 'Rounding',
    groupId: 'grp_indirect_exp',
    openingBalance: 0,
    openingBalanceType: 'Dr',
  },
];

// -------------------------------------------------------------
// DEFAULT UNITS OF MEASURE
// -------------------------------------------------------------
export const DEFAULT_UNITS: UnitOfMeasure[] = [
  { id: 'uom_pcs', symbol: 'Pcs', formalName: 'Pieces', decimalPlaces: 0 },
  { id: 'uom_nos', symbol: 'Nos', formalName: 'Numbers', decimalPlaces: 0 },
  { id: 'uom_box', symbol: 'Box', formalName: 'Boxes', decimalPlaces: 0 },
  { id: 'uom_set', symbol: 'Set', formalName: 'Sets', decimalPlaces: 0 },
  { id: 'uom_kg', symbol: 'Kg', formalName: 'Kilograms', decimalPlaces: 2 },
  { id: 'uom_mtr', symbol: 'Mtr', formalName: 'Meters', decimalPlaces: 2 },
];

// -------------------------------------------------------------
// DEFAULT STOCK GROUPS (Clean slate - 0 demo groups)
// -------------------------------------------------------------
export const DEFAULT_STOCK_GROUPS: StockGroup[] = [];

// -------------------------------------------------------------
// DEFAULT STOCK ITEMS (Clean slate - 0 demo items)
// -------------------------------------------------------------
export const DEFAULT_STOCK_ITEMS: StockItem[] = [];

// -------------------------------------------------------------
// DEFAULT COMPANY BANK ACCOUNTS (Clean slate - 0 demo banks)
// -------------------------------------------------------------
export const DEFAULT_BANK_ACCOUNTS: CompanyBankAccount[] = [];
