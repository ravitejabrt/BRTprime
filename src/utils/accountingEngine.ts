import {
  Group,
  Ledger,
  Voucher,
  VoucherType,
  DrCr,
  BillAllocation,
  StockItem,
} from '../types/accounting';

export interface LedgerBalanceMap {
  [ledgerId: string]: {
    totalDebit: number;
    totalCredit: number;
    closingBalance: number;
    closingBalanceType: DrCr;
  };
}

export function computeLedgerBalances(
  ledgers: Ledger[],
  vouchers: Voucher[]
): Map<string, { totalDebit: number; totalCredit: number; balance: number; balanceType: DrCr }> {
  const map = new Map<
    string,
    { totalDebit: number; totalCredit: number; balance: number; balanceType: DrCr }
  >();

  // Initialize with opening balances
  for (const l of ledgers) {
    let debit = 0;
    let credit = 0;
    if (l.openingBalanceType === 'Dr') {
      debit += l.openingBalance;
    } else {
      credit += l.openingBalance;
    }
    map.set(l.id, {
      totalDebit: debit,
      totalCredit: credit,
      balance: Math.abs(debit - credit),
      balanceType: debit >= credit ? 'Dr' : 'Cr',
    });
  }

  // Iterate over all vouchers
  for (const v of vouchers) {
    for (const line of v.lines) {
      const current = map.get(line.ledgerId) || {
        totalDebit: 0,
        totalCredit: 0,
        balance: 0,
        balanceType: 'Dr' as DrCr,
      };

      if (line.type === 'By') {
        current.totalDebit += line.amount;
      } else {
        current.totalCredit += line.amount;
      }

      const net = current.totalDebit - current.totalCredit;
      current.balance = Math.abs(net);
      current.balanceType = net >= 0 ? 'Dr' : 'Cr';

      map.set(line.ledgerId, current);
    }
  }

  return map;
}

export function getEnrichedLedgers(ledgers: Ledger[], vouchers: Voucher[]): Ledger[] {
  const balanceMap = computeLedgerBalances(ledgers, vouchers);
  return ledgers.map((l) => {
    const bal = balanceMap.get(l.id);
    return {
      ...l,
      currentBalance: bal ? bal.balance : l.openingBalance,
      currentBalanceType: bal ? bal.balanceType : l.openingBalanceType,
    };
  });
}

export interface LedgerStatementLine {
  date: string;
  voucherId: string;
  voucherNumber: string;
  voucherType: VoucherType;
  particulars: string;
  type: 'By' | 'To';
  debit: number;
  credit: number;
  runningBalance: number;
  runningBalanceType: DrCr;
  narration: string;
  referenceNo?: string;
  billAllocations?: BillAllocation[];
}

export interface LedgerStatementReport {
  ledger: Ledger;
  openingBalance: number;
  openingBalanceType: DrCr;
  lines: LedgerStatementLine[];
  totalDebit: number;
  totalCredit: number;
  closingBalance: number;
  closingBalanceType: DrCr;
}

