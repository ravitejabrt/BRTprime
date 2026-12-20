import React, { useState, useEffect, useMemo } from 'react';
import { useAccounting } from '../../context/AccountingContext';
import {
  VoucherType,
  VoucherEntryLine,
  ByTo,
  BillAllocation,
  BankAllocation,
  CashDenomination,
  BuyerConsigneeDetails,
  InvoiceItemLine,
} from '../../types/accounting';
import { numberToWordsIndian } from '../../utils/numberToWords';
import {
  Plus,
  Trash2,
  CheckCircle,
  FileSpreadsheet,
  Printer,
  Banknote,
  FileText,
  CreditCard,
  BookPlus,
  ArrowLeft,
  SlidersHorizontal,
  Package,
  Landmark,
  Boxes,
  Layers,
} from 'lucide-react';
import { CashDenominationModal } from '../common/CashDenominationModal';
import { BillAllocationModal } from '../common/BillAllocationModal';
import { BankAllocationModal } from '../common/BankAllocationModal';
import { LedgerCreateModal } from '../common/LedgerCreateModal';
import { PrintVoucherModal } from '../common/PrintVoucherModal';
import { StockItemModal } from '../inventory/StockItemModal';

export const VoucherEntryScreen: React.FC = () => {
  const {
    company,
    enrichedLedgers,
    enrichedStockItems,
    units,
    stockGroups,
    bankAccounts,
    selectedVoucherType,
    openVoucherEntry,
    editingVoucher,
    addVoucher,
    updateVoucher,
    getNextVoucherNumber,
    currentDate,
    setActiveScreen,
  } = useAccounting();

  const isClassic = company.theme === 'classic';

  // Entry Mode: 'item-invoice' (Stock Items), 'accounting-invoice' (Services/Ledgers), 'double' (Dr/Cr), 'single' (Account Mode)
  const [entryMode, setEntryMode] = useState<'item-invoice' | 'accounting-invoice' | 'double' | 'single'>(() => {
    if (selectedVoucherType === 'Sales' || selectedVoucherType === 'Purchase') {
      if (editingVoucher?.invoiceMode === 'AccountingInvoice') return 'accounting-invoice';
      return 'item-invoice';
    }
    if (selectedVoucherType === 'Journal') return 'double';
    if (selectedVoucherType === 'Payment' || selectedVoucherType === 'Receipt' || selectedVoucherType === 'Contra') {
      if (editingVoucher && !editingVoucher.accountLedgerId) return 'double';
      return 'single';
    }
    return 'double';
  });

  // Basic Header fields
  const [voucherNumber, setVoucherNumber] = useState<string>(() => {
    if (editingVoucher) return editingVoucher.voucherNumber;
    return getNextVoucherNumber(selectedVoucherType);
  });

  const [date, setDate] = useState<string>(() => {
    if (editingVoucher) return editingVoucher.date;
    return currentDate;
  });

  const [refNo, setRefNo] = useState<string>(editingVoucher?.referenceNo || '');
  const [refDate, setRefDate] = useState<string>(editingVoucher?.referenceDate || '');

  // Cash & Bank Ledgers
  const cashAndBankLedgers = useMemo(() => {
    return enrichedLedgers.filter(
      (l) => l.groupId === 'grp_cash_in_hand' || l.groupId === 'grp_bank_accounts'
    );
  }, [enrichedLedgers]);

  // Single-entry / Invoice Header Ledgers
  const [accountLedgerId, setAccountLedgerId] = useState<string>(() => {
    if (editingVoucher?.accountLedgerId) return editingVoucher.accountLedgerId;
    if (editingVoucher && editingVoucher.lines.length > 0) {
      if (selectedVoucherType === 'Payment') {
        const crLine = editingVoucher.lines.find((l) => l.type === 'To');
        if (crLine) return crLine.ledgerId;
      } else if (selectedVoucherType === 'Receipt') {
        const drLine = editingVoucher.lines.find((l) => l.type === 'By');
        if (drLine) return drLine.ledgerId;
      }
    }
    const cashOrBank = enrichedLedgers.find(
      (l) => l.groupId === 'grp_cash_in_hand' || l.groupId === 'grp_bank_accounts'
    );
    return cashOrBank ? cashOrBank.id : '';
  });

  // Single-Entry Particulars Lines (Payment & Receipt)
  const [singleLines, setSingleLines] = useState<VoucherEntryLine[]>(() => {
    if (editingVoucher && editingVoucher.lines.length > 0) {
      const accId = editingVoucher.accountLedgerId;
      if (accId) {
        const parts = editingVoucher.lines.filter((l) => l.ledgerId !== accId);
        if (parts.length > 0) return parts;
      } else {
        if (selectedVoucherType === 'Payment') {
          const parts = editingVoucher.lines.filter((l) => l.type === 'By');
          if (parts.length > 0) return parts;
        } else if (selectedVoucherType === 'Receipt') {
          const parts = editingVoucher.lines.filter((l) => l.type === 'To');
          if (parts.length > 0) return parts;
        }
      }
    }

    const isPayment = selectedVoucherType === 'Payment';
    const targetType: ByTo = isPayment ? 'By' : 'To';
    const firstLed = isPayment
      ? enrichedLedgers.find((l) => l.groupId === 'grp_indirect_exp' || l.groupId === 'grp_sundry_creditors' || l.groupId === 'grp_purch_acc') || enrichedLedgers[0]
      : enrichedLedgers.find((l) => l.groupId === 'grp_sundry_debtors' || l.groupId === 'grp_indirect_inc' || l.groupId === 'grp_sales_acc') || enrichedLedgers[0];

    return [
      {
        id: 'sline_' + Date.now() + '_1',
        type: targetType,
        ledgerId: firstLed ? firstLed.id : '',
        ledgerName: firstLed ? firstLed.name : '',
        amount: 0,
      },
    ];
  });

  const [partyLedgerId, setPartyLedgerId] = useState<string>(() => {
    if (editingVoucher?.partyLedgerId) return editingVoucher.partyLedgerId;
    const targetGroup = selectedVoucherType === 'Sales' ? 'grp_sundry_debtors' : 'grp_sundry_creditors';
    const party = enrichedLedgers.find((l) => l.groupId === targetGroup);
    return party ? party.id : '';
  });

  const [salesPurchaseLedgerId, setSalesPurchaseLedgerId] = useState<string>(() => {
    if (editingVoucher?.salesPurchaseLedgerId) return editingVoucher.salesPurchaseLedgerId;
    const targetGroup = selectedVoucherType === 'Sales' ? 'grp_sales_acc' : 'grp_purch_acc';
    const mainLed = enrichedLedgers.find((l) => l.groupId === targetGroup);
    return mainLed ? mainLed.id : '';
  });

  // Invoice Specifics: Buyer details
  const [buyerDetails, setBuyerDetails] = useState<BuyerConsigneeDetails>(() => {
    return (
      editingVoucher?.buyerDetails || {
        buyerName: '',
        address: '',
        state: 'Telangana',
        gstin: '',
        placeOfSupply: '36-Telangana',
      }
    );
  });

  // GST rate selector for invoice mode (0%, 5%, 12%, 18%, 28%)
  const [invoiceGstRate, setInvoiceGstRate] = useState<number>(18);
  const [invoiceTaxableAmount, setInvoiceTaxableAmount] = useState<number>(() => {
    if (editingVoucher) {
      const mainLine = editingVoucher.lines.find(
        (l) => l.ledgerId === editingVoucher.salesPurchaseLedgerId
      );
      return mainLine ? mainLine.amount : editingVoucher.totalAmount;
    }
    return 10000;
  });

  // Selected Bank to print on invoice (Multiple Banks Support)
  const [selectedBankId, setSelectedBankId] = useState<string>(() => {
    if (editingVoucher?.selectedBankId) return editingVoucher.selectedBankId;
    const def = bankAccounts.find((b) => b.isDefault) || bankAccounts[0];
    return def ? def.id : '';
  });

  // Stock Items Table State for Item Invoice Mode
  const [itemLines, setItemLines] = useState<InvoiceItemLine[]>(() => {
    if (editingVoucher?.itemLines && editingVoucher.itemLines.length > 0) {
      return editingVoucher.itemLines;
    }
    if (enrichedStockItems.length === 0) {
      return [];
    }
    const defaultItem = enrichedStockItems[0];
    const isSales = selectedVoucherType === 'Sales';
    const rate = defaultItem
      ? isSales
        ? defaultItem.standardPrice || defaultItem.openingRate || 0
        : defaultItem.standardCost || defaultItem.openingRate || 0
      : 0;
    const uom = defaultItem
      ? units.find((u) => u.id === defaultItem.uomId)?.symbol || 'Pcs'
      : 'Pcs';

    return [
      {
        id: 'inv_item_' + Date.now() + '_1',
        stockItemId: defaultItem ? defaultItem.id : '',
        itemName: defaultItem ? defaultItem.name : '',
        hsnCode: defaultItem ? defaultItem.hsnCode : '',
        quantity: 1,
        uom,
        rate,
        discountPercent: 0,
        amount: rate,
        gstRate: defaultItem ? defaultItem.gstRate : 18,
      },
    ];
  });

  // Sub-modal states
  const [showStockItemModal, setShowStockItemModal] = useState(false);

  // Detailed Lines (Dr/Cr)
  const [lines, setLines] = useState<VoucherEntryLine[]>(() => {
    if (editingVoucher && editingVoucher.lines.length > 0) {
      return editingVoucher.lines;
    }

    // Default 2 lines based on voucher type
    if (selectedVoucherType === 'Payment') {
      const expLedger = enrichedLedgers.find((l) => l.groupId === 'grp_indirect_exp' || l.groupId === 'grp_sundry_creditors') || enrichedLedgers[0];
      const cashOrBank = enrichedLedgers.find((l) => l.groupId === 'grp_cash_in_hand' || l.groupId === 'grp_bank_accounts') || enrichedLedgers[0];
      return [
        {
          id: 'line_' + Date.now() + '_1',
          type: 'By', // Dr (Payment option: Debit)
          ledgerId: expLedger ? expLedger.id : '',
          ledgerName: expLedger ? expLedger.name : '',
          amount: 0,
        },
        {
          id: 'line_' + Date.now() + '_2',
          type: 'To', // Cr (Cash/Bank source)
          ledgerId: cashOrBank ? cashOrBank.id : '',
          ledgerName: cashOrBank ? cashOrBank.name : '',
          amount: 0,
        },
      ];
    }

    if (selectedVoucherType === 'Receipt') {
      const debtor = enrichedLedgers.find((l) => l.groupId === 'grp_sundry_debtors' || l.groupId === 'grp_indirect_inc') || enrichedLedgers[0];
      const bankOrCash = enrichedLedgers.find((l) => l.groupId === 'grp_bank_accounts' || l.groupId === 'grp_cash_in_hand') || enrichedLedgers[0];
      return [
        {
          id: 'line_' + Date.now() + '_1',
          type: 'To', // Cr (Receipt option: Credit only!)
          ledgerId: debtor ? debtor.id : '',
          ledgerName: debtor ? debtor.name : '',
          amount: 0,
        },
        {
          id: 'line_' + Date.now() + '_2',
          type: 'By', // Dr (Cash/Bank destination)
          ledgerId: bankOrCash ? bankOrCash.id : '',
          ledgerName: bankOrCash ? bankOrCash.name : '',
          amount: 0,
        },
      ];
    }

    if (selectedVoucherType === 'Contra') {
      const bank = enrichedLedgers.find((l) => l.groupId === 'grp_bank_accounts') || enrichedLedgers[0];
      const cash = enrichedLedgers.find((l) => l.groupId === 'grp_cash_in_hand') || enrichedLedgers[0];
      return [
        {
          id: 'line_' + Date.now() + '_1',
          type: 'By', // Dr Bank
          ledgerId: bank ? bank.id : '',
          ledgerName: bank ? bank.name : '',
          amount: 0,
        },
        {
          id: 'line_' + Date.now() + '_2',
          type: 'To', // Cr Cash
          ledgerId: cash ? cash.id : '',
          ledgerName: cash ? cash.name : '',
          amount: 0,
        },
      ];
    }

    // Default 2 empty lines
    const l1 = enrichedLedgers[0];
    const l2 = enrichedLedgers[1] || enrichedLedgers[0];
    return [
      {
        id: 'line_' + Date.now() + '_1',
        type: 'By',
        ledgerId: l1.id,
        ledgerName: l1.name,
        amount: 0,
      },
      {
        id: 'line_' + Date.now() + '_2',
        type: 'To',
        ledgerId: l2.id,
        ledgerName: l2.name,
        amount: 0,
      },
    ];
  });

  const [narration, setNarration] = useState<string>(editingVoucher?.narration || '');
  const [cashDenominations, setCashDenominations] = useState<CashDenomination | undefined>(
    editingVoucher?.cashDenominations
  );

  // Sub-modal states
  const [showDenominationModal, setShowDenominationModal] = useState(false);
  const [showBillModalForLineId, setShowBillModalForLineId] = useState<string | null>(null);
  const [showBankModalForLineId, setShowBankModalForLineId] = useState<string | null>(null);
  const [showLedgerCreateModal, setShowLedgerCreateModal] = useState(false);
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [savedVoucherForPrint, setSavedVoucherForPrint] = useState<any>(null);

  // Filter allowed ledgers for Contra voucher (Strictly Cash & Bank only!)
  const availableLedgers = useMemo(() => {
    if (selectedVoucherType === 'Contra') {
      return enrichedLedgers.filter(
        (l) => l.groupId === 'grp_cash_in_hand' || l.groupId === 'grp_bank_accounts'
      );
    }
    return enrichedLedgers;
  }, [enrichedLedgers, selectedVoucherType]);

  // Update party buyer details when party changes
  useEffect(() => {
    if (partyLedgerId) {
      const party = enrichedLedgers.find((l) => l.id === partyLedgerId);
      if (party) {
        setBuyerDetails({
          buyerName: party.mailingDetails?.name || party.name,
          address: party.mailingDetails?.address || '',
          state: party.mailingDetails?.state || 'Telangana',
          gstin: party.taxDetails?.gstin || '',
          placeOfSupply: party.mailingDetails?.state ? `36-${party.mailingDetails.state}` : '36-Telangana',
        });
      }
    }
  }, [partyLedgerId, enrichedLedgers]);

  // Item Lines helpers for Item Invoice mode
  const handleAddItemLine = () => {
    const nextItem = enrichedStockItems[0];
    const isSales = selectedVoucherType === 'Sales';
    const rate = nextItem
      ? isSales
        ? nextItem.standardPrice || nextItem.openingRate || 1000
        : nextItem.standardCost || nextItem.openingRate || 1000
      : 1000;
    const uom = nextItem ? units.find((u) => u.id === nextItem.uomId)?.symbol || 'Pcs' : 'Pcs';

    setItemLines((prev) => [
      ...prev,
      {
        id: 'inv_item_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
        stockItemId: nextItem ? nextItem.id : '',
        itemName: nextItem ? nextItem.name : '',
        hsnCode: nextItem ? nextItem.hsnCode : '',
        quantity: 1,
        uom,
        rate,
        discountPercent: 0,
        amount: rate,
        gstRate: nextItem ? nextItem.gstRate : 18,
      },
    ]);
  };

  const handleRemoveItemLine = (id: string) => {
    setItemLines((prev) => prev.filter((item) => item.id !== id));
  };

  const handleItemLineChange = (id: string, field: keyof InvoiceItemLine, val: any) => {
    setItemLines((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;

        if (field === 'stockItemId') {
          const selected = enrichedStockItems.find((s) => s.id === val);
          if (selected) {
            const isSales = selectedVoucherType === 'Sales';
            const rate = isSales
              ? selected.standardPrice || selected.openingRate || 1000
              : selected.standardCost || selected.openingRate || 1000;
            const uom = units.find((u) => u.id === selected.uomId)?.symbol || 'Pcs';
            const qty = item.quantity || 1;
            const disc = item.discountPercent || 0;
            const amt = Math.max(0, qty * rate * (1 - disc / 100));

            return {
              ...item,
              stockItemId: selected.id,
              itemName: selected.name,
              hsnCode: selected.hsnCode,
              gstRate: selected.gstRate,
              uom,
              rate,
              amount: Math.round(amt * 100) / 100,
            };
          }
        }

        const updated = { ...item, [field]: val };
        if (field === 'quantity' || field === 'rate' || field === 'discountPercent') {
          const q = Number(updated.quantity) || 0;
          const r = Number(updated.rate) || 0;
          const d = Number(updated.discountPercent) || 0;
          updated.amount = Math.round(Math.max(0, q * r * (1 - d / 100)) * 100) / 100;
        }

        return updated;
      })
    );
  };

  // Invoice Mode Total & Tax calculation (for Item Invoice and Accounting Invoice)
  const invoiceTaxDetails = useMemo(() => {
    if (entryMode === 'double' || entryMode === 'single') return null;

    const isInterstate =
      buyerDetails.state.trim().toLowerCase() !== company.state.trim().toLowerCase();

    let taxableTotal = 0;
    let cgstAmount = 0;
    let sgstAmount = 0;
    let igstAmount = 0;

    if (entryMode === 'item-invoice') {
      for (const item of itemLines) {
        const netAmt = Number(item.amount) || 0;
        taxableTotal += netAmt;

        const rate = Number(item.gstRate) || 0;
        if (isInterstate) {
          igstAmount += (netAmt * rate) / 100;
        } else {
          cgstAmount += (netAmt * (rate / 2)) / 100;
          sgstAmount += (netAmt * (rate / 2)) / 100;
        }
      }
    } else {
      taxableTotal = invoiceTaxableAmount;
      if (isInterstate) {
        igstAmount = (invoiceTaxableAmount * invoiceGstRate) / 100;
      } else {
        cgstAmount = (invoiceTaxableAmount * (invoiceGstRate / 2)) / 100;
        sgstAmount = (invoiceTaxableAmount * (invoiceGstRate / 2)) / 100;
      }
    }

    const rawTotal = taxableTotal + cgstAmount + sgstAmount + igstAmount;
    const roundedTotal = Math.round(rawTotal);
    const roundOff = Math.round((roundedTotal - rawTotal) * 100) / 100;

    return {
      isInterstate,
      taxableTotal,
      cgstAmount,
      sgstAmount,
      igstAmount,
      totalTax: cgstAmount + sgstAmount + igstAmount,
      roundOff,
      totalInvoiceAmount: roundedTotal,
    };
  }, [entryMode, itemLines, invoiceTaxableAmount, invoiceGstRate, buyerDetails.state, company.state]);

  // Total Debits and Credits calculation for Double-Entry
  const { totalDebit, totalCredit, isBalanced, difference } = useMemo(() => {
    let dSum = 0;
    let cSum = 0;

    for (const l of lines) {
      const amt = Number(l.amount) || 0;
      if (l.type === 'By') dSum += amt;
      else cSum += amt;
    }

    const diff = Math.abs(dSum - cSum);
    return {
      totalDebit: dSum,
      totalCredit: cSum,
      isBalanced: diff < 0.01 && dSum > 0,
      difference: diff,
    };
  }, [lines]);

  // Single-Entry Helpers (Payment & Receipt)
  const totalSingleAmount = useMemo(() => {
    return singleLines.reduce((sum, l) => sum + (Number(l.amount) || 0), 0);
  }, [singleLines]);

  const handleAddSingleLine = () => {
    const isPayment = selectedVoucherType === 'Payment';
    const targetType: ByTo = isPayment ? 'By' : 'To';
    const firstLed = isPayment
      ? enrichedLedgers.find((l) => l.groupId === 'grp_indirect_exp' || l.groupId === 'grp_sundry_creditors') || enrichedLedgers[0]
      : enrichedLedgers.find((l) => l.groupId === 'grp_sundry_debtors' || l.groupId === 'grp_indirect_inc') || enrichedLedgers[0];

    setSingleLines((prev) => [
      ...prev,
      {
        id: 'sline_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
        type: targetType,
        ledgerId: firstLed ? firstLed.id : '',
        ledgerName: firstLed ? firstLed.name : '',
        amount: 0,
      },
    ]);
  };

  const handleRemoveSingleLine = (id: string) => {
    if (singleLines.length <= 1) return;
    setSingleLines((prev) => prev.filter((l) => l.id !== id));
  };

  const handleSingleLineLedgerChange = (id: string, ledgerId: string) => {
    const sel = enrichedLedgers.find((l) => l.id === ledgerId);
    setSingleLines((prev) =>
      prev.map((l) => (l.id === id ? { ...l, ledgerId, ledgerName: sel ? sel.name : '' } : l))
    );
  };

  const handleSingleLineAmountChange = (id: string, amount: number) => {
    setSingleLines((prev) =>
      prev.map((l) => (l.id === id ? { ...l, amount } : l))
    );
  };

  const handleAllocationUpdate = (lineId: string, field: 'billAllocations' | 'bankAllocation', val: any) => {
    if (entryMode === 'single') {
      setSingleLines((prev) =>
        prev.map((l) => (l.id === lineId ? { ...l, [field]: val } : l))
      );
    } else {
      handleLineChange(lineId, field, val);
    }
  };

  const currentAllocationLine = useMemo(() => {
    const targetId = showBillModalForLineId || showBankModalForLineId;
    if (!targetId) return null;
    return (
      lines.find((l) => l.id === targetId) ||
      singleLines.find((l) => l.id === targetId) ||
      null
    );
  }, [showBillModalForLineId, showBankModalForLineId, lines, singleLines]);

  // Line helpers for Double-Entry
  const handleAddLine = (type: ByTo = 'To') => {
    const nextLedger = availableLedgers[0] || enrichedLedgers[0];
    const diff = Math.abs(totalDebit - totalCredit);
    const suggestAmount = diff > 0 ? diff : 0;

    setLines((prev) => [
      ...prev,
      {
        id: 'line_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
        type,
        ledgerId: nextLedger.id,
        ledgerName: nextLedger.name,
        amount: suggestAmount,
      },
    ]);
  };

  const handleRemoveLine = (id: string) => {
    if (lines.length <= 1) return;
    setLines((prev) => prev.filter((l) => l.id !== id));
  };

  const handleLineChange = (id: string, field: keyof VoucherEntryLine, value: any) => {
    setLines((prev) => {
      const updated = prev.map((line) => {
        if (line.id !== id) return line;

        if (field === 'ledgerId') {
          const selected = enrichedLedgers.find((l) => l.id === value);
          return {
            ...line,
            ledgerId: value,
            ledgerName: selected ? selected.name : '',
          };
        }

        return { ...line, [field]: value };
      });

      // Auto-fill other line if 2 lines and second line is 0 or equal to old amount
      if (field === 'amount' && updated.length === 2) {
        const changedIdx = updated.findIndex((l) => l.id === id);
        const otherIdx = changedIdx === 0 ? 1 : 0;
        if (changedIdx === 0 && (updated[otherIdx].amount === 0 || updated[otherIdx].amount === prev[0].amount)) {
          updated[otherIdx] = {
            ...updated[otherIdx],
            amount: value,
          };
        }
      }

      return updated;
    });
  };

  // Check if Cash ledger is used in voucher to prompt cash denomination
  const hasCashLedger = useMemo(() => {
    if (entryMode === 'single') {
      const accLed = enrichedLedgers.find((el) => el.id === accountLedgerId);
      return accLed?.groupId === 'grp_cash_in_hand';
    }
    return lines.some((l) => {
      const led = enrichedLedgers.find((el) => el.id === l.ledgerId);
      return led && led.groupId === 'grp_cash_in_hand';
    });
  }, [entryMode, accountLedgerId, lines, enrichedLedgers]);

  // Submit / Accept Voucher
  const handleAcceptVoucher = (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    if (entryMode === 'item-invoice' || entryMode === 'accounting-invoice') {
      // Build invoice lines automatically
      if (!partyLedgerId || !salesPurchaseLedgerId) {
        alert('Please select both Party Ledger and Sales/Purchase Ledger.');
        return;
      }

      if (entryMode === 'item-invoice') {
        if (itemLines.length === 0) {
          alert('Please add at least one stock item to the bill.');
          return;
        }
        for (const item of itemLines) {
          if (!item.stockItemId) {
            alert('Please select a Stock Item for every item row.');
            return;
          }
          if ((Number(item.quantity) || 0) <= 0) {
            alert(`Please enter a valid quantity greater than 0 for "${item.itemName}".`);
            return;
          }
        }
      }

      const party = enrichedLedgers.find((l) => l.id === partyLedgerId);
      const salesPurch = enrichedLedgers.find((l) => l.id === salesPurchaseLedgerId);
      const tax = invoiceTaxDetails!;

      const isSales = selectedVoucherType === 'Sales';
      const isPurchase = selectedVoucherType === 'Purchase';

      const generatedLines: VoucherEntryLine[] = [];

      // Line 1: Party (Debtor/Creditor)
      generatedLines.push({
        id: 'inv_line_party',
        type: isSales ? 'By' : 'To', // Dr Party for Sales, Cr Party for Purchase
        ledgerId: party!.id,
        ledgerName: party!.name,
        amount: tax.totalInvoiceAmount,
        billAllocations: [
          {
            id: 'bill_alloc_inv',
            refType: 'New Ref',
            refNo: refNo || (isSales ? `SLS-${voucherNumber}` : `PUR-${voucherNumber}`),
            amount: tax.totalInvoiceAmount,
            creditDays: party?.creditPeriodDays || 30,
          },
        ],
      });

      // Line 2: Sales or Purchase Account
      generatedLines.push({
        id: 'inv_line_sales_purch',
        type: isSales ? 'To' : 'By', // Cr Sales for Sales, Dr Purchase for Purchase
        ledgerId: salesPurch!.id,
        ledgerName: salesPurch!.name,
        amount: tax.taxableTotal,
      });

      // Tax Lines
      if (tax.isInterstate) {
        const igstLedger = enrichedLedgers.find(
          (l) => l.id === (isSales ? 'led_igst_output' : 'led_igst_input') ||
                 (l.groupId === 'grp_duties_taxes' && l.name.toLowerCase().includes('igst'))
        );
        if (igstLedger && tax.igstAmount > 0) {
          generatedLines.push({
            id: 'inv_line_igst',
            type: isSales ? 'To' : 'By',
            ledgerId: igstLedger.id,
            ledgerName: igstLedger.name,
            amount: Math.round(tax.igstAmount * 100) / 100,
          });
        }
      } else {
        const cgstLedger = enrichedLedgers.find(
          (l) => l.id === (isSales ? 'led_cgst_output' : 'led_cgst_input') ||
                 (l.groupId === 'grp_duties_taxes' && l.name.toLowerCase().includes('cgst'))
        );
        const sgstLedger = enrichedLedgers.find(
          (l) => l.id === (isSales ? 'led_sgst_output' : 'led_sgst_input') ||
                 (l.groupId === 'grp_duties_taxes' && l.name.toLowerCase().includes('sgst'))
        );

        if (cgstLedger && tax.cgstAmount > 0) {
          generatedLines.push({
            id: 'inv_line_cgst',
            type: isSales ? 'To' : 'By',
            ledgerId: cgstLedger.id,
            ledgerName: cgstLedger.name,
            amount: Math.round(tax.cgstAmount * 100) / 100,
          });
        }

        if (sgstLedger && tax.sgstAmount > 0) {
          generatedLines.push({
            id: 'inv_line_sgst',
            type: isSales ? 'To' : 'By',
            ledgerId: sgstLedger.id,
            ledgerName: sgstLedger.name,
            amount: Math.round(tax.sgstAmount * 100) / 100,
          });
        }
      }

      // Round off line if needed
      if (Math.abs(tax.roundOff) > 0) {
        const roundLedger = enrichedLedgers.find(
          (l) => l.id === 'led_round_off' || l.name.toLowerCase().includes('round')
        ) || enrichedLedgers[0];
        generatedLines.push({
          id: 'inv_line_round',
          type: isSales ? (tax.roundOff > 0 ? 'To' : 'By') : tax.roundOff > 0 ? 'By' : 'To',
          ledgerId: roundLedger.id,
          ledgerName: roundLedger.name,
          amount: Math.abs(tax.roundOff),
        });
      }

      const newVoucherData = {
        voucherType: selectedVoucherType,
        voucherNumber: voucherNumber.trim(),
        date,
        referenceNo: refNo.trim() || undefined,
        referenceDate: refDate || undefined,
        partyLedgerId,
        salesPurchaseLedgerId,
        isInvoiceMode: true,
        invoiceMode: entryMode === 'item-invoice' ? ('ItemInvoice' as const) : ('AccountingInvoice' as const),
        itemLines: entryMode === 'item-invoice' ? itemLines : undefined,
        selectedBankId: selectedBankId || undefined,
        buyerDetails,
        lines: generatedLines,
        totalAmount: tax.totalInvoiceAmount,
        narration: narration.trim(),
      };

      if (editingVoucher) {
        updateVoucher({ ...newVoucherData, id: editingVoucher.id, createdAt: editingVoucher.createdAt });
        setSavedVoucherForPrint({ ...newVoucherData, id: editingVoucher.id, createdAt: editingVoucher.createdAt });
      } else {
        const created = addVoucher(newVoucherData);
        setSavedVoucherForPrint(created);
      }

      alert(`Voucher ${voucherNumber} accepted successfully!`);
      setActiveScreen('day-book');
      return;
    }

    // Single Entry Mode (Payment / Receipt / Contra)
    if (entryMode === 'single') {
      if (!accountLedgerId) {
        alert('Please select the Cash or Bank Account in the Account header.');
        return;
      }
      const accLed = enrichedLedgers.find((l) => l.id === accountLedgerId);
      if (!accLed) {
        alert('Selected Account ledger not found.');
        return;
      }
      const validSingleLines = singleLines.filter((l) => Number(l.amount) > 0 && l.ledgerId);
      if (validSingleLines.length === 0) {
        alert('Please enter at least one particulars line with an amount greater than 0.');
        return;
      }

      const totalSingleAmt = validSingleLines.reduce((sum, l) => sum + Number(l.amount), 0);
      const isPayment = selectedVoucherType === 'Payment';

      const generatedLines: VoucherEntryLine[] = [
        ...validSingleLines.map((l) => ({
          ...l,
          type: isPayment ? ('By' as const) : ('To' as const),
          ledgerName: enrichedLedgers.find((el) => el.id === l.ledgerId)?.name || l.ledgerName,
        })),
        {
          id: 'acc_line_' + Date.now(),
          type: isPayment ? ('To' as const) : ('By' as const),
          ledgerId: accLed.id,
          ledgerName: accLed.name,
          amount: Math.round(totalSingleAmt * 100) / 100,
        },
      ];

      const newVoucherData = {
        voucherType: selectedVoucherType,
        voucherNumber: voucherNumber.trim(),
        date,
        referenceNo: refNo.trim() || undefined,
        referenceDate: refDate || undefined,
        accountLedgerId,
        lines: generatedLines,
        cashDenominations,
        totalAmount: Math.round(totalSingleAmt * 100) / 100,
        narration: narration.trim(),
      };

      if (editingVoucher) {
        updateVoucher({ ...newVoucherData, id: editingVoucher.id, createdAt: editingVoucher.createdAt });
        setSavedVoucherForPrint({ ...newVoucherData, id: editingVoucher.id, createdAt: editingVoucher.createdAt });
      } else {
        const created = addVoucher(newVoucherData);
        setSavedVoucherForPrint(created);
      }

      alert(`Voucher ${voucherNumber} accepted successfully!`);
      setActiveScreen('day-book');
      return;
    }

    // Double Entry Mode Validation
    if (!isBalanced) {
      alert(`Voucher is not balanced! Difference is ₹${difference.toFixed(2)}. Total Debit must equal Total Credit.`);
      return;
    }

    const newVoucherData = {
      voucherType: selectedVoucherType,
      voucherNumber: voucherNumber.trim(),
      date,
      referenceNo: refNo.trim() || undefined,
      referenceDate: refDate || undefined,
      accountLedgerId: undefined,
      lines,
      cashDenominations,
      totalAmount: totalDebit,
      narration: narration.trim(),
    };

    if (editingVoucher) {
      updateVoucher({ ...newVoucherData, id: editingVoucher.id, createdAt: editingVoucher.createdAt });
      setSavedVoucherForPrint({ ...newVoucherData, id: editingVoucher.id, createdAt: editingVoucher.createdAt });
    } else {
      const created = addVoucher(newVoucherData);
      setSavedVoucherForPrint(created);
    }

    alert(`Voucher ${voucherNumber} accepted successfully!`);
    setActiveScreen('day-book');
  };

  // Keyboard shortcut Ctrl+A to save, Alt+C to create ledger, Alt+P to print
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        handleAcceptVoucher();
      } else if (e.altKey && e.key.toLowerCase() === 'c') {
        e.preventDefault();
        setShowLedgerCreateModal(true);
      } else if (e.altKey && e.key.toLowerCase() === 'p') {
        e.preventDefault();
        setShowPrintModal(true);
      }
    };

    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  });

  const getVoucherThemeBadge = () => {
    switch (selectedVoucherType) {
      case 'Contra':
        return 'bg-blue-600 text-white border-blue-400';
      case 'Payment':
        return 'bg-amber-500 text-slate-950 border-amber-300 font-black';
      case 'Receipt':
        return 'bg-emerald-600 text-white border-emerald-400';
      case 'Journal':
        return 'bg-purple-600 text-white border-purple-400';
      case 'Sales':
        return 'bg-green-600 text-white border-green-400';
      case 'Purchase':
        return 'bg-indigo-600 text-white border-indigo-400';
      case 'DebitNote':
        return 'bg-rose-600 text-white border-rose-400';
      case 'CreditNote':
        return 'bg-teal-600 text-white border-teal-400';
    }
  };

  return (
    <div className="flex-1 p-3 md:p-5 flex flex-col max-w-5xl mx-auto w-full select-none text-xs">
      {/* Top Controls Bar */}
      <div className="flex items-center justify-between mb-3 bg-slate-900 border border-slate-700 p-2.5 rounded shadow-sm">
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setActiveScreen('gateway')}
            className="flex items-center gap-1 text-slate-400 hover:text-white px-2 py-1 rounded bg-slate-800 border border-slate-700"
            title="Press Esc to exit"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Esc (Gateway)</span>
          </button>

          {/* Voucher Type Badge */}
          <div className="flex items-center gap-2">
            <span
              className={`px-3 py-1 rounded text-xs font-bold uppercase tracking-wider border shadow-sm ${getVoucherThemeBadge()}`}
            >
              {selectedVoucherType} Voucher
            </span>
            <span className="font-mono text-slate-300 font-bold text-sm">
              No. {voucherNumber}
            </span>
          </div>
        </div>

        {/* Voucher Mode Switcher */}
        <div className="flex items-center space-x-2">
          {(selectedVoucherType === 'Sales' || selectedVoucherType === 'Purchase') && (
            <div className="flex items-center gap-1 bg-slate-800 p-0.5 rounded border border-slate-700">
              <button
                type="button"
                onClick={() => setEntryMode('item-invoice')}
                className={`px-2.5 py-1 rounded text-xs font-bold transition flex items-center gap-1 ${
                  entryMode === 'item-invoice'
                    ? 'bg-amber-500 text-slate-950 shadow'
                    : 'text-slate-300 hover:text-white'
                }`}
                title="Stock Items Invoice Mode"
              >
                <Package className="w-3 h-3" />
                <span>Item Invoice</span>
              </button>
              <button
                type="button"
                onClick={() => setEntryMode('accounting-invoice')}
                className={`px-2.5 py-1 rounded text-xs font-bold transition flex items-center gap-1 ${
                  entryMode === 'accounting-invoice'
                    ? 'bg-cyan-600 text-white shadow'
                    : 'text-slate-300 hover:text-white'
                }`}
                title="Services / Accounting Invoice Mode"
              >
                <SlidersHorizontal className="w-3 h-3" />
                <span>Accounting Invoice</span>
              </button>
              <button
                type="button"
                onClick={() => setEntryMode('double')}
                className={`px-2.5 py-1 rounded text-xs font-bold transition flex items-center gap-1 ${
                  entryMode === 'double'
                    ? 'bg-slate-700 text-white shadow'
                    : 'text-slate-300 hover:text-white'
                }`}
                title="Pure Dr/Cr Double-Entry Mode"
              >
                <span>As Voucher</span>
              </button>
            </div>
          )}

          {(selectedVoucherType === 'Payment' || selectedVoucherType === 'Receipt' || selectedVoucherType === 'Contra') && (
            <div className="flex items-center gap-1 bg-slate-800 p-0.5 rounded border border-slate-700">
              <button
                type="button"
                onClick={() => setEntryMode('single')}
                className={`px-2.5 py-1 rounded text-xs font-bold transition flex items-center gap-1 ${
                  entryMode === 'single'
                    ? 'bg-amber-500 text-slate-950 shadow'
                    : 'text-slate-300 hover:text-white'
                }`}
                title="Single Entry Mode (Standard Tally Mode with Account Header)"
              >
                <Layers className="w-3 h-3" />
                <span>Single Entry</span>
              </button>
              <button
                type="button"
                onClick={() => setEntryMode('double')}
                className={`px-2.5 py-1 rounded text-xs font-bold transition flex items-center gap-1 ${
                  entryMode === 'double'
                    ? 'bg-slate-700 text-white shadow'
                    : 'text-slate-300 hover:text-white'
                }`}
                title="Pure Dr/Cr Double-Entry Mode"
              >
                <span>As Voucher (Dr/Cr)</span>
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setShowLedgerCreateModal(true)}
            className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-amber-300 rounded border border-slate-600 font-semibold flex items-center gap-1"
            title="Press Alt+C to create new Ledger Master"
          >
            <BookPlus className="w-3.5 h-3.5 text-amber-400" />
            <span>New Ledger (Alt+C)</span>
          </button>

          {hasCashLedger && (
            <button
              type="button"
              onClick={() => setShowDenominationModal(true)}
              className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-emerald-400 rounded border border-slate-600 font-semibold flex items-center gap-1"
              title="Open Cash Denominations"
            >
              <Banknote className="w-3.5 h-3.5 text-emerald-400" />
              <span>Denominations</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Voucher Entry Box */}
      <div
        className={`flex-1 border-2 rounded shadow-2xl p-4 flex flex-col justify-between ${
          isClassic
            ? 'bg-emerald-950/95 border-emerald-700 text-amber-100'
            : 'bg-slate-900 border-slate-700 text-slate-100'
        }`}
      >
        <form onSubmit={handleAcceptVoucher} className="flex-1 flex flex-col justify-between space-y-4">
          {/* Header Row: Voucher No, Date, Ref No */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 bg-slate-800/80 p-3 rounded border border-slate-700">
            <div>
              <label className="block text-slate-400 mb-0.5">Voucher No:</label>
              <input
                type="text"
                value={voucherNumber}
                onChange={(e) => setVoucherNumber(e.target.value)}
                className="w-full bg-slate-900 border border-slate-600 rounded px-2.5 py-1 font-mono font-bold text-amber-300 focus:outline-none focus:border-amber-400"
              />
            </div>

            <div>
              <label className="block text-slate-400 mb-0.5">Voucher Date:</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-slate-900 border border-slate-600 rounded px-2.5 py-1 font-mono text-slate-100 focus:outline-none focus:border-amber-400"
              />
            </div>

            <div>
              <label className="block text-slate-400 mb-0.5">
                {selectedVoucherType === 'Purchase' ? 'Supplier Inv No:' : 'Reference / Inv No:'}
              </label>
              <input
                type="text"
                value={refNo}
                placeholder="e.g. INV/2024/01"
                onChange={(e) => setRefNo(e.target.value)}
                className="w-full bg-slate-900 border border-slate-600 rounded px-2.5 py-1 font-mono text-slate-100 focus:outline-none focus:border-amber-400"
              />
            </div>

            <div>
              <label className="block text-slate-400 mb-0.5">Ref Date:</label>
              <input
                type="date"
                value={refDate}
                onChange={(e) => setRefDate(e.target.value)}
                className="w-full bg-slate-900 border border-slate-600 rounded px-2.5 py-1 font-mono text-slate-100 focus:outline-none focus:border-amber-400"
              />
            </div>
          </div>

          {/* ======================================================== */}
          {/* ITEM INVOICE MODE (Sales / Purchase with Stock Items)    */}
          {/* ======================================================== */}
          {entryMode === 'item-invoice' && invoiceTaxDetails && (
            <div className="space-y-3 bg-slate-800/40 p-3 rounded border border-slate-700 flex-1">
              {/* Party, Ledger & Multiple Banks Selector */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    Party A/c Name:
                  </label>
                  <select
                    value={partyLedgerId}
                    onChange={(e) => setPartyLedgerId(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-600 rounded px-2.5 py-1.5 text-amber-300 font-semibold focus:outline-none focus:border-amber-400"
                  >
                    <option value="">-- Select Party Account --</option>
                    {enrichedLedgers.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.name} (Cur Bal: ₹{l.currentBalance?.toLocaleString('en-IN')} {l.currentBalanceType})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    {selectedVoucherType === 'Sales' ? 'Sales Ledger:' : 'Purchase Ledger:'}
                  </label>
                  <select
                    value={salesPurchaseLedgerId}
                    onChange={(e) => setSalesPurchaseLedgerId(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-600 rounded px-2.5 py-1.5 text-cyan-300 font-semibold focus:outline-none focus:border-amber-400"
                  >
                    <option value="">-- Select Sales / Purchase Ledger --</option>
                    {enrichedLedgers
                      .filter((l) =>
                        selectedVoucherType === 'Sales'
                          ? l.groupId === 'grp_sales_acc'
                          : l.groupId === 'grp_purch_acc'
                      )
                      .map((l) => (
                        <option key={l.id} value={l.id}>
                          {l.name}
                        </option>
                      ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1 flex items-center justify-between">
                    <span className="flex items-center gap-1">
                      <Landmark className="w-3.5 h-3.5 text-emerald-400" />
                      Print Bank on Bill:
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveScreen('bank-accounts')}
                      className="text-[10px] text-amber-400 hover:underline font-normal"
                    >
                      Manage Banks
                    </button>
                  </label>
                  <select
                    value={selectedBankId}
                    onChange={(e) => setSelectedBankId(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-600 rounded px-2.5 py-1.5 text-emerald-400 font-semibold focus:outline-none focus:border-amber-400"
                  >
                    {bankAccounts.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.bankName} - A/c {b.accountNumber.slice(-4)} ({b.branchName}){b.isDefault ? ' [Default]' : ''}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Buyer / Consignee details summary */}
              <div className="bg-slate-900/90 p-2.5 rounded border border-slate-700 text-xs grid grid-cols-1 md:grid-cols-3 gap-2">
                <div>
                  <span className="text-slate-400">Buyer Name:</span>
                  <input
                    type="text"
                    value={buyerDetails.buyerName}
                    onChange={(e) =>
                      setBuyerDetails((prev) => ({ ...prev, buyerName: e.target.value }))
                    }
                    className="w-full bg-slate-800 border border-slate-700 rounded px-2 py-0.5 mt-0.5 text-slate-200"
                  />
                </div>
                <div>
                  <span className="text-slate-400">Place of Supply (State):</span>
                  <input
                    type="text"
                    value={buyerDetails.state}
                    onChange={(e) =>
                      setBuyerDetails((prev) => ({ ...prev, state: e.target.value }))
                    }
                    className="w-full bg-slate-800 border border-slate-700 rounded px-2 py-0.5 mt-0.5 text-slate-200"
                  />
                </div>
                <div>
                  <span className="text-slate-400">GSTIN / UIN:</span>
                  <input
                    type="text"
                    value={buyerDetails.gstin}
                    onChange={(e) =>
                      setBuyerDetails((prev) => ({ ...prev, gstin: e.target.value }))
                    }
                    className="w-full bg-slate-800 border border-slate-700 rounded px-2 py-0.5 mt-0.5 font-mono uppercase text-emerald-400"
                  />
                </div>
              </div>

              {/* STOCK ITEMS (INVENTORY) TABLE */}
              <div className="bg-slate-900 border border-slate-700 rounded overflow-hidden">
                <div className="bg-slate-800 px-3 py-1.5 flex justify-between items-center border-b border-slate-700">
                  <span className="font-bold text-xs uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                    <Package className="w-3.5 h-3.5" />
                    Item Details (Stock Items, HSN, Qty, Rate, Amount)
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowStockItemModal(true)}
                      className="text-xs bg-slate-700 hover:bg-slate-600 px-2 py-0.5 rounded text-amber-300 font-semibold flex items-center gap-1"
                      title="Create new Stock Item Master (Alt+C)"
                    >
                      <Plus className="w-3 h-3 text-amber-400" /> New Item Master
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveScreen('stock-summary')}
                      className="text-[11px] text-cyan-400 hover:underline flex items-center gap-0.5"
                    >
                      <Boxes className="w-3 h-3" /> Stock Summary
                    </button>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-850 border-b border-slate-700 text-slate-400 font-bold uppercase text-[10px]">
                        <th className="py-1.5 px-2 border-r border-slate-700 w-8 text-center">#</th>
                        <th className="py-1.5 px-2.5 border-r border-slate-700">Name of Item</th>
                        <th className="py-1.5 px-2 border-r border-slate-700 w-24 text-center">HSN/SAC</th>
                        <th className="py-1.5 px-2 border-r border-slate-700 w-24 text-right">Quantity</th>
                        <th className="py-1.5 px-2 border-r border-slate-700 w-16 text-center">Unit</th>
                        <th className="py-1.5 px-2 border-r border-slate-700 w-24 text-right">Rate (₹)</th>
                        <th className="py-1.5 px-2 border-r border-slate-700 w-16 text-right">Disc %</th>
                        <th className="py-1.5 px-2.5 border-r border-slate-700 w-28 text-right">Amount (₹)</th>
                        <th className="py-1.5 px-1.5 w-10 text-center"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {itemLines.length === 0 ? (
                        <tr>
                          <td colSpan={8} className="py-6 text-center text-slate-400 italic bg-slate-800/20">
                            {enrichedStockItems.length === 0
                              ? 'No stock items created in this company yet. Click "+ New Item Master (Alt+C)" above to create your first stock item.'
                              : 'No item lines added yet. Click "+ Add Item Row" below to add stock items to this bill.'}
                          </td>
                        </tr>
                      ) : (
                        itemLines.map((line, idx) => (
                        <tr key={line.id} className="hover:bg-slate-800/40">
                          <td className="py-1 px-2 border-r border-slate-800 text-center font-mono text-slate-500">
                            {idx + 1}
                          </td>
                          <td className="py-1 px-2 border-r border-slate-800">
                            <select
                              value={line.stockItemId}
                              onChange={(e) =>
                                handleItemLineChange(line.id, 'stockItemId', e.target.value)
                              }
                              className="w-full bg-slate-800 border border-slate-700 rounded px-2 py-1 text-slate-100 font-semibold focus:outline-none focus:border-amber-400"
                            >
                              <option value="">-- Select Stock Item --</option>
                              {enrichedStockItems.map((item) => (
                                <option key={item.id} value={item.id}>
                                  {item.name} ({item.closingQuantity}{' '}
                                  {units.find((u) => u.id === item.uomId)?.symbol || 'Pcs'} in stock)
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="py-1 px-2 border-r border-slate-800">
                            <input
                              type="text"
                              value={line.hsnCode}
                              onChange={(e) =>
                                handleItemLineChange(line.id, 'hsnCode', e.target.value)
                              }
                              className="w-full bg-slate-800 border border-slate-700 rounded px-1.5 py-1 text-center font-mono text-slate-300"
                            />
                          </td>
                          <td className="py-1 px-2 border-r border-slate-800">
                            <input
                              type="number"
                              min="0.01"
                              step="0.01"
                              value={line.quantity || ''}
                              onChange={(e) =>
                                handleItemLineChange(
                                  line.id,
                                  'quantity',
                                  parseFloat(e.target.value) || 0
                                )
                              }
                              className="w-full bg-slate-800 border border-slate-700 rounded px-1.5 py-1 text-right font-mono font-bold text-slate-100"
                            />
                          </td>
                          <td className="py-1 px-2 border-r border-slate-800 text-center font-mono text-slate-400">
                            {line.uom}
                          </td>
                          <td className="py-1 px-2 border-r border-slate-800">
                            <input
                              type="number"
                              min="0"
                              step="0.01"
                              value={line.rate || ''}
                              onChange={(e) =>
                                handleItemLineChange(
                                  line.id,
                                  'rate',
                                  parseFloat(e.target.value) || 0
                                )
                              }
                              className="w-full bg-slate-800 border border-slate-700 rounded px-1.5 py-1 text-right font-mono text-slate-100"
                            />
                          </td>
                          <td className="py-1 px-2 border-r border-slate-800">
                            <input
                              type="number"
                              min="0"
                              max="100"
                              step="0.1"
                              value={line.discountPercent || ''}
                              onChange={(e) =>
                                handleItemLineChange(
                                  line.id,
                                  'discountPercent',
                                  parseFloat(e.target.value) || 0
                                )
                              }
                              placeholder="0"
                              className="w-full bg-slate-800 border border-slate-700 rounded px-1.5 py-1 text-right font-mono text-slate-300"
                            />
                          </td>
                          <td className="py-1 px-2.5 border-r border-slate-800 text-right font-mono font-bold text-amber-300">
                            ₹{line.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                          </td>
                          <td className="py-1 px-1.5 text-center">
                            <button
                              type="button"
                              onClick={() => handleRemoveItemLine(line.id)}
                              className="text-slate-500 hover:text-red-400 p-0.5"
                              title="Remove item row"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      )))}
                    </tbody>
                  </table>
                </div>

                <div className="p-2 bg-slate-800/80 border-t border-slate-700 flex justify-between items-center">
                  <button
                    type="button"
                    onClick={handleAddItemLine}
                    className="px-3 py-1 bg-slate-700 hover:bg-slate-600 text-amber-300 font-bold rounded flex items-center gap-1 text-xs"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Add Item Row</span>
                  </button>
                  <span className="text-xs font-mono font-bold text-slate-200">
                    Goods Subtotal: ₹{invoiceTaxDetails.taxableTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>

              {/* Duties, Taxes & Total Breakdown */}
              <div className="bg-slate-900/90 p-3 rounded border border-slate-700 space-y-1.5 font-mono text-xs">
                {invoiceTaxDetails.isInterstate ? (
                  <div className="flex justify-between text-indigo-300">
                    <span>Integrated Tax (IGST):</span>
                    <span>₹{invoiceTaxDetails.igstAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                  </div>
                ) : (
                  <>
                    <div className="flex justify-between text-cyan-300">
                      <span>Central Tax (CGST):</span>
                      <span>₹{invoiceTaxDetails.cgstAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                    </div>
                    <div className="flex justify-between text-cyan-300">
                      <span>State Tax (SGST):</span>
                      <span>₹{invoiceTaxDetails.sgstAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                    </div>
                  </>
                )}

                {Math.abs(invoiceTaxDetails.roundOff) > 0 && (
                  <div className="flex justify-between text-slate-400">
                    <span>Round Off:</span>
                    <span>₹{invoiceTaxDetails.roundOff.toFixed(2)}</span>
                  </div>
                )}

                <div className="flex justify-between text-base font-extrabold text-amber-300 pt-2 border-t border-slate-700">
                  <span>Grand Total Invoice Value:</span>
                  <span>₹{invoiceTaxDetails.totalInvoiceAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                </div>
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* ACCOUNTING INVOICE MODE (Services / Ledgers)              */}
          {/* ======================================================== */}
          {entryMode === 'accounting-invoice' && invoiceTaxDetails && (
            <div className="space-y-3 bg-slate-800/40 p-3 rounded border border-slate-700 flex-1">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    Party A/c Name:
                  </label>
                  <select
                    value={partyLedgerId}
                    onChange={(e) => setPartyLedgerId(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-600 rounded px-2.5 py-1.5 text-amber-300 font-semibold focus:outline-none focus:border-amber-400"
                  >
                    <option value="">-- Select Party Account --</option>
                    {enrichedLedgers.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.name} (Cur Bal: ₹{l.currentBalance?.toLocaleString('en-IN')} {l.currentBalanceType})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    {selectedVoucherType === 'Sales' ? 'Sales Ledger:' : 'Purchase Ledger:'}
                  </label>
                  <select
                    value={salesPurchaseLedgerId}
                    onChange={(e) => setSalesPurchaseLedgerId(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-600 rounded px-2.5 py-1.5 text-cyan-300 font-semibold focus:outline-none focus:border-amber-400"
                  >
                    <option value="">-- Select Ledger --</option>
                    {enrichedLedgers
                      .filter((l) =>
                        selectedVoucherType === 'Sales'
                          ? l.groupId === 'grp_sales_acc'
                          : l.groupId === 'grp_purch_acc'
                      )
                      .map((l) => (
                        <option key={l.id} value={l.id}>
                          {l.name}
                        </option>
                      ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    Print Bank on Bill:
                  </label>
                  <select
                    value={selectedBankId}
                    onChange={(e) => setSelectedBankId(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-600 rounded px-2.5 py-1.5 text-emerald-400 font-semibold focus:outline-none focus:border-amber-400"
                  >
                    {bankAccounts.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.bankName} - A/c {b.accountNumber.slice(-4)}{b.isDefault ? ' [Default]' : ''}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Taxable Amount & GST Calculation Table */}
              <div className="bg-slate-900/90 p-3 rounded border border-slate-700 space-y-2">
                <div className="flex justify-between items-center pb-2 border-b border-slate-700">
                  <div className="flex items-center gap-3">
                    <span className="font-semibold text-slate-300">Taxable Value:</span>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={invoiceTaxableAmount}
                      onChange={(e) => setInvoiceTaxableAmount(parseFloat(e.target.value) || 0)}
                      className="w-36 bg-slate-800 border border-slate-600 rounded px-2.5 py-1 text-right font-mono font-bold text-amber-300 text-sm focus:outline-none focus:border-amber-400"
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-slate-400">GST Rate:</span>
                    <select
                      value={invoiceGstRate}
                      onChange={(e) => setInvoiceGstRate(parseFloat(e.target.value))}
                      className="bg-slate-800 border border-slate-600 rounded px-2 py-1 text-slate-200 font-bold focus:outline-none"
                    >
                      <option value="0">0% (Nil)</option>
                      <option value="5">5% (2.5% + 2.5%)</option>
                      <option value="12">12% (6% + 6%)</option>
                      <option value="18">18% (9% + 9%)</option>
                      <option value="28">28% (14% + 14%)</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1 font-mono text-xs pt-1">
                  {invoiceTaxDetails.isInterstate ? (
                    <div className="flex justify-between text-indigo-300">
                      <span>Integrated Tax (IGST @ {invoiceGstRate}%):</span>
                      <span>₹{invoiceTaxDetails.igstAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                    </div>
                  ) : (
                    <>
                      <div className="flex justify-between text-cyan-300">
                        <span>Central Tax (CGST @ {invoiceGstRate / 2}%):</span>
                        <span>₹{invoiceTaxDetails.cgstAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                      </div>
                      <div className="flex justify-between text-cyan-300">
                        <span>State Tax (SGST @ {invoiceGstRate / 2}%):</span>
                        <span>₹{invoiceTaxDetails.sgstAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                      </div>
                    </>
                  )}

                  {Math.abs(invoiceTaxDetails.roundOff) > 0 && (
                    <div className="flex justify-between text-slate-400">
                      <span>Round Off:</span>
                      <span>₹{invoiceTaxDetails.roundOff.toFixed(2)}</span>
                    </div>
                  )}

                  <div className="flex justify-between text-base font-bold text-emerald-400 pt-2 border-t border-slate-700">
                    <span>Total Invoice Value:</span>
                    <span>₹{invoiceTaxDetails.totalInvoiceAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* SINGLE ENTRY MODE (Payment, Receipt, Contra)              */}
          {/* ======================================================== */}
          {entryMode === 'single' && (
            <div className="space-y-3 bg-slate-800/40 p-3 rounded border border-slate-700 flex-1 flex flex-col justify-between">
              <div>
                {/* Account Header Section */}
                <div className="bg-slate-900/95 p-3 rounded border border-slate-700 mb-3">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                    <div>
                      <label className="block text-slate-300 font-bold text-xs uppercase tracking-wider mb-1 flex items-center gap-2">
                        <Landmark className="w-4 h-4 text-emerald-400" />
                        <span>Account (Cash / Bank):</span>
                        <span className="text-[10px] text-slate-400 font-normal">
                          {selectedVoucherType === 'Payment'
                            ? '(Paid Out From - Credit)'
                            : selectedVoucherType === 'Receipt'
                            ? '(Received Into - Debit)'
                            : '(Destination Account)'}
                        </span>
                      </label>
                      <select
                        value={accountLedgerId}
                        onChange={(e) => setAccountLedgerId(e.target.value)}
                        className="w-full bg-slate-800 border border-slate-600 rounded px-3 py-1.5 text-emerald-300 font-bold focus:outline-none focus:border-amber-400 text-sm"
                      >
                        <option value="">-- Select Cash or Bank Account --</option>
                        {cashAndBankLedgers.map((l) => (
                          <option key={l.id} value={l.id}>
                            {l.name} (Cur Bal: ₹{l.currentBalance?.toLocaleString('en-IN', { minimumFractionDigits: 2 })} {l.currentBalanceType})
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Account Balance & Info Indicator */}
                    <div className="flex items-center justify-between md:justify-end gap-3 text-xs">
                      {accountLedgerId && (() => {
                        const accLedger = enrichedLedgers.find((l) => l.id === accountLedgerId);
                        return accLedger ? (
                          <div className="bg-slate-800 px-3 py-1.5 rounded border border-slate-700 text-right">
                            <span className="text-slate-400 block text-[10px]">Current Balance:</span>
                            <span className="font-mono font-bold text-amber-300 text-sm">
                              ₹{accLedger.currentBalance?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}{' '}
                              {accLedger.currentBalanceType}
                            </span>
                          </div>
                        ) : null;
                      })()}

                      <div className="p-2 rounded bg-slate-800/80 border border-slate-700 text-xs">
                        {selectedVoucherType === 'Payment' ? (
                          <span className="text-amber-400 font-semibold flex items-center gap-1.5">
                            <span>Payment Particulars:</span>
                            <span className="bg-amber-950 text-amber-300 px-2 py-0.5 rounded border border-amber-700 font-mono font-bold text-xs">
                              DEBIT (By / Dr)
                            </span>
                          </span>
                        ) : selectedVoucherType === 'Receipt' ? (
                          <span className="text-cyan-400 font-semibold flex items-center gap-1.5">
                            <span>Receipt Particulars:</span>
                            <span className="bg-cyan-950 text-cyan-300 px-2 py-0.5 rounded border border-cyan-700 font-mono font-bold text-xs">
                              CREDIT ONLY (To / Cr)
                            </span>
                          </span>
                        ) : (
                          <span className="text-slate-300 font-semibold">
                            Contra Transfer Mode
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Single Entry Particulars Table */}
                <div className="overflow-x-auto min-h-[160px]">
                  <table className="w-full text-xs text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-700 text-slate-400 uppercase text-[10px] bg-slate-800/80">
                        <th className="py-2 px-3 w-32 text-center">
                          {selectedVoucherType === 'Payment'
                            ? 'Option (Debit)'
                            : selectedVoucherType === 'Receipt'
                            ? 'Option (Credit Only)'
                            : 'Option'}
                        </th>
                        <th className="py-2 px-3">
                          {selectedVoucherType === 'Payment'
                            ? 'Particulars (Paid To / Debit Expense or Creditor)'
                            : selectedVoucherType === 'Receipt'
                            ? 'Particulars (Received From / Credit Only Customer or Income)'
                            : 'Particulars (Transfer Source Account)'}
                        </th>
                        <th className="py-2 px-3 w-44 text-right">
                          {selectedVoucherType === 'Payment'
                            ? 'Debit Amount (₹)'
                            : selectedVoucherType === 'Receipt'
                            ? 'Credit Amount (₹) [Credit Only]'
                            : 'Amount (₹)'}
                        </th>
                        <th className="py-2 px-2 w-28 text-center">Allocations</th>
                        <th className="py-2 px-1 w-8 text-center"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {singleLines.map((line) => {
                        const selLed = enrichedLedgers.find((l) => l.id === line.ledgerId);
                        const isPayment = selectedVoucherType === 'Payment';

                        return (
                          <tr key={line.id} className="hover:bg-slate-800/40 group">
                            {/* Option Column (Debit for Payment, Credit Only for Receipt) */}
                            <td className="py-2 px-3 text-center">
                              {isPayment ? (
                                <span className="inline-block px-3 py-1 rounded bg-amber-950 text-amber-300 border border-amber-700 font-bold font-mono text-xs shadow-sm" title="Payment option is strictly Debit (By / Dr)">
                                  By (Dr)
                                </span>
                              ) : (
                                <span className="inline-block px-3 py-1 rounded bg-cyan-950 text-cyan-300 border border-cyan-700 font-bold font-mono text-xs shadow-sm" title="Receipt option is strictly Credit only (To / Cr)">
                                  To (Cr)
                                </span>
                              )}
                            </td>

                            {/* Particulars Ledger Dropdown */}
                            <td className="py-2 px-3">
                              <select
                                value={line.ledgerId}
                                onChange={(e) => handleSingleLineLedgerChange(line.id, e.target.value)}
                                className="w-full bg-slate-900 border border-slate-600 rounded px-2.5 py-1.5 text-slate-100 font-semibold focus:outline-none focus:border-amber-400"
                              >
                                <option value="">-- Select Particulars Ledger --</option>
                                {availableLedgers.map((l) => (
                                  <option key={l.id} value={l.id}>
                                    {l.name}
                                  </option>
                                ))}
                              </select>
                              {selLed && (
                                <div className="text-[10px] text-slate-400 mt-0.5 pl-1">
                                  Cur Bal:{' '}
                                  <strong className="text-slate-300 font-mono">
                                    ₹{selLed.currentBalance?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}{' '}
                                    {selLed.currentBalanceType}
                                  </strong>
                                </div>
                              )}
                            </td>

                            {/* Amount Column */}
                            <td className="py-2 px-3 text-right">
                              <input
                                type="number"
                                step="0.01"
                                min="0"
                                value={line.amount === 0 ? '' : line.amount}
                                placeholder="0.00"
                                onChange={(e) =>
                                  handleSingleLineAmountChange(line.id, parseFloat(e.target.value) || 0)
                                }
                                className={`w-full bg-slate-900 border rounded px-2.5 py-1.5 text-right font-mono font-bold focus:outline-none text-sm ${
                                  isPayment
                                    ? 'border-slate-600 text-amber-300 focus:border-amber-400'
                                    : 'border-slate-600 text-cyan-300 focus:border-cyan-400'
                                }`}
                              />
                            </td>

                            {/* Allocations Popups (Bill / Bank) */}
                            <td className="py-2 px-2 text-center">
                              <div className="flex items-center justify-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => setShowBillModalForLineId(line.id)}
                                  className={`p-1 rounded border text-[10px] ${
                                    line.billAllocations && line.billAllocations.length > 0
                                      ? 'bg-blue-600 text-white border-blue-400'
                                      : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
                                  }`}
                                  title="Bill-wise allocations"
                                >
                                  Bill
                                </button>

                                <button
                                  type="button"
                                  onClick={() => setShowBankModalForLineId(line.id)}
                                  className={`p-1 rounded border text-[10px] ${
                                    line.bankAllocation
                                      ? 'bg-indigo-600 text-white border-indigo-400'
                                      : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
                                  }`}
                                  title="Bank / Cheque details"
                                >
                                  Bank
                                </button>
                              </div>
                            </td>

                            {/* Delete line */}
                            <td className="py-2 px-1 text-center">
                              {singleLines.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => handleRemoveSingleLine(line.id)}
                                  className="text-slate-500 hover:text-red-400 p-1"
                                  title="Delete Line"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Add Row Button */}
                <div className="mt-2 flex gap-2">
                  <button
                    type="button"
                    onClick={handleAddSingleLine}
                    className={`text-xs flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 rounded border font-semibold ${
                      selectedVoucherType === 'Payment'
                        ? 'text-amber-400 border-amber-700/50 hover:text-amber-300'
                        : 'text-cyan-400 border-cyan-700/50 hover:text-cyan-300'
                    }`}
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>
                      {selectedVoucherType === 'Payment'
                        ? '+ Add Debit (Dr) Payment Row'
                        : selectedVoucherType === 'Receipt'
                        ? '+ Add Credit (Cr) Receipt Row (Credit Only)'
                        : '+ Add Transfer Row'}
                    </span>
                  </button>
                </div>
              </div>

              {/* Single Entry Summary Bar */}
              <div className="bg-slate-800/90 p-2.5 rounded border border-slate-700 flex justify-between items-center text-xs mt-3">
                <div className="flex items-center space-x-4">
                  <span className="text-slate-400">Total Voucher Amount:</span>
                  <span className={`font-mono font-bold text-base ${
                    selectedVoucherType === 'Payment' ? 'text-amber-300' : 'text-cyan-300'
                  }`}>
                    ₹{totalSingleAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </span>
                  <span className="text-slate-400">
                    {selectedVoucherType === 'Payment' ? 'Particulars:' : selectedVoucherType === 'Receipt' ? 'Particulars:' : 'Particulars:'}
                  </span>
                  <span className={`font-mono font-bold text-xs px-2 py-0.5 rounded border ${
                    selectedVoucherType === 'Payment'
                      ? 'bg-amber-950 text-amber-300 border-amber-700'
                      : 'bg-cyan-950 text-cyan-300 border-cyan-700'
                  }`}>
                    {selectedVoucherType === 'Payment'
                      ? 'Debit (Dr / By)'
                      : selectedVoucherType === 'Receipt'
                      ? 'Credit Only (Cr / To)'
                      : 'Transfer'}
                  </span>
                </div>

                <div className="flex items-center space-x-2">
                  <span className="font-mono font-bold px-2 py-0.5 rounded text-xs bg-emerald-950 text-emerald-400 border border-emerald-700">
                    Auto-Balanced (Double-Entry Preserved)
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* DOUBLE ENTRY (BY / TO, DR / CR) MODE                     */}
          {/* ======================================================== */}
          {entryMode === 'double' && (
            <div className="flex-1 flex flex-col overflow-x-auto min-h-[220px]">
              {(selectedVoucherType === 'Payment' || selectedVoucherType === 'Receipt') && (
                <div className="mb-2 px-3 py-1.5 rounded bg-slate-800/60 border border-slate-700 text-xs flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-300">
                      {selectedVoucherType === 'Payment' ? 'Payment Entry Rule:' : 'Receipt Entry Rule:'}
                    </span>
                    <span className={selectedVoucherType === 'Payment' ? 'text-amber-400 font-semibold' : 'text-cyan-400 font-semibold'}>
                      {selectedVoucherType === 'Payment'
                        ? 'Particulars option is Debit (By / Dr) | Cash or Bank is Credit (To / Cr)'
                        : 'Particulars option is Credit Only (To / Cr) | Cash or Bank is Debit (By / Dr)'}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-400 italic">
                    Double-Entry As Voucher
                  </span>
                </div>
              )}

              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-700 text-slate-400 uppercase text-[10px] bg-slate-800/80">
                    <th className="py-2 px-2 w-24 text-center">
                      {selectedVoucherType === 'Payment'
                        ? 'Dr/Cr (Debit)'
                        : selectedVoucherType === 'Receipt'
                        ? 'Dr/Cr (Credit Only)'
                        : 'Dr/Cr'}
                    </th>
                    <th className="py-2 px-3">
                      {selectedVoucherType === 'Payment'
                        ? 'Particulars (Debit: Expense/Creditor | Credit: Cash/Bank)'
                        : selectedVoucherType === 'Receipt'
                        ? 'Particulars (Credit Only: Customer/Debtor | Debit: Cash/Bank)'
                        : 'Particulars (Ledger Name)'}
                    </th>
                    <th className="py-2 px-3 w-36 text-right">Debit (₹)</th>
                    <th className="py-2 px-3 w-36 text-right">Credit (₹)</th>
                    <th className="py-2 px-2 w-28 text-center">Allocations</th>
                    <th className="py-2 px-1 w-8"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {lines.map((line, idx) => {
                    const selectedLedger = enrichedLedgers.find((l) => l.id === line.ledgerId);
                    const isDebit = line.type === 'By';

                    return (
                      <tr key={line.id} className="hover:bg-slate-800/40 group">
                        {/* By / To Toggle */}
                        <td className="py-2 px-2 text-center">
                          {idx === 0 && selectedVoucherType === 'Payment' ? (
                            <span
                              className="inline-block bg-amber-950 text-amber-300 border border-amber-700 font-bold px-2 py-1 rounded text-xs shadow-sm"
                              title="Payment particulars option is strictly Debit (By / Dr)"
                            >
                              By (Dr)
                            </span>
                          ) : idx === 0 && selectedVoucherType === 'Receipt' ? (
                            <span
                              className="inline-block bg-cyan-950 text-cyan-300 border border-cyan-700 font-bold px-2 py-1 rounded text-xs shadow-sm"
                              title="Receipt particulars option is strictly Credit only (To / Cr)"
                            >
                              To (Cr)
                            </span>
                          ) : (
                            <select
                              value={line.type}
                              onChange={(e) =>
                                handleLineChange(line.id, 'type', e.target.value as ByTo)
                              }
                              className="bg-slate-800 border border-slate-600 rounded px-1.5 py-1 text-center font-bold text-amber-300 focus:outline-none"
                            >
                              <option value="By">By (Dr)</option>
                              <option value="To">To (Cr)</option>
                            </select>
                          )}
                        </td>

                        {/* Particulars (Ledger Name + Current Balance) */}
                        <td className="py-2 px-3">
                          <div className="flex items-center space-x-2">
                            <select
                              value={line.ledgerId}
                              onChange={(e) =>
                                handleLineChange(line.id, 'ledgerId', e.target.value)
                              }
                              className="w-full bg-slate-900 border border-slate-600 rounded px-2 py-1 text-slate-100 font-semibold focus:outline-none focus:border-amber-400"
                            >
                              {availableLedgers.map((l) => (
                                <option key={l.id} value={l.id}>
                                  {l.name}
                                </option>
                              ))}
                            </select>
                          </div>
                          {selectedLedger && (
                            <div className="text-[10px] text-slate-400 mt-0.5 pl-1">
                              Cur Bal:{' '}
                              <strong className="text-slate-300 font-mono">
                                ₹{selectedLedger.currentBalance?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}{' '}
                                {selectedLedger.currentBalanceType}
                              </strong>
                            </div>
                          )}
                        </td>

                        {/* Debit Column */}
                        <td className="py-2 px-3 text-right">
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            disabled={!isDebit}
                            value={isDebit ? (line.amount === 0 ? '' : line.amount) : ''}
                            placeholder={isDebit ? '0.00' : ''}
                            onChange={(e) =>
                              handleLineChange(line.id, 'amount', parseFloat(e.target.value) || 0)
                            }
                            className={`w-full bg-slate-900 border rounded px-2.5 py-1 text-right font-mono font-bold focus:outline-none ${
                              isDebit
                                ? 'border-slate-600 text-amber-300 focus:border-amber-400'
                                : 'border-transparent bg-slate-950/40 text-slate-600 cursor-not-allowed'
                            }`}
                          />
                        </td>

                        {/* Credit Column */}
                        <td className="py-2 px-3 text-right">
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            disabled={isDebit}
                            value={!isDebit ? (line.amount === 0 ? '' : line.amount) : ''}
                            placeholder={!isDebit ? '0.00' : ''}
                            onChange={(e) =>
                              handleLineChange(line.id, 'amount', parseFloat(e.target.value) || 0)
                            }
                            className={`w-full bg-slate-900 border rounded px-2.5 py-1 text-right font-mono font-bold focus:outline-none ${
                              !isDebit
                                ? 'border-slate-600 text-cyan-300 focus:border-amber-400'
                                : 'border-transparent bg-slate-950/40 text-slate-600 cursor-not-allowed'
                            }`}
                          />
                        </td>

                        {/* Allocations Popups (Bill / Bank) */}
                        <td className="py-2 px-2 text-center">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              type="button"
                              onClick={() => setShowBillModalForLineId(line.id)}
                              className={`p-1 rounded border text-[10px] ${
                                line.billAllocations && line.billAllocations.length > 0
                                  ? 'bg-blue-600 text-white border-blue-400'
                                  : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
                              }`}
                              title="Bill-wise allocations"
                            >
                              Bill
                            </button>

                            <button
                              type="button"
                              onClick={() => setShowBankModalForLineId(line.id)}
                              className={`p-1 rounded border text-[10px] ${
                                line.bankAllocation
                                  ? 'bg-indigo-600 text-white border-indigo-400'
                                  : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
                              }`}
                              title="Bank / Cheque details"
                            >
                              Bank
                            </button>
                          </div>
                        </td>

                        {/* Delete line */}
                        <td className="py-2 px-1 text-center">
                          {lines.length > 2 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveLine(line.id)}
                              className="text-slate-500 hover:text-red-400"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              <div className="mt-2 flex gap-2">
                {selectedVoucherType === 'Payment' ? (
                  <>
                    <button
                      type="button"
                      onClick={() => handleAddLine('By')}
                      className="text-xs flex items-center gap-1 text-amber-400 hover:text-amber-300 px-2 py-1 bg-slate-800/80 rounded border border-slate-700 font-semibold"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Debit (Dr) Payment Row
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAddLine('To')}
                      className="text-xs flex items-center gap-1 text-cyan-400 hover:text-cyan-300 px-2 py-1 bg-slate-800/80 rounded border border-slate-700 font-semibold"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Credit (Cr) Cash/Bank Row
                    </button>
                  </>
                ) : selectedVoucherType === 'Receipt' ? (
                  <>
                    <button
                      type="button"
                      onClick={() => handleAddLine('To')}
                      className="text-xs flex items-center gap-1 text-cyan-400 hover:text-cyan-300 px-2 py-1 bg-slate-800/80 rounded border border-slate-700 font-semibold"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Credit (Cr) Receipt Row (Credit Only)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAddLine('By')}
                      className="text-xs flex items-center gap-1 text-amber-400 hover:text-amber-300 px-2 py-1 bg-slate-800/80 rounded border border-slate-700 font-semibold"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Debit (Dr) Cash/Bank Row
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => handleAddLine('By')}
                      className="text-xs flex items-center gap-1 text-amber-400 hover:text-amber-300 px-2 py-1 bg-slate-800/80 rounded border border-slate-700 font-semibold"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add By (Dr) Row
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAddLine('To')}
                      className="text-xs flex items-center gap-1 text-cyan-400 hover:text-cyan-300 px-2 py-1 bg-slate-800/80 rounded border border-slate-700 font-semibold"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add To (Cr) Row
                    </button>
                  </>
                )}
              </div>
            </div>
          )}

          {/* Running Balance & Validation Status */}
          {entryMode === 'double' && (
            <div className="bg-slate-800/90 p-2.5 rounded border border-slate-700 flex justify-between items-center text-xs">
              <div className="flex items-center space-x-4">
                <span className="text-slate-400">Total Debit:</span>
                <span className="font-mono font-bold text-amber-300 text-sm">
                  ₹{totalDebit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </span>
                <span className="text-slate-400">Total Credit:</span>
                <span className="font-mono font-bold text-cyan-300 text-sm">
                  ₹{totalCredit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </span>
              </div>

              <div className="flex items-center space-x-2">
                <span
                  className={`font-mono font-bold px-2 py-0.5 rounded text-xs ${
                    isBalanced
                      ? 'bg-emerald-950 text-emerald-400 border border-emerald-700'
                      : 'bg-red-950 text-red-400 border border-red-700'
                  }`}
                >
                  {isBalanced
                    ? 'Total Debit = Total Credit (Balanced)'
                    : `Difference: ₹${difference.toFixed(2)}`}
                </span>
              </div>
            </div>
          )}

          {/* Amount In Words Display */}
          <div className="bg-slate-950/60 px-3 py-1.5 rounded border border-slate-800 text-xs flex items-center gap-2">
            <span className="text-slate-400 font-semibold">Amount in Words:</span>
            <span className="font-medium text-slate-200 italic">
              {numberToWordsIndian(
                entryMode === 'single'
                  ? totalSingleAmount
                  : entryMode !== 'double'
                  ? invoiceTaxDetails?.totalInvoiceAmount || 0
                  : totalDebit
              )}
            </span>
          </div>

          {/* Narration Box */}
          <div>
            <label className="block text-slate-400 mb-1">
              Narration (Description of transaction):
            </label>
            <textarea
              rows={2}
              value={narration}
              onChange={(e) => setNarration(e.target.value)}
              placeholder="Being ..."
              className="w-full bg-slate-900 border border-slate-600 rounded px-3 py-1.5 text-slate-100 resize-none font-medium focus:outline-none focus:border-amber-400"
            />
          </div>

          {/* Bottom Actions: Save, Print, Cancel */}
          <div className="flex justify-between items-center pt-2 border-t border-slate-700">
            <button
              type="button"
              onClick={() => setActiveScreen('gateway')}
              className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded border border-slate-600"
            >
              Quit / Cancel (Esc)
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowPrintModal(true)}
                className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded border border-slate-600 flex items-center gap-1.5"
                title="Print Voucher (Alt+P)"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Preview</span>
              </button>

              <button
                type="submit"
                className="px-6 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-sm rounded shadow-lg transition flex items-center gap-1.5"
                title="Accept Voucher (Ctrl+A)"
              >
                <CheckCircle className="w-4 h-4" />
                <span>Accept (Ctrl+A)</span>
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Sub-modals */}
      {showDenominationModal && (
        <CashDenominationModal
          targetAmount={
            entryMode === 'single'
              ? totalSingleAmount
              : entryMode !== 'double'
              ? invoiceTaxDetails?.totalInvoiceAmount || 0
              : totalDebit
          }
          initialDenominations={cashDenominations}
          onSave={(denoms) => setCashDenominations(denoms)}
          onClose={() => setShowDenominationModal(false)}
        />
      )}

      {showBillModalForLineId && (
        <BillAllocationModal
          partyName={
            currentAllocationLine?.ledgerName || 'Party Account'
          }
          targetAmount={
            currentAllocationLine?.amount || 0
          }
          initialAllocations={
            currentAllocationLine?.billAllocations
          }
          onSave={(allocs) => {
            handleAllocationUpdate(showBillModalForLineId, 'billAllocations', allocs);
            setShowBillModalForLineId(null);
          }}
          onClose={() => setShowBillModalForLineId(null)}
        />
      )}

      {showBankModalForLineId && (
        <BankAllocationModal
          bankName={
            currentAllocationLine?.ledgerName || 'Bank Account'
          }
          amount={currentAllocationLine?.amount || 0}
          initialAllocation={
            currentAllocationLine?.bankAllocation
          }
          onSave={(bankAlloc) => {
            handleAllocationUpdate(showBankModalForLineId, 'bankAllocation', bankAlloc);
            setShowBankModalForLineId(null);
          }}
          onClose={() => setShowBankModalForLineId(null)}
        />
      )}

      {showLedgerCreateModal && (
        <LedgerCreateModal
          onCreated={(newLedger) => {
            // Automatically select created ledger in first line or current line
            if (entryMode === 'single') {
              if (singleLines.length > 0) {
                handleSingleLineLedgerChange(singleLines[singleLines.length - 1].id, newLedger.id);
              }
            } else if (lines.length > 0) {
              handleLineChange(lines[lines.length - 1].id, 'ledgerId', newLedger.id);
            }
            setShowLedgerCreateModal(false);
          }}
          onClose={() => setShowLedgerCreateModal(false)}
        />
      )}

      {showStockItemModal && (
        <StockItemModal
          onSaved={(newItem) => {
            // Auto select created item in the last item line
            if (itemLines.length > 0) {
              handleItemLineChange(itemLines[itemLines.length - 1].id, 'stockItemId', newItem.id);
            }
          }}
          onClose={() => setShowStockItemModal(false)}
        />
      )}

      {showPrintModal && (
        <PrintVoucherModal
          voucher={
            savedVoucherForPrint || {
              id: 'temp_preview',
              voucherType: selectedVoucherType,
              voucherNumber,
              date,
              referenceNo: refNo,
              referenceDate: refDate,
              lines:
                entryMode === 'single'
                  ? [
                      ...singleLines.map((l) => ({
                        ...l,
                        type: selectedVoucherType === 'Payment' ? ('By' as const) : ('To' as const),
                        ledgerName: enrichedLedgers.find((el) => el.id === l.ledgerId)?.name || l.ledgerName,
                      })),
                      {
                        id: 'acc_line_preview',
                        type: selectedVoucherType === 'Payment' ? ('To' as const) : ('By' as const),
                        ledgerId: accountLedgerId,
                        ledgerName: enrichedLedgers.find((el) => el.id === accountLedgerId)?.name || 'Cash/Bank',
                        amount: totalSingleAmount,
                      },
                    ]
                  : lines,
              totalAmount:
                entryMode === 'single'
                  ? totalSingleAmount
                  : entryMode === 'item-invoice' || entryMode === 'accounting-invoice'
                  ? invoiceTaxDetails?.totalInvoiceAmount || 0
                  : totalDebit,
              narration,
              createdAt: new Date().toISOString(),
              buyerDetails:
                entryMode === 'item-invoice' || entryMode === 'accounting-invoice'
                  ? buyerDetails
                  : undefined,
              itemLines: entryMode === 'item-invoice' ? itemLines : undefined,
              selectedBankId: selectedBankId || undefined,
            }
          }
          company={company}
          bankAccounts={bankAccounts}
          onClose={() => setShowPrintModal(false)}
        />
      )}
    </div>
  );
};
