import React, { useState, useMemo } from 'react';
import { useAccounting } from '../../context/AccountingContext';
import { generateOutstandingReport } from '../../utils/accountingEngine';
import { ArrowLeft, Clock, ArrowUpRight, ArrowDownRight, Download } from 'lucide-react';

export const OutstandingScreen: React.FC = () => {
  const { company, enrichedLedgers, vouchers, activeScreen, setActiveScreen, openLedgerStatement } =
    useAccounting();

  const isClassic = company.theme === 'classic';

  const [activeTab, setActiveTab] = useState<'receivables' | 'payables'>(() => {
    return activeScreen === 'outstanding-payables' ? 'payables' : 'receivables';
  });

  const bills = useMemo(() => {
    return generateOutstandingReport(activeTab, enrichedLedgers, vouchers);
  }, [activeTab, enrichedLedgers, vouchers]);

  const totalPending = useMemo(() => {
    return bills.reduce((sum, b) => sum + b.pendingAmount, 0);
  }, [bills]);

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
              <Clock className="w-4 h-4 text-amber-400" />
              Bills Outstanding & Aging Analysis
            </h2>
            <p className="text-[11px] text-slate-400">
              Bill-wise pending balances and overdue days
            </p>
          </div>
        </div>

        {/* Tab switch */}
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setActiveTab('receivables')}
            className={`px-3 py-1.5 rounded font-bold flex items-center gap-1.5 border transition ${
              activeTab === 'receivables'
                ? 'bg-amber-500 text-slate-950 border-amber-400'
                : 'bg-slate-800 text-slate-300 border-slate-700'
            }`}
          >
            <ArrowUpRight className="w-4 h-4" />
            <span>Receivables (Debtors)</span>
          </button>
          <button
            onClick={() => setActiveTab('payables')}
            className={`px-3 py-1.5 rounded font-bold flex items-center gap-1.5 border transition ${
              activeTab === 'payables'
                ? 'bg-purple-600 text-white border-purple-400'
                : 'bg-slate-800 text-slate-300 border-slate-700'
            }`}
          >
            <ArrowDownRight className="w-4 h-4" />
            <span>Payables (Creditors)</span>
          </button>
        </div>
      </div>

      {/* Main Table */}
      <div
        className={`flex-1 border-2 rounded shadow-xl overflow-hidden flex flex-col justify-between ${
          isClassic
            ? 'bg-emerald-950/95 border-emerald-700 text-amber-100'
            : 'bg-slate-900 border-slate-700 text-slate-100'
        }`}
      >
        <div className="overflow-x-auto flex-1">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-700 uppercase text-[10px] bg-slate-800/90 text-slate-400 sticky top-0">
                <th className="py-2.5 px-3">Party Name</th>
                <th className="py-2.5 px-2 w-28">Bill / Ref No.</th>
                <th className="py-2.5 px-2 w-24">Date</th>
                <th className="py-2.5 px-2 w-24">Due Date</th>
                <th className="py-2.5 px-2 w-20 text-center">Overdue</th>
                <th className="py-2.5 px-3 w-28 text-right">Bill Amt (₹)</th>
                <th className="py-2.5 px-3 w-28 text-right">Settled (₹)</th>
                <th className="py-2.5 px-3 w-32 text-right">Pending (₹)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-sans">
              {bills.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-10 text-slate-500">
                    No outstanding bills pending in this register.
                  </td>
                </tr>
              ) : (
                bills.map((b, idx) => (
                  <tr
                    key={idx}
                    className="hover:bg-slate-800/50 transition cursor-pointer"
                    onClick={() => openLedgerStatement(b.ledgerId)}
                  >
                    <td className="py-2 px-3 font-semibold text-slate-200">
                      {b.partyName}
                    </td>
                    <td className="py-2 px-2 font-mono text-cyan-300 font-bold">{b.refNo}</td>
                    <td className="py-2 px-2 font-mono text-slate-400">{b.date}</td>
                    <td className="py-2 px-2 font-mono text-slate-400">{b.dueDate || '-'}</td>
                    <td className="py-2 px-2 text-center">
                      <span
                        className={`font-mono px-1.5 py-0.5 rounded text-[10px] ${
                          b.overdueDays > 30
                            ? 'bg-red-950 text-red-400 font-bold border border-red-800'
                            : 'bg-slate-800 text-slate-300'
                        }`}
                      >
                        {b.overdueDays} d
                      </span>
                    </td>
                    <td className="py-2 px-3 text-right font-mono text-slate-300">
                      ₹{b.billAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-2 px-3 text-right font-mono text-slate-400">
                      ₹{b.settledAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-2 px-3 text-right font-mono font-bold text-amber-300">
                      ₹{b.pendingAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Footer Summary */}
        <div className="bg-slate-800/95 p-3 border-t border-slate-700 flex justify-between items-center text-xs">
          <span className="text-slate-400">
            Pending Bills Count: <strong className="text-slate-200">{bills.length}</strong>
          </span>
          <div className="flex items-center space-x-3">
            <span className="text-slate-400 font-bold uppercase">
              Total {activeTab === 'receivables' ? 'Receivable' : 'Payable'}:
            </span>
            <span className="font-mono font-black text-amber-300 text-sm">
              ₹{totalPending.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