export function generateLedgerStatement(
  ledgerId: string,
  ledgers: Ledger[],
  vouchers: Voucher[],
  fromDate?: string,
  toDate?: string
): LedgerStatementReport | null {
  const ledger = ledgers.find((l) => l.id === ledgerId);
  if (!ledger) return null;

  // Filter vouchers within date range
  const sortedVouchers = [...vouchers].sort((a, b) => {
    const dDiff = new Date(a.date).getTime() - new Date(b.date).getTime();
    if (dDiff !== 0) return dDiff;
    return a.voucherNumber.localeCompare(b.voucherNumber, undefined, { numeric: true });
  });

  // Calculate opening balance up to fromDate
  let opDr = ledger.openingBalanceType === 'Dr' ? ledger.openingBalance : 0;
  let opCr = ledger.openingBalanceType === 'Cr' ? ledger.openingBalance : 0;

  const currentLines: LedgerStatementLine[] = [];

  let runningNet = opDr - opCr;

  for (const v of sortedVouchers) {
    if (fromDate && v.date < fromDate) {
      // Prior to fromDate -> accumulate into opening balance
      for (const line of v.lines) {
        if (line.ledgerId === ledgerId) {
          if (line.type === 'By') opDr += line.amount;
          else opCr += line.amount;
        }
      }
      runningNet = opDr - opCr;
      continue;
    }

    if (toDate && v.date > toDate) {
      continue;
    }

    // Check if voucher contains this ledger
    const matchingLines = v.lines.filter((l) => l.ledgerId === ledgerId);
    if (matchingLines.length === 0) continue;

    // Opposite particulars determination
    const oppositeLines = v.lines.filter((l) => l.ledgerId !== ledgerId);
    const oppositeName =
      oppositeLines.length === 1
        ? oppositeLines[0].ledgerName
        : oppositeLines.length > 1
        ? `As per details (${oppositeLines.map((o) => o.ledgerName).slice(0, 2).join(', ')}${oppositeLines.length > 2 ? '...' : ''})`
        : 'Self Adjustment';

    for (const mLine of matchingLines) {
      const debit = mLine.type === 'By' ? mLine.amount : 0;
      const credit = mLine.type === 'To' ? mLine.amount : 0;

      runningNet += debit - credit;

      currentLines.push({
        date: v.date,
        voucherId: v.id,
        voucherNumber: v.voucherNumber,
        voucherType: v.voucherType,
        particulars: oppositeName,
        type: mLine.type,
        debit,
        credit,
        runningBalance: Math.abs(runningNet),
        runningBalanceType: runningNet >= 0 ? 'Dr' : 'Cr',
        narration: v.narration,
        referenceNo: v.referenceNo,
        billAllocations: mLine.billAllocations,
      });
    }
  }

  const periodOpBalance = Math.abs(opDr - opCr);
  const periodOpType: DrCr = opDr >= opCr ? 'Dr' : 'Cr';

  const totalPeriodDebit = currentLines.reduce((sum, l) => sum + l.debit, 0);
  const totalPeriodCredit = currentLines.reduce((sum, l) => sum + l.credit, 0);

  const finalNet = (periodOpType === 'Dr' ? periodOpBalance : -periodOpBalance) + totalPeriodDebit - totalPeriodCredit;
  const closingBalance = Math.abs(finalNet);
  const closingBalanceType: DrCr = finalNet >= 0 ? 'Dr' : 'Cr';

  return {
    ledger,
    openingBalance: periodOpBalance,
    openingBalanceType: periodOpType,
    lines: currentLines,
    totalDebit: totalPeriodDebit,
    totalCredit: totalPeriodCredit,
    closingBalance,
    closingBalanceType,
  };
}

export interface TrialBalanceItem {
  id: string;
  name: string;
  isGroup: boolean;
  groupId?: string;
  debit: number;
  credit: number;
  children?: TrialBalanceItem[];
}

export function generateTrialBalance(
  groups: Group[],
  ledgers: Ledger[],
  vouchers: Voucher[]
): { items: TrialBalanceItem[]; totalDebit: number; totalCredit: number; difference: number } {
  const enriched = getEnrichedLedgers(ledgers, vouchers);

  const items: TrialBalanceItem[] = [];

  let grandDebit = 0;
  let grandCredit = 0;

  // Primary groups first
  const primaryGroups = groups.filter((g) => g.parentGroupId === null);

  function buildGroupNode(grp: Group): TrialBalanceItem {
    let grpDebit = 0;
    let grpCredit = 0;
    const children: TrialBalanceItem[] = [];

    // Subgroups
    const subGroups = groups.filter((g) => g.parentGroupId === grp.id);
    for (const sub of subGroups) {
      const subNode = buildGroupNode(sub);
      if (subNode.debit > 0 || subNode.credit > 0) {
        grpDebit += subNode.debit;
        grpCredit += subNode.credit;
        children.push(subNode);
      }
    }

    // Ledgers directly under this group
    const grpLedgers = enriched.filter((l) => l.groupId === grp.id);
    for (const led of grpLedgers) {
      const bal = led.currentBalance || 0;
      if (bal > 0) {
        const d = led.currentBalanceType === 'Dr' ? bal : 0;
        const c = led.currentBalanceType === 'Cr' ? bal : 0;
        grpDebit += d;
        grpCredit += c;
        children.push({
          id: led.id,
          name: led.name,
          isGroup: false,
          groupId: grp.id,
          debit: d,
          credit: c,
        });
      }
    }

    return {
      id: grp.id,
      name: grp.name,
      isGroup: true,
      debit: grpDebit,
      credit: grpCredit,
      children,
    };
  }

  for (const pg of primaryGroups) {
    const node = buildGroupNode(pg);
    if (node.debit > 0 || node.credit > 0) {
      items.push(node);
      grandDebit += node.debit;
      grandCredit += node.credit;
    }
  }

  return {
    items,
    totalDebit: grandDebit,
    totalCredit: grandCredit,
    difference: Math.abs(grandDebit - grandCredit),
  };
}

