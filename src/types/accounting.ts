export type GroupNature = 'Assets' | 'Liabilities' | 'Income' | 'Expenses';

export interface Group {
  id: string;
  name: string;
  parentGroupId: string | null;
  nature: GroupNature;
  affectsGrossProfit: boolean;
  isPrimary: boolean;
}

export type DrCr = 'Dr' | 'Cr';
export type ByTo = 'By' | 'To';

export interface MailingDetails {
  name: string;
  address: string;
  state: string;
  country: string;
  pinCode: string;
}

export interface TaxDetails {
  pan: string;
  registrationType: 'Regular' | 'Composition' | 'Unregistered' | 'Consumer';
  gstin: string;
}

export interface BankDetails {
  accountNo: string;
  ifscCode: string;
  bankName: string;
  branch: string;
}

export interface Ledger {
  id: string;
  name: string;
  alias?: string;
  groupId: string;
  openingBalance: number;
  openingBalanceType: DrCr;
  isCostCentresOn?: boolean;
  isBillByBill?: boolean;
  creditPeriodDays?: number;
  mailingDetails?: MailingDetails;
  taxDetails?: TaxDetails;
  bankDetails?: BankDetails;
  // Computed fields
  currentBalance?: number;
  currentBalanceType?: DrCr;
}

export type VoucherType =
  | 'Contra'     // F4
  | 'Payment'    // F5
  | 'Receipt'    // F6
  | 'Journal'    // F7
  | 'Sales'      // F8
  | 'Purchase'   // F9
  | 'DebitNote'  // Alt+F5
  | 'CreditNote';// Alt+F6

export type BillRefType = 'Agst Ref' | 'New Ref' | 'Advance' | 'On Account';

export interface BillAllocation {
  id: string;
  refType: BillRefType;
  refNo: string;
  amount: number;
  creditDays?: number;
  dueDate?: string;
}

export interface BankAllocation {
  transactionType: 'Cheque' | 'e-Fund Transfer' | 'NEFT' | 'RTGS' | 'IMPS' | 'UPI' | 'Demand Draft' | 'Others';
  instrumentNo?: string;
  instrumentDate?: string;
  bankName?: string;
  favoringName?: string;
}

export interface VoucherEntryLine {
  id: string;
  type: ByTo; // 'By' is Dr, 'To' is Cr
  ledgerId: string;
  ledgerName: string;
  amount: number;
  billAllocations?: BillAllocation[];
  bankAllocation?: BankAllocation;
}

export interface CashDenomination {
  note2000: number;
  note500: number;
  note200: number;
  note100: number;
  note50: number;
  note20: number;
  note10: number;
  note5: number;
  coins: number;
}

export interface BuyerConsigneeDetails {
  buyerName: string;
  address: string;
  state: string;
  gstin: string;
  placeOfSupply: string;
}

export interface TaxItemLine {
  id: string;
  ledgerId: string;
  ledgerName: string;
  rate: number;
  amount: number;
}

// -------------------------------------------------------------
// INVENTORY & STOCK MASTERS
// -------------------------------------------------------------
export interface UnitOfMeasure {
  id: string;
  symbol: string; // e.g. 'Pcs', 'Nos', 'Kg', 'Box', 'Mtr', 'Set', 'Ltr'
  formalName: string; // e.g. 'Pieces', 'Numbers', 'Kilograms', 'Boxes', 'Meters', 'Sets', 'Liters'
  decimalPlaces: number;
}

export interface StockGroup {
  id: string;
  name: string; // e.g. 'Computer Hardware', 'Peripherals', 'Electronics'
  parentGroupId: string | null;
  description?: string;
}

export interface StockItem {
  id: string;
  name: string;
  alias?: string;
  stockGroupId: string;
  uomId: string;
  partNumber?: string;
  hsnCode: string;
  gstRate: number; // e.g. 18, 12, 5, 28, 0
  openingQuantity: number;
  openingRate: number;
  openingValue: number;
  standardCost?: number; // Standard purchase rate
  standardPrice?: number; // Standard selling rate
  reorderLevel?: number;
  location?: string;
  description?: string;
  
