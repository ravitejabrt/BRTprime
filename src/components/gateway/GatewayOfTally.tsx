import React, { useEffect, useMemo } from 'react';
import { useAccounting } from '../../context/AccountingContext';
import {
  FileText,
  DollarSign,
  TrendingUp,
  CreditCard,
  Briefcase,
  Layers,
  Calendar,
  ArrowRight,
  ShieldAlert,
  ArrowUpRight,
  ArrowDownRight,
  Package,
  Boxes,
  Landmark,
} from 'lucide-react';
import { computeLedgerBalances } from '../../utils/accountingEngine';

export const GatewayOfTally: React.FC = () => {
  const {
    company,
    vouchers,
    ledgers,
    enrichedStockItems,
    bankAccounts,
    setActiveScreen,
    openVoucherEntry,
    currentDate,
    openLedgerStatement,
  } = useAccounting();

  const isClassic = company.theme === 'classic';

  // Keyboard navigation for Gateway
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT') {
        return;
      }

      const key = e.key.toUpperCase();
      switch (key) {
        case 'V':
          openVoucherEntry('Payment');
          break;
        case 'D':
          setActiveScreen('day-book');
          break;
        case 'B':
          setActiveScreen('balance-sheet');
          break;
        case 'P':
          setActiveScreen('profit-and-loss');
          break;
        case 'T':
          setActiveScreen('trial-balance');
          break;
        case 'S':
          setActiveScreen('stock-summary');
          break;
        case 'I':
          setActiveScreen('stock-items');
          break;
        case 'M':
          setActiveScreen('bank-accounts');
          break;
        case 'G':
          setActiveScreen('gst-reports');
          break;
        case 'C':
          setActiveScreen('master-create-ledger');
          break;
        case 'A':
          setActiveScreen('chart-of-accounts');
          break;
        case 'H':
          setActiveScreen('chart-of-accounts');
          break;
        case 'O':
          setActiveScreen('outstanding-receivables');
          break;
        case 'L':
          // default open first ledger
          if (ledgers.length > 0) openLedgerStatement(ledgers[0].id);
          break;
        case 'K':
          setActiveScreen('cash-bank-book');
          break;
      }
    };

    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [openVoucherEntry, setActiveScreen, ledgers, openLedgerStatement]);

  // Compute key summary figures
  const balanceMap = computeLedgerBalances(ledgers, vouchers);

  // Cash in hand
  const cashLedgers = ledgers.filter((l) => l.groupId === 'grp_cash_in_hand');
  const cashBalance = cashLedgers.reduce((sum, l) => {
    const b = balanceMap.get(l.id);
    return sum + (b && b.balanceType === 'Dr' ? b.balance : -(b?.balance || 0));
  }, 0);

  // Bank balance
  const bankLedgers = ledgers.filter((l) => l.groupId === 'grp_bank_accounts');
  const bankBalance = bankLedgers.reduce((sum, l) => {
    const b = balanceMap.get(l.id);
    return sum + (b && b.balanceType === 'Dr' ? b.balance : -(b?.balance || 0));
  }, 0);

  // Sundry Debtors (Receivables)
  const debtorLedgers = ledgers.filter((l) => l.groupId === 'grp_sundry_debtors');
  const totalReceivables = debtorLedgers.reduce((sum, l) => {
    const b = balanceMap.get(l.id);
    return sum + (b && b.balanceType === 'Dr' ? b.balance : 0);
  }, 0);

  // Sundry Creditors (Payables)
  const creditorLedgers = ledgers.filter((l) => l.groupId === 'grp_sundry_creditors');
  const totalPayables = creditorLedgers.reduce((sum, l) => {
    const b = balanceMap.get(l.id);
    return sum + (b && b.balanceType === 'Cr' ? b.balance : 0);
  }, 0);

  // Total Stock Valuation
  const totalStockValuation = useMemo(() => {
    return enrichedStockItems.reduce((sum, item) => sum + (item.closingValue || 0), 0);
  }, [enrichedStockItems]);

  // Last Voucher
  const lastVoucher = vouchers[0];

  return (
    <div className="flex-1 p-4 md:p-6 flex flex-col md:flex-row gap-6 items-start justify-center max-w-6xl mx-auto w-full select-none">
      {/* LEFT PANE: Company Status & Financial Summary */}
      <div className="w-full md:w-5/12 space-y-4">
        {/* Company Card */}
        <div
          className={`p-4 rounded border shadow-sm ${
            isClassic
              ? 'bg-emerald-950/80 border-emerald-800 text-amber-200'
              : 'bg-slate-900 border-slate-700 text-slate-100'
          }`}
        >
          <div className="flex justify-between items-center mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Current Company
            </span>
            <button
              onClick={() => setActiveScreen('company-info')}
              className="text-[10px] font-bold text-amber-400 hover:text-amber-300 bg-slate-800 hover:bg-slate-700 px-2 py-0.5 rounded border border-slate-700 flex items-center gap-1"
            >
              <Briefcase className="w-3 h-3" />
              <span>Switch Comp (F3)</span>
            </button>
          </div>
          <h2 className="text-base font-bold text-amber-300 leading-snug">{company.name}</h2>
          <p className="text-xs text-slate-400 mt-0.5">{company.address}</p>

          <div className="mt-4 pt-3 border-t border-slate-700/80 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-400">Current Period:</span>
              <span className="font-mono font-medium text-slate-200">
                {company.financialYearFrom} to {parseInt(company.financialYearFrom.slice(0, 4)) + 1}-03-31
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Current Date:</span>
              <span className="font-mono font-bold text-amber-300">{currentDate}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Date of Last Entry:</span>
              <span className="font-mono font-medium text-slate-200">
                {lastVoucher ? lastVoucher.date : 'No Vouchers'}
              </span>
            </div>
          </div>
        </div>

        {/* Quick Financial Overview Tiles */}
        <div className="grid grid-cols-2 gap-3">
          {/* Cash Balance */}
          <div
            onClick={() => setActiveScreen('cash-bank-book')}
            className="p-3 bg-slate-900/90 border border-slate-700/80 rounded hover:border-emerald-500 cursor-pointer transition shadow-sm"
          >
            <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
              <span>Cash in Hand</span>
              <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
            </div>
            <div className="text-sm font-mono font-bold text-emerald-400">
              ₹{cashBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </div>
          </div>

          {/* Bank Balance */}
          <div
            onClick={() => setActiveScreen('cash-bank-book')}
            className="p-3 bg-slate-900/90 border border-slate-700/80 rounded hover:border-blue-500 cursor-pointer transition shadow-sm"
          >
            <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
              <span>Bank Balance</span>
              <CreditCard className="w-3.5 h-3.5 text-blue-400" />
            </div>
            <div className="text-sm font-mono font-bold text-blue-400">
              ₹{bankBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </div>
          </div>

          {/* Receivables (Debtors) */}
          <div
            onClick={() => setActiveScreen('outstanding-receivables')}
            className="p-3 bg-slate-900/90 border border-slate-700/80 rounded hover:border-amber-500 cursor-pointer transition shadow-sm"
          >
            <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
              <span>Debtors (Receivable)</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-amber-400" />
            </div>
            <div className="text-sm font-mono font-bold text-amber-300">
              ₹{totalReceivables.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </div>
          </div>

          {/* Payables (Creditors) */}
          <div
            onClick={() => setActiveScreen('outstanding-payables')}
            className="p-3 bg-slate-900/90 border border-slate-700/80 rounded hover:border-purple-500 cursor-pointer transition shadow-sm"
          >
            <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
              <span>Creditors (Payable)</span>
              <ArrowDownRight className="w-3.5 h-3.5 text-purple-400" />
            </div>
            <div className="text-sm font-mono font-bold text-purple-300">
              ₹{totalPayables.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </div>
          </div>

          {/* Stock in Hand (Inventory Valuation) Tile */}
          <div
            onClick={() => setActiveScreen('stock-summary')}
            className="p-3 bg-slate-900/90 border border-slate-700/80 rounded hover:border-amber-500 cursor-pointer transition shadow-sm col-span-2"
          >
            <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
              <span className="flex items-center gap-1.5 font-semibold text-slate-300">
                <Package className="w-3.5 h-3.5 text-amber-400" />
                Stock in Hand (Inventory Valuation)
              </span>
              <span className="text-[10px] text-amber-400 font-mono">
                {enrichedStockItems.length} Items ({bankAccounts.length} Banks)
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-mono font-bold text-amber-300">
                ₹{totalStockValuation.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </span>
              <span className="text-[10px] text-slate-400 hover:text-slate-200">
                Press S for Stock Summary →
              </span>
            </div>
          </div>
        </div>

        {/* Quick Voucher Type Shortcuts */}
        <div className="bg-slate-900/80 p-3 rounded border border-slate-700 text-xs">
          <div className="font-bold text-slate-300 uppercase tracking-wider text-[11px] mb-2 flex items-center gap-1.5">
            <Briefcase className="w-3.5 h-3.5 text-amber-400" />
            Quick Voucher Entry (Direct Hotkeys)
          </div>
          <div className="grid grid-cols-2 gap-1.5 font-mono">
            <button
              onClick={() => openVoucherEntry('Payment')}
              className="px-2 py-1.5 bg-slate-800 hover:bg-slate-700 text-left rounded text-amber-300 flex justify-between items-center border border-slate-700"
            >
              <span>F5: Payment</span>
              <span className="text-[10px] text-slate-400 font-sans">Cash/Bank Out</span>
            </button>
            <button
              onClick={() => openVoucherEntry('Receipt')}
              className="px-2 py-1.5 bg-slate-800 hover:bg-slate-700 text-left rounded text-emerald-300 flex justify-between items-center border border-slate-700"
            >
              <span>F6: Receipt</span>
              <span className="text-[10px] text-slate-400 font-sans">Cash/Bank In</span>
            </button>
            <button
              onClick={() => openVoucherEntry('Sales')}
              className="px-2 py-1.5 bg-slate-800 hover:bg-slate-700 text-left rounded text-cyan-300 flex justify-between items-center border border-slate-700"
            >
              <span>F8: Sales</span>
              <span className="text-[10px] text-slate-400 font-sans">GST Invoice</span>
            </button>
            <button
              onClick={() => openVoucherEntry('Purchase')}
              className="px-2 py-1.5 bg-slate-800 hover:bg-slate-700 text-left rounded text-indigo-300 flex justify-between items-center border border-slate-700"
            >
              <span>F9: Purchase</span>
              <span className="text-[10px] text-slate-400 font-sans">Input ITC</span>
            </button>
            <button
              onClick={() => openVoucherEntry('Contra')}
              className="px-2 py-1.5 bg-slate-800 hover:bg-slate-700 text-left rounded text-blue-300 flex justify-between items-center border border-slate-700"
            >
              <span>F4: Contra</span>
              <span className="text-[10px] text-slate-400 font-sans">Cash ↔ Bank</span>
            </button>
            <button
              onClick={() => openVoucherEntry('Journal')}
              className="px-2 py-1.5 bg-slate-800 hover:bg-slate-700 text-left rounded text-purple-300 flex justify-between items-center border border-slate-700"
            >
              <span>F7: Journal</span>
              <span className="text-[10px] text-slate-400 font-sans">Adjustments</span>
            </button>
          </div>
        </div>
      </div>

      {/* RIGHT PANE: The Iconic "GATEWAY OF TALLY" Menu */}
      <div className="w-full md:w-7/12">
        <div
          className={`border-2 rounded-md shadow-2xl overflow-hidden ${
            isClassic
              ? 'bg-emerald-950/90 border-emerald-700 text-amber-200'
              : 'bg-slate-900 border-slate-600 text-slate-100'
          }`}
        >
          {/* Header */}
          <div
            className={`py-2 px-4 text-center font-black tracking-widest text-sm uppercase shadow ${
              isClassic ? 'bg-emerald-800 text-amber-300' : 'bg-slate-800 text-amber-400'
            }`}
          >
            Gateway of BRT Prime
          </div>

          <div className="p-4 space-y-4">
            {/* MASTERS */}
            <div>
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 pl-2 border-l-2 border-amber-400">
                Masters
              </div>
              <div className="space-y-0.5">
                <button
                  onClick={() => setActiveScreen('company-info')}
                  className="w-full text-left px-3 py-1.5 rounded hover:bg-slate-800/90 hover:text-amber-300 flex items-center justify-between group transition text-xs"
                >
                  <span>
                    <strong className="text-amber-400 underline font-black group-hover:text-amber-300">
                      F3
                    </strong>
                    : Company Info & Select Company
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono">F3</span>
                </button>

                <button
                  onClick={() => setActiveScreen('master-create-ledger')}
                  className="w-full text-left px-3 py-1.5 rounded hover:bg-slate-800/90 hover:text-amber-300 flex items-center justify-between group transition text-xs"
                >
                  <span>
                    <strong className="text-amber-400 underline font-black group-hover:text-amber-300">
                      C
                    </strong>
                    reate (Ledger / Group)
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono">Alt+C</span>
                </button>

                <button
                  onClick={() => setActiveScreen('chart-of-accounts')}
                  className="w-full text-left px-3 py-1.5 rounded hover:bg-slate-800/90 hover:text-amber-300 flex items-center justify-between group transition text-xs"
                >
                  <span>
                    <strong className="text-amber-400 underline font-black group-hover:text-amber-300">
                      A
                    </strong>
                    lter Masters / Chart of Accounts
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono">A</span>
                </button>

                <button
                  onClick={() => setActiveScreen('stock-items')}
                  className="w-full text-left px-3 py-1.5 rounded hover:bg-slate-800/90 hover:text-amber-300 flex items-center justify-between group transition text-xs"
                >
                  <span>
                    <strong className="text-amber-400 underline font-black group-hover:text-amber-300">
                      I
                    </strong>
                    nventory Masters (Stock Items / Units / Groups)
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono">I</span>
                </button>
              </div>
            </div>

            {/* TRANSACTIONS */}
            <div>
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 pl-2 border-l-2 border-cyan-400">
                Transactions
              </div>
              <div className="space-y-0.5">
                <button
                  onClick={() => openVoucherEntry('Payment')}
                  className="w-full text-left px-3 py-1.5 rounded hover:bg-slate-800/90 hover:text-amber-300 flex items-center justify-between group transition text-xs"
                >
                  <span>
                    <strong className="text-amber-400 underline font-black group-hover:text-amber-300">
                      V
                    </strong>
                    ouchers (Payment, Receipt, Contra, Sales, Purchase)
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono">V</span>
                </button>

                <button
                  onClick={() => setActiveScreen('day-book')}
                  className="w-full text-left px-3 py-1.5 rounded hover:bg-slate-800/90 hover:text-amber-300 flex items-center justify-between group transition text-xs"
                >
                  <span>
                    <strong className="text-amber-400 underline font-black group-hover:text-amber-300">
                      D
                    </strong>
                    ay Book (All Vouchers List & Drilldown)
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono">D</span>
                </button>
              </div>
            </div>

            {/* UTILITIES & BANKING */}
            <div>
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 pl-2 border-l-2 border-emerald-400">
                Utilities & Statutory
              </div>
              <div className="space-y-0.5">
                <button
                  onClick={() => setActiveScreen('cash-bank-book')}
                  className="w-full text-left px-3 py-1.5 rounded hover:bg-slate-800/90 hover:text-amber-300 flex items-center justify-between group transition text-xs"
                >
                  <span>
                    <strong className="text-amber-400 underline font-black group-hover:text-amber-300">
                      K
                    </strong>
                    hata & Banking (Cash / Bank Registers)
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono">K</span>
                </button>

                <button
                  onClick={() => setActiveScreen('bank-accounts')}
                  className="w-full text-left px-3 py-1.5 rounded hover:bg-slate-800/90 hover:text-amber-300 flex items-center justify-between group transition text-xs"
                >
                  <span>
                    <strong className="text-amber-400 underline font-black group-hover:text-amber-300">
                      M
                    </strong>
                    anage Multiple Banks ({bankAccounts.length} Banks Configured)
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono">M</span>
                </button>

                <button
                  onClick={() => setActiveScreen('gst-reports')}
                  className="w-full text-left px-3 py-1.5 rounded hover:bg-slate-800/90 hover:text-amber-300 flex items-center justify-between group transition text-xs"
                >
                  <span>
                    <strong className="text-amber-400 underline font-black group-hover:text-amber-300">
                      G
                    </strong>
                    ST Analysis & Return (GSTR-1 & 3B ITC)
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono">G</span>
                </button>
              </div>
            </div>

            {/* REPORTS */}
            <div>
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 pl-2 border-l-2 border-purple-400">
                Reports
              </div>
              <div className="space-y-0.5">
                <button
                  onClick={() => setActiveScreen('balance-sheet')}
                  className="w-full text-left px-3 py-1.5 rounded hover:bg-slate-800/90 hover:text-amber-300 flex items-center justify-between group transition text-xs"
                >
                  <span>
                    <strong className="text-amber-400 underline font-black group-hover:text-amber-300">
                      B
                    </strong>
                    alance Sheet (Liabilities vs Assets)
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono">B</span>
                </button>

                <button
                  onClick={() => setActiveScreen('profit-and-loss')}
                  className="w-full text-left px-3 py-1.5 rounded hover:bg-slate-800/90 hover:text-amber-300 flex items-center justify-between group transition text-xs"
                >
                  <span>
                    <strong className="text-amber-400 underline font-black group-hover:text-amber-300">
                      P
                    </strong>
                    rofit & Loss A/c (Trading & P&L)
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono">P</span>
                </button>

                <button
                  onClick={() => setActiveScreen('stock-summary')}
                  className="w-full text-left px-3 py-1.5 rounded hover:bg-slate-800/90 hover:text-amber-300 flex items-center justify-between group transition text-xs"
                >
                  <span>
                    <strong className="text-amber-400 underline font-black group-hover:text-amber-300">
                      S
                    </strong>
                    tock Summary (Inventory Valuation & Balances)
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono">S</span>
                </button>

                <button
                  onClick={() => setActiveScreen('trial-balance')}
                  className="w-full text-left px-3 py-1.5 rounded hover:bg-slate-800/90 hover:text-amber-300 flex items-center justify-between group transition text-xs"
                >
                  <span>
                    <strong className="text-amber-400 underline font-black group-hover:text-amber-300">
                      T
                    </strong>
                    rial Balance (Group-wise & Ledger Breakdown)
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono">T</span>
                </button>

                <button
                  onClick={() => setActiveScreen('outstanding-receivables')}
                  className="w-full text-left px-3 py-1.5 rounded hover:bg-slate-800/90 hover:text-amber-300 flex items-center justify-between group transition text-xs"
                >
                  <span>
                    <strong className="text-amber-400 underline font-black group-hover:text-amber-300">
                      O
                    </strong>
                    utstanding Bills (Receivables & Payables Aging)
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono">O</span>
                </button>

                <button
                  onClick={() => {
                    if (ledgers.length > 0) openLedgerStatement(ledgers[0].id);
                  }}
                  className="w-full text-left px-3 py-1.5 rounded hover:bg-slate-800/90 hover:text-amber-300 flex items-center justify-between group transition text-xs"
                >
                  <span>
                    <strong className="text-amber-400 underline font-black group-hover:text-amber-300">
                      L
                    </strong>
                    edger Statement / Account Book (Khata)
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono">L</span>
                </button>
              </div>
            </div>
          </div>

          {/* Footer of Gateway */}
          <div className="bg-slate-950/60 p-2 text-center text-[10px] text-slate-400 border-t border-slate-700/80">
            Press highlighted letter to navigate • Press <kbd className="bg-slate-800 text-amber-300 px-1 py-0.5 rounded font-mono">F4-F9</kbd> for Vouchers
          </div>
        </div>
      </div>
    </div>
  );
};