export interface ProfitAndLossReport {
  // Trading Account
  sales: { ledgers: { name: string; amount: number }[]; total: number };
  directIncomes: { ledgers: { name: string; amount: number }[]; total: number };
  purchases: { ledgers: { name: string; amount: number }[]; total: number };
  directExpenses: { ledgers: { name: string; amount: number }[]; total: number };
  grossProfit: number;
  isGrossProfit: boolean; // true = profit, false = loss

  // Profit & Loss Account
  indirectIncomes: { ledgers: { name: string; amount: number }[]; total: number };
  indirectExpenses: { ledgers: { name: string; amount: number }[]; total: number };
  netProfit: number;
  isNetProfit: boolean; // true = profit, false = loss
}

export function generateProfitAndLoss(
  groups: Group[],
  ledgers: Ledger[],
  vouchers: Voucher[]
): ProfitAndLossReport {
  const enriched = getEnrichedLedgers(ledgers, vouchers);

  function getLedgersUnderGroup(groupId: string): { name: string; amount: number }[] {
    // Also include sub-groups recursively
    const allGroupIds = new Set<string>([groupId]);
    let added = true;
    while (added) {
      added = false;
      for (const g of groups) {
        if (g.parentGroupId && allGroupIds.has(g.parentGroupId) && !allGroupIds.has(g.id)) {
          allGroupIds.add(g.id);
          added = true;
        }
      }
    }

    return enriched
      .filter((l) => allGroupIds.has(l.groupId) && (l.currentBalance || 0) > 0)
      .map((l) => ({ name: l.name, amount: l.currentBalance || 0 }));
  }

  const salesList = getLedgersUnderGroup('grp_sales_acc');
  const directIncomesList = getLedgersUnderGroup('grp_direct_inc');
  const purchasesList = getLedgersUnderGroup('grp_purch_acc');
  const directExpensesList = getLedgersUnderGroup('grp_direct_exp');

  const totalSales = salesList.reduce((sum, item) => sum + item.amount, 0);
  const totalDirectIncomes = directIncomesList.reduce((sum, item) => sum + item.amount, 0);
  const totalPurchases = purchasesList.reduce((sum, item) => sum + item.amount, 0);
  const totalDirectExpenses = directExpensesList.reduce((sum, item) => sum + item.amount, 0);

  const tradingCredit = totalSales + totalDirectIncomes;
  const tradingDebit = totalPurchases + totalDirectExpenses;
  const grossDiff = tradingCredit - tradingDebit;
  const isGrossProfit = grossDiff >= 0;
  const grossProfit = Math.abs(grossDiff);

  const indirectIncomesList = getLedgersUnderGroup('grp_indirect_inc');
  const indirectExpensesList = getLedgersUnderGroup('grp_indirect_exp');

  const totalIndirectIncomes = indirectIncomesList.reduce((sum, item) => sum + item.amount, 0);
  const totalIndirectExpenses = indirectExpensesList.reduce((sum, item) => sum + item.amount, 0);

  const pnlCredit = (isGrossProfit ? grossProfit : 0) + totalIndirectIncomes;
  const pnlDebit = (!isGrossProfit ? grossProfit : 0) + totalIndirectExpenses;
  const netDiff = pnlCredit - pnlDebit;
  const isNetProfit = netDiff >= 0;
  const netProfit = Math.abs(netDiff);

  return {
    sales: { ledgers: salesList, total: totalSales },
    directIncomes: { ledgers: directIncomesList, total: totalDirectIncomes },
    purchases: { ledgers: purchasesList, total: totalPurchases },
    directExpenses: { ledgers: directExpensesList, total: totalDirectExpenses },
    grossProfit,
    isGrossProfit,
    indirectIncomes: { ledgers: indirectIncomesList, total: totalIndirectIncomes },
    indirectExpenses: { ledgers: indirectExpensesList, total: totalIndirectExpenses },
    netProfit,
    isNetProfit,
  };
}