  // Computed balance fields
  closingQuantity?: number;
  closingRate?: number;
  closingValue?: number;
  inwardQuantity?: number;
  inwardValue?: number;
  outwardQuantity?: number;
  outwardValue?: number;
}

// Line item inside Item Invoice (Sales / Purchase)
export interface InvoiceItemLine {
  id: string;
  stockItemId: string;
  itemName: string;
  hsnCode: string;
  quantity: number;
  uom: string; // e.g. 'Pcs'
  rate: number;
  discountPercent?: number;
  amount: number; // (quantity * rate) - discount
  gstRate: number;
  cgstAmount?: number;
  sgstAmount?: number;
  igstAmount?: number;
}

// -------------------------------------------------------------
// MULTI-BANK MASTER PER COMPANY
// -------------------------------------------------------------
export interface CompanyBankAccount {
  id: string;
  bankName: string; // e.g. 'HDFC Bank Ltd', 'State Bank of India', 'ICICI Bank Ltd'
  accountHolderName: string;
  accountNumber: string;
  ifscCode: string;
  branchName: string;
  swiftCode?: string;
  accountType: 'Current' | 'Savings' | 'Overdraft' | 'Cash Credit';
  openingBalance: number;
  openingBalanceType: DrCr;
  upiId?: string; // e.g. 'company@hdfcbank'
  isDefault: boolean; // Default bank printed on Sales Invoices
  ledgerId?: string; // Matching ledger in Bank Accounts
}

export type InvoiceMode = 'ItemInvoice' | 'AccountingInvoice' | 'AsVoucher';

export interface Voucher {
  id: string;
  voucherType: VoucherType;
  voucherNumber: string;
  date: string; // YYYY-MM-DD
  effectiveDate?: string;
  referenceNo?: string;
  referenceDate?: string;
  
  // Single Entry / Invoice Header Ledgers
  accountLedgerId?: string; // For Payment/Receipt/Contra single entry (Cash/Bank)
  partyLedgerId?: string;   // For Sales / Purchase invoice
  salesPurchaseLedgerId?: string; // Main Sales or Purchase Ledger

  // Detailed Lines (Dr/Cr)
  lines: VoucherEntryLine[];

  // Cash Denomination Breakdown (Contra / Cash vouchers)
  cashDenominations?: CashDenomination;

  // Invoice specifics
  isInvoiceMode?: boolean;
  invoiceMode?: InvoiceMode;
  itemLines?: InvoiceItemLine[]; // Stock Items in Invoice
  selectedBankId?: string; // Selected bank for print/settlement
  buyerDetails?: BuyerConsigneeDetails;
  taxLines?: TaxItemLine[];
  roundOff?: number;
  totalAmount: number;

  // Narration
  narration: string;
  createdAt: string;
}

export interface Company {
  id: string;
  name: string;
  mailingName: string;
  address: string;
  state: string;
  country: string;
  pinCode: string;
  telephone: string;
  email: string;
  currencySymbol: string;
  formalName: string;
  financialYearFrom: string; // e.g. 2024-04-01
  booksBeginningFrom: string; // e.g. 2024-04-01
  pan: string;
  gstin: string;
  theme: 'prime' | 'classic';
}

export interface CompanyDataset {
  company: Company;
  groups: Group[];
  ledgers: Ledger[];
  vouchers: Voucher[];
  stockGroups?: StockGroup[];
  units?: UnitOfMeasure[];
  stockItems?: StockItem[];
  bankAccounts?: CompanyBankAccount[];
}

export type ActiveScreen =
  | 'gateway'
  | 'voucher-entry'
  | 'day-book'
  | 'ledger-statement'
  | 'trial-balance'
  | 'profit-and-loss'
  | 'balance-sheet'
  | 'gst-reports'
  | 'outstanding-receivables'
  | 'outstanding-payables'
  | 'chart-of-accounts'
  | 'master-create-ledger'
  | 'master-alter-ledger'
  | 'cash-bank-book'
  | 'company-info'
  | 'stock-summary'
  | 'stock-items'
  | 'bank-accounts';
