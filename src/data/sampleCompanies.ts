import { Company, CompanyDataset } from '../types/accounting';
import {
  DEFAULT_COMPANY,
  TALLY_CANONICAL_GROUPS,
  INITIAL_LEDGERS,
  DEFAULT_UNITS,
  DEFAULT_STOCK_GROUPS,
  DEFAULT_STOCK_ITEMS,
  DEFAULT_BANK_ACCOUNTS,
} from './tallyDefaultMasters';
import { INITIAL_SAMPLE_VOUCHERS } from './sampleTransactions';

// Primary Default Company (Clean Slate)
export const COMPANY_1: Company = DEFAULT_COMPANY;

// Multi-Company Store - clean without any demo entries
export const INITIAL_MULTI_COMPANIES: Record<string, CompanyDataset> = {
  comp_01: {
    company: COMPANY_1,
    groups: TALLY_CANONICAL_GROUPS,
    ledgers: INITIAL_LEDGERS,
    vouchers: INITIAL_SAMPLE_VOUCHERS,
    units: DEFAULT_UNITS,
    stockGroups: DEFAULT_STOCK_GROUPS,
    stockItems: DEFAULT_STOCK_ITEMS,
    bankAccounts: DEFAULT_BANK_ACCOUNTS,
  },
};