export interface BalanceSheetSection {
  title: string;
  total: number;
  items: { name: string; amount: number; isSubgroup?: boolean }[];
}

export interface BalanceSheetReport {
  liabilities: BalanceSheetSection[];
  assets: BalanceSheetSection[];
  totalLiabilities: number;
  totalAssets: number;
  difference: number;
  netProfitTransferred: { amount: number; isProfit: boolean };
}

export function generateBalanceSheet(
  groups: Group[],
  ledgers: Ledger[],
  vouchers: Voucher[]
): BalanceSheetReport {
  const enriched = getEnrichedLedgers(ledgers, vouchers);
  const pnl = generateProfitAndLoss(groups, ledgers, vouchers);

  function getGroupLedgersAndSubgroups(groupId: string): { total: number; items: { name: string; amount: number; isSubgroup?: boolean }[] } {
    let groupTotal = 0;
    const items: { name: string; amount: number; isSubgroup?: boolean }[] = [];

    // Direct ledgers
    const directLedgers = enriched.filter((l) => l.groupId === groupId && (l.currentBalance || 0) > 0);
    for (const dl of directLedgers) {
      groupTotal += dl.currentBalance || 0;
      items.push({ name: dl.name, amount: dl.currentBalance || 0, isSubgroup: false });
    }

    // Subgroups
    const subGroups = groups.filter((g) => g.parentGroupId === groupId);
    for (const sg of subGroups) {
      const subRes = getGroupLedgersAndSubgroups(sg.id);
      if (subRes.total > 0) {
        groupTotal += subRes.total;
        items.push({ name: sg.name, amount: subRes.total, isSubgroup: true });
      }
    }

    return { total: groupTotal, items };
  }

  // --- LIABILITIES SIDE ---
  const liabilities: BalanceSheetSection[] = [];

  // 1. Capital Account (with P&L Net Profit integration)
  const capitalData = getGroupLedgersAndSubgroups('grp_capital');
  const netProfitValue = pnl.isNetProfit ? pnl.netProfit : -pnl.netProfit;
  const capitalWithProfit = capitalData.total + netProfitValue;

  const capitalItems = [...capitalData.items];
  if (pnl.netProfit > 0) {
    capitalItems.push({
      name: pnl.isNetProfit ? 'Profit & Loss A/c (Current Net Profit)' : 'Profit & Loss A/c (Current Net Loss)',
      amount: pnl.netProfit,
      isSubgroup: false,
    });
  }

  liabilities.push({
    title: 'Capital Account & Reserves',
    total: capitalWithProfit,
    items: capitalItems,
  });

  // 2. Loans (Liability)
  const loansData = getGroupLedgersAndSubgroups('grp_loans_liab');
  if (loansData.total > 0) {
    liabilities.push({
      title: 'Loans (Liability)',
      total: loansData.total,
      items: loansData.items,
    });
  }

  // 3. Current Liabilities
  const currLiabData = getGroupLedgersAndSubgroups('grp_curr_liab');
  liabilities.push({
    title: 'Current Liabilities',
    total: currLiabData.total,
    items: currLiabData.items,
  });

  // --- ASSETS SIDE ---
  const assets: BalanceSheetSection[] = [];

  // 1. Fixed Assets
  const fixedAssetsData = getGroupLedgersAndSubgroups('grp_fixed_assets');
  assets.push({
    title: 'Fixed Assets',
    total: fixedAssetsData.total,
    items: fixedAssetsData.items,
  });

  // 2. Investments
  const investmentsData = getGroupLedgersAndSubgroups('grp_investments');
  if (investmentsData.total > 0) {
    assets.push({
      title: 'Investments',
      total: investmentsData.total,
      items: investmentsData.items,
    });
  }

  // 3. Current Assets
  const currAssetsData = getGroupLedgersAndSubgroups('grp_curr_assets');
  assets.push({
    title: 'Current Assets',
    total: currAssetsData.total,
    items: currAssetsData.items,
  });

  const totalLiab = liabilities.reduce((sum, s) => sum + s.total, 0);
  const totalAss = assets.reduce((sum, s) => sum + s.total, 0);

  return {
    liabilities,
    assets,
    totalLiabilities: totalLiab,
    totalAssets: totalAss,
    difference: Math.abs(totalLiab - totalAss),
    netProfitTransferred: {
      amount: pnl.netProfit,
      isProfit: pnl.isNetProfit,
    },
  };
}

