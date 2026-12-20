import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode } from 'react';
import {
  Company,
  CompanyDataset,
  Group,
  Ledger,
  Voucher,
  VoucherType,
  ActiveScreen,
  UnitOfMeasure,
  StockGroup,
  StockItem,
  CompanyBankAccount,
} from '../types/accounting';
import {
  TALLY_CANONICAL_GROUPS,
  INITIAL_LEDGERS,
  DEFAULT_UNITS,
  DEFAULT_STOCK_GROUPS,
  DEFAULT_STOCK_ITEMS,
  DEFAULT_BANK_ACCOUNTS,
} from '../data/tallyDefaultMasters';
import { INITIAL_MULTI_COMPANIES } from '../data/sampleCompanies';
import { getEnrichedLedgers, getEnrichedStockItems } from '../utils/accountingEngine';

export type SyncState = 'synced' | 'syncing' | 'offline';

interface AccountingContextType {
  // Database Sync & Integrity
  syncStatus: SyncState;
  lastSyncTime: string;
  forceSyncToDatabase: () => Promise<boolean>;

  // Multi-Company State & Methods
  companiesStore: Record<string, CompanyDataset>;
  companiesList: Company[];
  activeCompanyId: string;
  switchCompany: (companyId: string) => void;
  createCompany: (companyData: Omit<Company, 'id'>) => Company;
  deleteCompany: (companyId: string) => boolean;

  // Active Company Data
  company: Company;
  groups: Group[];
  ledgers: Ledger[];
  vouchers: Voucher[];
  enrichedLedgers: Ledger[];

  // Inventory Masters & Enriched Stock
  units: UnitOfMeasure[];
  stockGroups: StockGroup[];
  stockItems: StockItem[];
  enrichedStockItems: StockItem[];
  addStockItem: (item: Omit<StockItem, 'id'>) => StockItem;
  updateStockItem: (item: StockItem) => void;
  deleteStockItem: (id: string) => boolean;
  addStockGroup: (group: Omit<StockGroup, 'id'>) => StockGroup;
  addUnitOfMeasure: (unit: Omit<UnitOfMeasure, 'id'>) => UnitOfMeasure;

  // Multiple Bank Accounts per Company
  bankAccounts: CompanyBankAccount[];
  addBankAccount: (bank: Omit<CompanyBankAccount, 'id'>) => CompanyBankAccount;
  updateBankAccount: (bank: CompanyBankAccount) => void;
  deleteBankAccount: (id: string) => boolean;
  setDefaultBankAccount: (id: string) => void;

  activeScreen: ActiveScreen;
  selectedVoucherType: VoucherType;
  editingVoucher: Voucher | null;
  selectedLedgerIdForStatement: string | null;
  currentDate: string;

  // Navigation
  setActiveScreen: (screen: ActiveScreen) => void;
  openVoucherEntry: (type: VoucherType, voucherToEdit?: Voucher | null) => void;
  openLedgerStatement: (ledgerId: string) => void;
  setCurrentDate: (date: string) => void;

  // Masters
  addLedger: (ledger: Omit<Ledger, 'id'>) => Ledger;
  updateLedger: (ledger: Ledger) => void;
  deleteLedger: (id: string) => boolean;
  addGroup: (group: Omit<Group, 'id'>) => Group;

  // Vouchers
  addVoucher: (voucher: Omit<Voucher, 'id' | 'createdAt'>) => Voucher;
  updateVoucher: (voucher: Voucher) => void;
  deleteVoucher: (id: string) => void;
  getNextVoucherNumber: (type: VoucherType) => string;

  // Company Operations & Storage
  updateCompany: (updates: Partial<Company>) => void;
  toggleTheme: () => void;
  resetToSampleData: () => void;
  clearAllData: () => void;
  exportDataAsJSON: () => string;
  importDataFromJSON: (jsonStr: string) => boolean;
}

const AccountingContext = createContext<AccountingContextType | undefined>(undefined);

