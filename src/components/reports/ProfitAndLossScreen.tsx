import React, { useMemo } from 'react';
import { useAccounting } from '../../context/AccountingContext';
import { generateProfitAndLoss } from '../../utils/accountingEngine';
import { ArrowLeft, TrendingUp, Download } from 'lucide-react';

export const ProfitAndLossScreen: React.FC = () => {
  const { company, groups, enrichedLedgers, vouchers, setActiveScreen, openLedgerStatement } =
    useAccounting();

  const isClassic = company.theme === 'classic';

  const pnl = useMemo(() => {
    return generateProfitAndLoss(groups, enrichedLedgers, vouchers);
  }, [groups, enrichedLedgers, vouchers]);

  const tradingLeftTotal = pnl.purchases.total + pnl.directExpenses.total + (pnl.isGrossProfit ? pnl.grossProfit : 0);
  const tradingRightTotal = pnl.sales.total + pnl.directIncomes.total + (!pnl.isGrossProfit ? pnl.grossProfit : 0);

  const pnlLeftTotal = (!pnl.isGrossProfit ? pnl.grossProfit : 0) + pnl.indirectExpenses.total + (pnl.isNetProfit ? pnl.netProfit : 0);
  const pnlRightTotal = (pnl.isGrossProfit ? pnl.grossProfit : 0) + pnl.indirectIncomes.total + (!pnl.isNetProfit ? pnl.netProfit : 0);

  return (
    <div className="flex-1 p-3 md:p-5 flex flex-col max-w-6xl mx-auto w-full select-none text-xs">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3 bg-slate-900 border border-slate-700 p-3 rounded shadow-sm">
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setActiveScreen('gateway')}
            className="flex items-center gap-1 text-slate-400 hover:text-white px-2 py-1 rounded bg-slate-800 border border-slate-700"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Esc (Gateway)</span>
          </button>
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-amber-300 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              Profit & Loss A/c (Trading & P&L Statement)
            </h2>
            <p className="text-[11px] text-slate-400">
              {company.name} | Period: {company.financialYearFrom} to{' '}
              {parseInt(company.financialYearFrom.slice(0, 4)) + 1}-03-31
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <span
            className={`px-3 py-1 rounded font-bold font-mono text-xs border ${
              pnl.isNetProfit
                ? 'bg-emerald-950 text-emerald-400 border-emerald-700'
                : 'bg-red-950 text-red-400 border-red-700'
            }`}
          >
            {pnl.isNetProfit ? 'Net Profit' : 'Net Loss'}: ₹
            {pnl.netProfit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </span>
        </div>
      </div>

      {/* Main Two-Column Tally Trading & P&L Sheet */}
      <div
        className={`flex-1 border-2 rounded shadow-xl overflow-hidden flex flex-col justify-between ${
          isClassic
            ? 'bg-emerald-950/95 border-emerald-700 text-amber-100'
            : 'bg-slate-900 border-slate-700 text-slate-100'
        }`}
      >
        <div className="overflow-x-auto flex-1">
          {/* Section 1: TRADING ACCOUNT */}
          <div className="border-b-2 border-slate-700">
            <div className="bg-slate-800/90 px-3 py-1.5 font-bold uppercase tracking-wider text-slate-300 text-[11px] border-b border-slate-700">
              Trading Account (Gross Profit Computation)
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-700">
              {/* Left Column: Purchases & Direct Expenses */}
              <div className="p-3 space-y-3">
                <div className="font-bold text-slate-300 uppercase text-[10px] pb-1 border-b border-slate-800 flex justify-between">
                  <span>Particulars (Expenses / Debits)</span>
                  <span>Amount (₹)</span>
                </div>

                {/* Purchases */}
                <div>
                  <div className="flex justify-between font-bold text-slate-200">
                    <span>Purchase Accounts</span>
                    <span className="font-mono">
                      ₹{pnl.purchases.total.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                  {pnl.purchases.ledgers.map((l, i) => (
                    <div key={i} className="flex justify-between text-[11px] text-slate-400 pl-4 py-0.5">
                      <span>{l.name}</span>
                      <span className="font-mono">₹{l.amount.toLocaleString('en-IN')}</span>
                    </div>
                  ))}
                </div>

                {/* Direct Expenses */}
                {pnl.directExpenses.total > 0 && (
                  <div>
                    <div className="flex justify-between font-bold text-slate-200">
                      <span>Direct Expenses</span>
                      <span className="font-mono">
                        ₹{pnl.directExpenses.total.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                    {pnl.directExpenses.ledgers.map((l, i) => (
                      <div key={i} className="flex justify-between text-[11px] text-slate-400 pl-4 py-0.5">
                        <span>{l.name}</span>
                        <span className="font-mono">₹{l.amount.toLocaleString('en-IN')}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Gross Profit c/d */}
                {pnl.isGrossProfit && (
                  <div className="flex justify-between font-black text-emerald-400 pt-2 border-t border-slate-800">
                    <span>Gross Profit c/d</span>
                    <span className="font-mono">
                      ₹{pnl.grossProfit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                )}
              </div>

              {/* Right Column: Sales & Direct Incomes */}
              <div className="p-3 space-y-3">
                <div className="font-bold text-slate-300 uppercase text-[10px] pb-1 border-b border-slate-800 flex justify-between">
                  <span>Particulars (Incomes / Credits)</span>
                  <span>Amount (₹)</span>
                </div>

                {/* Sales */}
                <div>
                  <div className="flex justify-between font-bold text-slate-200">
                    <span>Sales Accounts</span>
                    <span className="font-mono">
                      ₹{pnl.sales.total.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                  {pnl.sales.ledgers.map((l, i) => (
                    <div key={i} className="flex justify-between text-[11px] text-slate-400 pl-4 py-0.5">
                      <span>{l.name}</span>
                      <span className="font-mono">₹{l.amount.toLocaleString('en-IN')}</span>
                    </div>
                  ))}
                </div>

                {/* Direct Incomes */}
                {pnl.directIncomes.total > 0 && (
                  <div>
                    <div className="flex justify-between font-bold text-slate-200">
                      <span>Direct Incomes</span>
                      <span className="font-mono">
                        ₹{pnl.directIncomes.total.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                    {pnl.directIncomes.ledgers.map((l, i) => (
                      <div key={i} className="flex justify-between text-[11px] text-slate-400 pl-4 py-0.5">
                        <span>{l.name}</span>
                        <span className="font-mono">₹{l.amount.toLocaleString('en-IN')}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Gross Loss c/d */}
                {!pnl.isGrossProfit && pnl.grossProfit > 0 && (
                  <div className="flex justify-between font-black text-red-400 pt-2 border-t border-slate-800">
                    <span>Gross Loss c/d</span>
                    <span className="font-mono">
                      ₹{pnl.grossProfit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Trading Total Bar */}
            <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-700 bg-slate-800/80 font-mono font-bold text-xs">
              <div className="px-3 py-1.5 flex justify-between text-slate-200">
                <span>Total:</span>
                <span>₹{tradingLeftTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="px-3 py-1.5 flex justify-between text-slate-200">
                <span>Total:</span>
                <span>₹{tradingRightTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
              </div>
            </div>
          </div>

          {/* Section 2: PROFIT & LOSS ACCOUNT */}
          <div>
            <div className="bg-slate-800/90 px-3 py-1.5 font-bold uppercase tracking-wider text-slate-300 text-[11px] border-b border-slate-700">
              Profit & Loss Account (Net Profit Computation)
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-700">
              {/* Left Column: Gross Loss b/d + Indirect Expenses */}
              <div className="p-3 space-y-3">
                <div className="font-bold text-slate-300 uppercase text-[10px] pb-1 border-b border-slate-800 flex justify-between">
                  <span>Particulars (Expenses / Debits)</span>
                  <span>Amount (₹)</span>
                </div>

                {!pnl.isGrossProfit && pnl.grossProfit > 0 && (
                  <div className="flex justify-between font-bold text-red-400">
                    <span>Gross Loss b/d</span>
                    <span className="font-mono">
                      ₹{pnl.grossProfit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                )}

                {/* Indirect Expenses */}
                <div>
                  <div className="flex justify-between font-bold text-slate-200">
                    <span>Indirect Expenses</span>
                    <span className="font-mono">
                      ₹{pnl.indirectExpenses.total.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                  {pnl.indirectExpenses.ledgers.map((l, i) => (
                    <div key={i} className="flex justify-between text-[11px] text-slate-400 pl-4 py-0.5">
                      <span>{l.name}</span>
                      <span className="font-mono">₹{l.amount.toLocaleString('en-IN')}</span>
                    </div>
                  ))}
                </div>

                {/* Net Profit */}
                {pnl.isNetProfit && (
                  <div className="flex justify-between font-black text-emerald-400 pt-3 border-t border-slate-800">
                    <span>Nett Profit (Transferred to Capital A/c)</span>
                    <span className="font-mono">
                      ₹{pnl.netProfit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                )}
              </div>

              {/* Right Column: Gross Profit b/d + Indirect Incomes */}
              <div className="p-3 space-y-3">
                <div className="font-bold text-slate-300 uppercase text-[10px] pb-1 border-b border-slate-800 flex justify-between">
                  <span>Particulars (Incomes / Credits)</span>
                  <span>Amount (₹)</span>
                </div>

                {pnl.isGrossProfit && (
                  <div className="flex justify-between font-bold text-emerald-400">
                    <span>Gross Profit b/d</span>
                    <span className="font-mono">
                      ₹{pnl.grossProfit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                )}

                {/* Indirect Incomes */}
                {pnl.indirectIncomes.total > 0 && (
                  <div>
                    <div className="flex justify-between font-bold text-slate-200">
                      <span>Indirect Incomes</span>
                      <span className="font-mono">
                        ₹{pnl.indirectIncomes.total.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                    {pnl.indirectIncomes.ledgers.map((l, i) => (
                      <div key={i} className="flex justify-between text-[11px] text-slate-400 pl-4 py-0.5">
                        <span>{l.name}</span>
                        <span className="font-mono">₹{l.amount.toLocaleString('en-IN')}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Net Loss */}
                {!pnl.isNetProfit && pnl.netProfit > 0 && (
                  <div className="flex justify-between font-black text-red-400 pt-3 border-t border-slate-800">
                    <span>Nett Loss (Transferred to Capital A/c)</span>
                    <span className="font-mono">
                      ₹{pnl.netProfit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* P&L Total Bar */}
            <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-700 bg-slate-800/80 font-mono font-bold text-xs">
              <div className="px-3 py-1.5 flex justify-between text-slate-200">
                <span>Total:</span>
                <span>₹{pnlLeftTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="px-3 py-1.5 flex justify-between text-slate-200">
                <span>Total:</span>
                <span>₹{pnlRightTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