export interface GSTSummaryReport {
  outwardTaxable: number;
  outputCGST: number;
  outputSGST: number;
  outputIGST: number;
  totalOutputTax: number;

  inwardTaxable: number;
  inputCGST: number;
  inputSGST: number;
  inputIGST: number;
  totalInputTax: number;

  netCGSTPayable: number;
  netSGSTPayable: number;
  netIGSTPayable: number;
  totalNetPayable: number;
}

export function generateGSTReport(vouchers: Voucher[]): GSTSummaryReport {
  let outwardTaxable = 0;
  let outputCGST = 0;
  let outputSGST = 0;
  let outputIGST = 0;

  let inwardTaxable = 0;
  let inputCGST = 0;
  let inputSGST = 0;
  let inputIGST = 0;

  for (const v of vouchers) {
    if (v.voucherType === 'Sales') {
      for (const line of v.lines) {
        if (line.ledgerId === 'led_cgst_output') outputCGST += line.amount;
        else if (line.ledgerId === 'led_sgst_output') outputSGST += line.amount;
        else if (line.ledgerId === 'led_igst_output') outputIGST += line.amount;
        else if (line.ledgerId === 'led_sales_18' || line.ledgerId === 'led_interstate_sales') {
          outwardTaxable += line.amount;
        }
      }
    } else if (v.voucherType === 'Purchase') {
      for (const line of v.lines) {
        if (line.ledgerId === 'led_cgst_input') inputCGST += line.amount;
        else if (line.ledgerId === 'led_sgst_input') inputSGST += line.amount;
        else if (line.ledgerId === 'led_igst_input') inputIGST += line.amount;
        else if (line.ledgerId === 'led_purchases_18') {
          inwardTaxable += line.amount;
        }
      }
    }
  }

  const totalOutputTax = outputCGST + outputSGST + outputIGST;
  const totalInputTax = inputCGST + inputSGST + inputIGST;

  const netCGST = outputCGST - inputCGST;
  const netSGST = outputSGST - inputSGST;
  const netIGST = outputIGST - inputIGST;

  return {
    outwardTaxable,
    outputCGST,
    outputSGST,
    outputIGST,
    totalOutputTax,
    inwardTaxable,
    inputCGST,
    inputSGST,
    inputIGST,
    totalInputTax,
    netCGSTPayable: netCGST,
    netSGSTPayable: netSGST,
    netIGSTPayable: netIGST,
    totalNetPayable: netCGST + netSGST + netIGST,
  };
}

export interface OutstandingBillItem {
  ledgerId: string;
  partyName: string;
  refNo: string;
  refType: string;
  voucherType: VoucherType;
  voucherNo: string;
  date: string;
  billAmount: number;
  settledAmount: number;
  pendingAmount: number;
  dueDate?: string;
  overdueDays: number;
}