const MULTI_STORAGE_KEY = 'brt_prime_multicompany_store_v3_clean';
const ACTIVE_COMP_KEY = 'brt_prime_active_comp_id_v3_clean';

export function normalizeCompanyDataset(dataset: CompanyDataset): CompanyDataset {
  return {
    ...dataset,
    groups: Array.isArray(dataset.groups) && dataset.groups.length > 0 ? dataset.groups : TALLY_CANONICAL_GROUPS,
    ledgers: Array.isArray(dataset.ledgers) ? dataset.ledgers : INITIAL_LEDGERS,
    vouchers: Array.isArray(dataset.vouchers) ? dataset.vouchers : [],
    units: Array.isArray(dataset.units) && dataset.units.length > 0 ? dataset.units : DEFAULT_UNITS,
    stockGroups: Array.isArray(dataset.stockGroups) ? dataset.stockGroups : [],
    stockItems: Array.isArray(dataset.stockItems) ? dataset.stockItems : [],
    bankAccounts: Array.isArray(dataset.bankAccounts) ? dataset.bankAccounts : [],
  };
}

export function normalizeStore(store: Record<string, CompanyDataset>): Record<string, CompanyDataset> {
  const out: Record<string, CompanyDataset> = {};
  for (const [k, v] of Object.entries(store)) {
    out[k] = normalizeCompanyDataset(v);
  }
  return out;
}