export function generateOutstandingReport(
  type: 'receivables' | 'payables',
  ledgers: Ledger[],
  vouchers: Voucher[],
  asOfDate: string = new Date().toISOString().split('T')[0]
): OutstandingBillItem[] {
  const targetGroupId = type === 'receivables' ? 'grp_sundry_debtors' : 'grp_sundry_creditors';
  const partyLedgerIds = new Set(ledgers.filter((l) => l.groupId === targetGroupId).map((l) => l.id));

  const billMap = new Map<string, OutstandingBillItem>();

  for (const v of vouchers) {
    for (const line of v.lines) {
      if (partyLedgerIds.has(line.ledgerId) && line.billAllocations && line.billAllocations.length > 0) {
        for (const b of line.billAllocations) {
          const key = `${line.ledgerId}__${b.refNo}`;

          if (b.refType === 'New Ref') {
            const billDate = new Date(v.date);
            const asOf = new Date(asOfDate);
            const diffTime = asOf.getTime() - billDate.getTime();
            const overdueDays = Math.max(0, Math.floor(diffTime / (1000 * 60 * 60 * 24)));

            billMap.set(key, {
              ledgerId: line.ledgerId,
              partyName: line.ledgerName,
              refNo: b.refNo,
              refType: b.refType,
              voucherType: v.voucherType,
              voucherNo: v.voucherNumber,
              date: v.date,
              billAmount: b.amount,
              settledAmount: 0,
              pendingAmount: b.amount,
              dueDate: b.dueDate,
              overdueDays,
            });
          } else if (b.refType === 'Agst Ref') {
            const existing = billMap.get(key);
            if (existing) {
              existing.settledAmount += b.amount;
              existing.pendingAmount = Math.max(0, existing.billAmount - existing.settledAmount);
            }
          }
        }
      }
    }
  }

  return Array.from(billMap.values()).filter((item) => item.pendingAmount > 0);
}

// -------------------------------------------------------------
// INVENTORY COMPUTATION ENGINE
// -------------------------------------------------------------
export interface StockItemMovement {
  inwardQuantity: number;
  inwardValue: number;
  outwardQuantity: number;
  outwardValue: number;
  closingQuantity: number;
  closingRate: number;
  closingValue: number;
}

export function computeStockItemBalances(
  stockItems: StockItem[],
  vouchers: Voucher[]
): Map<string, StockItemMovement> {
  const result = new Map<string, StockItemMovement>();

  for (const item of stockItems) {
    let inwardQty = 0;
    let inwardVal = 0;
    let outwardQty = 0;
    let outwardVal = 0;

    for (const v of vouchers) {
      if (!v.itemLines || v.itemLines.length === 0) continue;

      for (const line of v.itemLines) {
        if (line.stockItemId !== item.id) continue;

        if (v.voucherType === 'Purchase' || v.voucherType === 'CreditNote') {
          inwardQty += line.quantity;
          inwardVal += line.amount;
        } else if (v.voucherType === 'Sales' || v.voucherType === 'DebitNote') {
          outwardQty += line.quantity;
          outwardVal += line.amount;
        }
      }
    }

    const closingQty = item.openingQuantity + inwardQty - outwardQty;

    // Weighted average rate or cost basis
    const totalAvailableQty = item.openingQuantity + inwardQty;
    const totalAvailableVal = item.openingValue + inwardVal;

    let closingRate = item.openingRate || item.standardCost || item.standardPrice || 0;
    if (totalAvailableQty > 0 && totalAvailableVal > 0) {
      closingRate = totalAvailableVal / totalAvailableQty;
    } else if (item.standardCost && item.standardCost > 0) {
      closingRate = item.standardCost;
    }

    closingRate = Math.round(closingRate * 100) / 100;
    const closingVal = Math.round(closingQty * closingRate * 100) / 100;

    result.set(item.id, {
      inwardQuantity: inwardQty,
      inwardValue: inwardVal,
      outwardQuantity: outwardQty,
      outwardValue: outwardVal,
      closingQuantity: closingQty,
      closingRate: closingRate,
      closingValue: closingVal,
    });
  }

  return result;
}

export function getEnrichedStockItems(
  stockItems: StockItem[],
  vouchers: Voucher[]
): StockItem[] {
  const movementMap = computeStockItemBalances(stockItems, vouchers);

  return stockItems.map((item) => {
    const mov = movementMap.get(item.id);
    if (!mov) {
      return {
        ...item,
        inwardQuantity: 0,
        inwardValue: 0,
        outwardQuantity: 0,
        outwardValue: 0,
        closingQuantity: item.openingQuantity,
        closingRate: item.openingRate,
        closingValue: item.openingValue,
      };
    }

    return {
      ...item,
      inwardQuantity: mov.inwardQuantity,
      inwardValue: mov.inwardValue,
      outwardQuantity: mov.outwardQuantity,
      outwardValue: mov.outwardValue,
      closingQuantity: mov.closingQuantity,
      closingRate: mov.closingRate,
      closingValue: mov.closingValue,
    };
  });
}