export const AccountingProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [syncStatus, setSyncStatus] = useState<SyncState>('syncing');
  const [lastSyncTime, setLastSyncTime] = useState<string>(() => new Date().toLocaleTimeString());

  // Initialize multi-company database from localStorage or initial template
  const [companiesStore, setCompaniesStore] = useState<Record<string, CompanyDataset>>(() => {
    try {
      const saved = localStorage.getItem(MULTI_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object' && Object.keys(parsed).length > 0) {
          return normalizeStore(parsed);
        }
      }
      return INITIAL_MULTI_COMPANIES;
    } catch {
      return INITIAL_MULTI_COMPANIES;
    }
  });

  const [activeCompanyId, setActiveCompanyId] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(ACTIVE_COMP_KEY);
      if (saved && companiesStore[saved]) return saved;
      return Object.keys(companiesStore)[0] || 'comp_01';
    } catch {
      return 'comp_01';
    }
  });

  // Ensure active dataset exists
  const activeDataset: CompanyDataset = useMemo(() => {
    if (companiesStore[activeCompanyId]) {
      return companiesStore[activeCompanyId];
    }
    const firstKey = Object.keys(companiesStore)[0];
    return companiesStore[firstKey] || INITIAL_MULTI_COMPANIES['comp_01'];
  }, [companiesStore, activeCompanyId]);

  const company = activeDataset.company;
  const groups = activeDataset.groups || TALLY_CANONICAL_GROUPS;
  const ledgers = activeDataset.ledgers || INITIAL_LEDGERS;
  const vouchers = activeDataset.vouchers || [];
  const units = activeDataset.units || DEFAULT_UNITS;
  const stockGroups = activeDataset.stockGroups || [];
  const stockItems = activeDataset.stockItems || [];
  const bankAccounts = activeDataset.bankAccounts || [];

  const enrichedStockItems = useMemo(() => {
    return getEnrichedStockItems(stockItems, vouchers);
  }, [stockItems, vouchers]);

  const [activeScreen, setActiveScreen] = useState<ActiveScreen>('gateway');
  const [selectedVoucherType, setSelectedVoucherType] = useState<VoucherType>('Payment');
  const [editingVoucher, setEditingVoucher] = useState<Voucher | null>(null);
  const [selectedLedgerIdForStatement, setSelectedLedgerIdForStatement] = useState<string | null>(null);
  const [currentDate, setCurrentDate] = useState<string>('2024-04-30');

  // 1. Initial Load: Sync from Local Database File (server.js API)
  useEffect(() => {
    fetch('/api/sync')
      .then((res) => {
        if (res.ok) return res.json();
        throw new Error('Not found');
      })
      .then((data) => {
        if (data && data.companiesStore && Object.keys(data.companiesStore).length > 0) {
          const normalized = normalizeStore(data.companiesStore);
          setCompaniesStore(normalized);
          if (data.activeCompanyId && normalized[data.activeCompanyId]) {
            setActiveCompanyId(data.activeCompanyId);
          }
          setSyncStatus('synced');
          setLastSyncTime(new Date().toLocaleTimeString());
        }
      })
      .catch(() => {
        // Fallback to localStorage
        setSyncStatus('offline');
      });
  }, []);

  // 2. Persist multi-company store to localStorage AND physical local database file on EVERY edit
  useEffect(() => {
    try {
      localStorage.setItem(MULTI_STORAGE_KEY, JSON.stringify(companiesStore));
      localStorage.setItem(ACTIVE_COMP_KEY, activeCompanyId);
      setSyncStatus('syncing');

      // Send to local database endpoint for atomic physical disk write
      fetch('/api/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ activeCompanyId, companiesStore }),
      })
        .then((res) => {
          if (res.ok) {
            setSyncStatus('synced');
            setLastSyncTime(new Date().toLocaleTimeString());
          } else {
            setSyncStatus('offline');
          }
        })
        .catch(() => {
          setSyncStatus('offline');
        });
    } catch (e) {
      console.error('Error saving multi-company store:', e);
      setSyncStatus('offline');
    }
  }, [companiesStore, activeCompanyId]);

  // Explicit manual sync trigger
  const forceSyncToDatabase = async (): Promise<boolean> => {
    try {
      setSyncStatus('syncing');
      const res = await fetch('/api/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ activeCompanyId, companiesStore }),
      });
      if (res.ok) {
        setSyncStatus('synced');
        setLastSyncTime(new Date().toLocaleTimeString());
        return true;
      }
      setSyncStatus('offline');
      return false;
    } catch {
      setSyncStatus('offline');
      return false;
    }
  };

  // Companies List
  const companiesList = useMemo(() => {
    return Object.values(companiesStore).map((dataset) => dataset.company);
  }, [companiesStore]);

  // Switch Active Company
  const switchCompany = (companyId: string) => {
    if (companiesStore[companyId]) {
      setActiveCompanyId(companyId);
      setActiveScreen('gateway');
      setEditingVoucher(null);
      setSelectedLedgerIdForStatement(null);
    }
  };

  // Helper to update current company's dataset
  const updateCurrentDataset = (updates: Partial<CompanyDataset>) => {
    setCompaniesStore((prev) => {
      const current = prev[activeCompanyId] || activeDataset;
      return {
        ...prev,
        [activeCompanyId]: {
          ...current,
          ...updates,
        },
      };
    });
  };

  // Create a New Company (Strictly Clean - ZERO demo data)
  const createCompany = (companyData: Omit<Company, 'id'>): Company => {
    const newId = 'comp_' + Date.now();
    const newComp: Company = {
      ...companyData,
      id: newId,
    };

    // Standard initial clean ledgers (all opening balances = 0)
    const newLedgers: Ledger[] = [
      {
        id: `led_cash_${newId}`,
        name: 'Cash',
        alias: 'Cash A/c',
        groupId: 'grp_cash_in_hand',
        openingBalance: 0,
        openingBalanceType: 'Dr',
      },
      {
        id: `led_pnl_${newId}`,
        name: 'Profit & Loss A/c',
        alias: 'P&L A/c',
        groupId: 'grp_reserves',
        openingBalance: 0,
        openingBalanceType: 'Cr',
      },
      {
        id: `led_sales_${newId}`,
        name: 'Sales Account @ 18% GST',
        alias: 'Sales',
        groupId: 'grp_sales_acc',
        openingBalance: 0,
        openingBalanceType: 'Cr',
      },
      {
        id: `led_purch_${newId}`,
        name: 'Purchase Account @ 18% GST',
        alias: 'Purchase',
        groupId: 'grp_purch_acc',
        openingBalance: 0,
        openingBalanceType: 'Dr',
      },
      {
        id: `led_cgst_input_${newId}`,
        name: 'Input CGST @ 9%',
        alias: 'Input CGST',
        groupId: 'grp_duties_taxes',
        openingBalance: 0,
        openingBalanceType: 'Dr',
      },
      {
        id: `led_sgst_input_${newId}`,
        name: 'Input SGST @ 9%',
        alias: 'Input SGST',
        groupId: 'grp_duties_taxes',
        openingBalance: 0,
        openingBalanceType: 'Dr',
      },
      {
        id: `led_igst_input_${newId}`,
        name: 'Input IGST @ 18%',
        alias: 'Input IGST',
        groupId: 'grp_duties_taxes',
        openingBalance: 0,
        openingBalanceType: 'Dr',
      },
      {
        id: `led_cgst_output_${newId}`,
        name: 'Output CGST @ 9%',
        alias: 'Output CGST',
        groupId: 'grp_duties_taxes',
        openingBalance: 0,
        openingBalanceType: 'Cr',
      },
      {
        id: `led_sgst_output_${newId}`,
        name: 'Output SGST @ 9%',
        alias: 'Output SGST',
        groupId: 'grp_duties_taxes',
        openingBalance: 0,
        openingBalanceType: 'Cr',
      },
      {
        id: `led_igst_output_${newId}`,
        name: 'Output IGST @ 18%',
        alias: 'Output IGST',
        groupId: 'grp_duties_taxes',
        openingBalance: 0,
        openingBalanceType: 'Cr',
      },
      {
        id: `led_round_off_${newId}`,
        name: 'Round Off A/c',
        alias: 'Rounding',
        groupId: 'grp_indirect_exp',
        openingBalance: 0,
        openingBalanceType: 'Dr',
      },
    ];

    const newDataset: CompanyDataset = {
      company: newComp,
      groups: TALLY_CANONICAL_GROUPS,
      ledgers: newLedgers,
      vouchers: [],
      units: DEFAULT_UNITS,
      stockGroups: [],
      stockItems: [],
      bankAccounts: [],
    };

    setCompaniesStore((prev) => ({
      ...prev,
      [newId]: newDataset,
    }));

    setActiveCompanyId(newId);
    setActiveScreen('gateway');
    return newComp;
  };

  // Delete Company
  const deleteCompany = (companyId: string): boolean => {
    const keys = Object.keys(companiesStore);
    if (keys.length <= 1) {
      alert('Cannot delete this company. An accounting system must have at least one active company.');
      return false;
    }

    setCompaniesStore((prev) => {
      const next = { ...prev };
      delete next[companyId];
      return next;
    });

    if (activeCompanyId === companyId) {
      const remainingKeys = keys.filter((k) => k !== companyId);
      setActiveCompanyId(remainingKeys[0]);
    }

    return true;
  };

  // Enriched ledgers with real-time calculated balances for current company
  const enrichedLedgers = useMemo(() => {
    return getEnrichedLedgers(ledgers, vouchers);
  }, [ledgers, vouchers]);

  // Navigation helpers
  const openVoucherEntry = (type: VoucherType, voucherToEdit: Voucher | null = null) => {
    setSelectedVoucherType(type);
    setEditingVoucher(voucherToEdit);
    setActiveScreen('voucher-entry');
  };

  const openLedgerStatement = (ledgerId: string) => {
    setSelectedLedgerIdForStatement(ledgerId);
    setActiveScreen('ledger-statement');
  };

  // Next voucher number generator
  const getNextVoucherNumber = (type: VoucherType): string => {
    const matching = vouchers.filter((v) => v.voucherType === type);
    const maxNum = matching.reduce((max, v) => {
      const parsed = parseInt(v.voucherNumber, 10);
      return !isNaN(parsed) && parsed > max ? parsed : max;
    }, 0);
    return (maxNum + 1).toString();
  };

  // Masters management for active company
  const addLedger = (ledgerData: Omit<Ledger, 'id'>): Ledger => {
    const newId = 'led_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4);
    const newLedger: Ledger = {
      ...ledgerData,
      id: newId,
    };
    updateCurrentDataset({
      ledgers: [...ledgers, newLedger],
    });
    return newLedger;
  };

  const updateLedger = (updated: Ledger) => {
    updateCurrentDataset({
      ledgers: ledgers.map((l) => (l.id === updated.id ? updated : l)),
    });
  };

  const deleteLedger = (id: string): boolean => {
    const isUsed = vouchers.some((v) => v.lines.some((l) => l.ledgerId === id));
    if (isUsed) {
      alert('Cannot delete this ledger as it has existing accounting entries in vouchers.');
      return false;
    }
    updateCurrentDataset({
      ledgers: ledgers.filter((l) => l.id !== id),
    });
    return true;
  };

  const addGroup = (groupData: Omit<Group, 'id'>): Group => {
    const newId = 'grp_' + Date.now();
    const newGroup: Group = {
      ...groupData,
      id: newId,
    };
    updateCurrentDataset({
      groups: [...groups, newGroup],
    });
    return newGroup;
  };

  // Vouchers management for active company
  const addVoucher = (voucherData: Omit<Voucher, 'id' | 'createdAt'>): Voucher => {
    const newId = 'vch_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4);
    const newVoucher: Voucher = {
      ...voucherData,
      id: newId,
      createdAt: new Date().toISOString(),
    };
    updateCurrentDataset({
      vouchers: [newVoucher, ...vouchers],
    });
    return newVoucher;
  };

  const updateVoucher = (updated: Voucher) => {
    updateCurrentDataset({
      vouchers: vouchers.map((v) => (v.id === updated.id ? updated : v)),
    });
  };

  const deleteVoucher = (id: string) => {
    updateCurrentDataset({
      vouchers: vouchers.filter((v) => v.id !== id),
    });
  };

  // -------------------------------------------------------------
  // STOCK ITEMS & INVENTORY OPERATIONS
  // -------------------------------------------------------------
  const addStockItem = (itemData: Omit<StockItem, 'id'>): StockItem => {
    const newId = 'item_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4);
    const newItem: StockItem = {
      ...itemData,
      id: newId,
      openingValue: (itemData.openingQuantity || 0) * (itemData.openingRate || 0),
    };
    updateCurrentDataset({
      stockItems: [...stockItems, newItem],
    });
    return newItem;
  };

  const updateStockItem = (updated: StockItem) => {
    updateCurrentDataset({
      stockItems: stockItems.map((item) =>
        item.id === updated.id
          ? {
              ...updated,
              openingValue: (updated.openingQuantity || 0) * (updated.openingRate || 0),
            }
          : item
      ),
    });
  };

  const deleteStockItem = (id: string): boolean => {
    const isUsed = vouchers.some(
      (v) => v.itemLines && v.itemLines.some((l) => l.stockItemId === id)
    );
    if (isUsed) {
      alert('Cannot delete this stock item because it is referenced in recorded vouchers.');
      return false;
    }
    updateCurrentDataset({
      stockItems: stockItems.filter((item) => item.id !== id),
    });
    return true;
  };

  const addStockGroup = (groupData: Omit<StockGroup, 'id'>): StockGroup => {
    const newId = 'stk_grp_' + Date.now();
    const newGroup: StockGroup = {
      ...groupData,
      id: newId,
    };
    updateCurrentDataset({
      stockGroups: [...stockGroups, newGroup],
    });
    return newGroup;
  };

  const addUnitOfMeasure = (unitData: Omit<UnitOfMeasure, 'id'>): UnitOfMeasure => {
    const newId = 'uom_' + Date.now();
    const newUnit: UnitOfMeasure = {
      ...unitData,
      id: newId,
    };
    updateCurrentDataset({
      units: [...units, newUnit],
    });
    return newUnit;
  };

  // -------------------------------------------------------------
  // MULTIPLE BANK ACCOUNTS PER COMPANY OPERATIONS
  // -------------------------------------------------------------
  const addBankAccount = (bankData: Omit<CompanyBankAccount, 'id'>): CompanyBankAccount => {
    const newId = 'bank_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4);
    const newBank: CompanyBankAccount = {
      ...bankData,
      id: newId,
    };

    let existingBanks = [...bankAccounts];
    if (newBank.isDefault || existingBanks.length === 0) {
      existingBanks = existingBanks.map((b) => ({ ...b, isDefault: false }));
      newBank.isDefault = true;
    }

    // Auto-create ledger under 'grp_bank_accounts' if not already existing
    let updatedLedgers = [...ledgers];
    const ledgerName = `${newBank.bankName} (${newBank.accountNumber.slice(-4)})`;
    const existingLedger = updatedLedgers.find((l) => l.name.toLowerCase() === ledgerName.toLowerCase());

    if (!existingLedger && !newBank.ledgerId) {
      const newLedgerId = 'led_bank_' + Date.now();
      newBank.ledgerId = newLedgerId;
      updatedLedgers.push({
        id: newLedgerId,
        name: ledgerName,
        alias: newBank.bankName,
        groupId: 'grp_bank_accounts',
        openingBalance: newBank.openingBalance,
        openingBalanceType: newBank.openingBalanceType,
        bankDetails: {
          accountNo: newBank.accountNumber,
          ifscCode: newBank.ifscCode,
          bankName: newBank.bankName,
          branch: newBank.branchName,
        },
      });
    }

    updateCurrentDataset({
      ledgers: updatedLedgers,
      bankAccounts: [...existingBanks, newBank],
    });

    return newBank;
  };

  const updateBankAccount = (updated: CompanyBankAccount) => {
    let existingBanks = bankAccounts.map((b) => {
      if (b.id === updated.id) return updated;
      if (updated.isDefault) return { ...b, isDefault: false };
      return b;
    });

    let updatedLedgers = [...ledgers];
    if (updated.ledgerId) {
      updatedLedgers = updatedLedgers.map((l) => {
        if (l.id === updated.ledgerId) {
          return {
            ...l,
            openingBalance: updated.openingBalance,
            openingBalanceType: updated.openingBalanceType,
            bankDetails: {
              accountNo: updated.accountNumber,
              ifscCode: updated.ifscCode,
              bankName: updated.bankName,
              branch: updated.branchName,
            },
          };
        }
        return l;
      });
    }

    updateCurrentDataset({
      ledgers: updatedLedgers,
      bankAccounts: existingBanks,
    });
  };

  const deleteBankAccount = (id: string): boolean => {
    let remaining = bankAccounts.filter((b) => b.id !== id);
    if (remaining.length > 0 && !remaining.some((b) => b.isDefault)) {
      remaining[0] = { ...remaining[0], isDefault: true };
    }
    updateCurrentDataset({
      bankAccounts: remaining,
    });
    return true;
  };

  const setDefaultBankAccount = (id: string) => {
    const updatedBanks = bankAccounts.map((b) => ({
      ...b,
      isDefault: b.id === id,
    }));
    updateCurrentDataset({
      bankAccounts: updatedBanks,
    });
  };

  const updateCompany = (updates: Partial<Company>) => {
    updateCurrentDataset({
      company: { ...company, ...updates },
    });
  };

  const toggleTheme = () => {
    updateCompany({
      theme: company.theme === 'prime' ? 'classic' : 'prime',
    });
  };

  const resetToSampleData = () => {
    setCompaniesStore(INITIAL_MULTI_COMPANIES);
    setActiveCompanyId('comp_01');
    setActiveScreen('gateway');
  };

  const clearAllData = () => {
    updateCurrentDataset({
      vouchers: [],
      stockItems: [],
      stockGroups: [],
      bankAccounts: [],
      ledgers: INITIAL_LEDGERS,
    });
    setActiveScreen('gateway');
  };

  const exportDataAsJSON = (): string => {
    const backup = {
      version: '2.0-brt-prime',
      timestamp: new Date().toISOString(),
      activeCompanyId,
      companiesStore,
    };
    return JSON.stringify(backup, null, 2);
  };

  const importDataFromJSON = (jsonStr: string): boolean => {
    try {
      const data = JSON.parse(jsonStr);
      if (data.companiesStore && typeof data.companiesStore === 'object') {
        setCompaniesStore(data.companiesStore);
        if (data.activeCompanyId && data.companiesStore[data.activeCompanyId]) {
          setActiveCompanyId(data.activeCompanyId);
        } else {
          setActiveCompanyId(Object.keys(data.companiesStore)[0]);
        }
        setActiveScreen('gateway');
        return true;
      } else if (data.company && Array.isArray(data.ledgers)) {
        const newId = data.company.id || 'comp_' + Date.now();
        const dataset: CompanyDataset = {
          company: { ...data.company, id: newId },
          groups: data.groups || TALLY_CANONICAL_GROUPS,
          ledgers: data.ledgers,
          vouchers: data.vouchers || [],
        };
        setCompaniesStore((prev) => ({
          ...prev,
          [newId]: dataset,
        }));
        setActiveCompanyId(newId);
        setActiveScreen('gateway');
        return true;
      }
      return false;
    } catch (e) {
      console.error(e);
      return false;
    }
  };

  // Keyboard shortcut listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const isInput =
        target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT');

      // F3: Company Info / Select Company
      if (e.key === 'F3') {
        e.preventDefault();
        setActiveScreen('company-info');
        return;
      }

      // F4: Contra
      if (e.key === 'F4') {
        e.preventDefault();
        openVoucherEntry('Contra');
      }
      // F5 / Alt+F5
      else if (e.key === 'F5') {
        e.preventDefault();
        if (e.altKey) {
          openVoucherEntry('DebitNote');
        } else {
          openVoucherEntry('Payment');
        }
      }
      // F6 / Alt+F6
      else if (e.key === 'F6') {
        e.preventDefault();
        if (e.altKey) {
          openVoucherEntry('CreditNote');
        } else {
          openVoucherEntry('Receipt');
        }
      }
      // F7: Journal
      else if (e.key === 'F7') {
        e.preventDefault();
        openVoucherEntry('Journal');
      }
      // F8: Sales
      else if (e.key === 'F8') {
        e.preventDefault();
        openVoucherEntry('Sales');
      }
      // F9: Purchase
      else if (e.key === 'F9') {
        e.preventDefault();
        openVoucherEntry('Purchase');
      }
      // Escape: Go back to gateway
      else if (e.key === 'Escape' && !isInput) {
        if (activeScreen !== 'gateway') {
          e.preventDefault();
          setActiveScreen('gateway');
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeScreen]);

  return (
    <AccountingContext.Provider
      value={{
        syncStatus,
        lastSyncTime,
        forceSyncToDatabase,
        companiesStore,
        companiesList,
        activeCompanyId,
        switchCompany,
        createCompany,
        deleteCompany,
        company,
        groups,
        ledgers,
        vouchers,
        enrichedLedgers,
        units,
        stockGroups,
        stockItems,
        enrichedStockItems,
        addStockItem,
        updateStockItem,
        deleteStockItem,
        addStockGroup,
        addUnitOfMeasure,
        bankAccounts,
        addBankAccount,
        updateBankAccount,
        deleteBankAccount,
        setDefaultBankAccount,
        activeScreen,
        selectedVoucherType,
        editingVoucher,
        selectedLedgerIdForStatement,
        currentDate,
        setActiveScreen,
        openVoucherEntry,
        openLedgerStatement,
        setCurrentDate,
        addLedger,
        updateLedger,
        deleteLedger,
        addGroup,
        addVoucher,
        updateVoucher,
        deleteVoucher,
        getNextVoucherNumber,
        updateCompany,
        toggleTheme,
        resetToSampleData,
        clearAllData,
        exportDataAsJSON,
        importDataFromJSON,
      }}
    >
      {children}
    </AccountingContext.Provider>
  );
};

export const useAccounting = () => {
  const context = useContext(AccountingContext);
  if (!context) {
    throw new Error('useAccounting must be used within an AccountingProvider');
  }
  return context;
};
