import React, { useMemo } from 'react';
import { useAccounting } from '../../context/AccountingContext';
import { computeLedgerBalances } from '../../utils/accountingEngine';
import { ArrowLeft, CreditCard, DollarSign, BookOpen, Plus } from 'lucide-react';

export const CashBankBookScreen: React.FC = () => {
  const { company, enrichedLedgers, vouchers, setActiveScreen, openLedgerStatement, openVoucherEntry } =
    useAccounting();

  const isClassic = company.theme === 'classic';

  const balanceMap = useMemo(() => {
    return computeLedgerBalances(enrichedLedgers, vouchers);
  }, [enrichedLedgers, vouchers]);

  const cashLedgers = useMemo(() => {
    return enrichedLedgers.filter((l) => l.groupId === 'grp_cash_in_hand');
  }, [enrichedLedgers]);

  const bankLedgers = useMemo(() => {
    return enrichedLedgers.filter((l) => l.groupId === 'grp_bank_accounts');
  }, [enrichedLedgers]);

  const totalCashBalance = cashLedgers.reduce((sum, l) => {
    const b = balanceMap.get(l.id);
    return sum + (b && b.balanceType === 'Dr' ? b.balance : -(b?.balance || 0));
  }, 0);

  const totalBankBalance = bankLedgers.reduce((sum, l) => {
    const b = balanceMap.get(l.id);
    return sum + (b && b.balanceType === 'Dr' ? b.balance : -(b?.balance || 0));
  }, 0);

  return (
    <div className="flex-1 p-3 md:p-5 flex flex-col max-w-5xl mx-auto w-full select-none text-xs">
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
              <CreditCard className="w-4 h-4 text-cyan-400" />
              Cash / Bank Book Summary & Registers
            </h2>
            <p className="text-[11px] text-slate-400">
              Overview of liquid funds, bank accounts & cash-in-hand
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => openVoucherEntry('Contra')}
            className="px-3 py-1 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Contra Entry (F4)</span>
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {/* Cash in Hand Section */}
        <div
          className={`border-2 rounded shadow-xl overflow-hidden ${
            isClassic
              ? 'bg-emerald-950/95 border-emerald-700 text-amber-100'
              : 'bg-slate-900 border-slate-700 text-slate-100'
          }`}
        >
          <div className="bg-slate-800/90 px-4 py-2.5 border-b border-slate-700 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-emerald-400" />
              <h3 className="font-bold text-sm text-slate-200 uppercase">Cash-in-hand Register</h3>
            </div>
            <span className="font-mono font-bold text-emerald-400">
              Total Cash: ₹{totalCashBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </span>
          </div>

          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-700 uppercase text-[10px] bg-slate-800/50 text-slate-400">
                <th className="py-2 px-3">Ledger Name</th>
                <th className="py-2 px-3 w-32 text-right">Debit (Inflow)</th>
                <th className="py-2 px-3 w-32 text-right">Credit (Outflow)</th>
                <th className="py-2 px-3 w-36 text-right">Closing Balance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-sans">
              {cashLedgers.map((l) => {
                const b = balanceMap.get(l.id);
                return (
                  <tr
                    key={l.id}
                    className="hover:bg-slate-800/50 transition cursor-pointer"
                    onClick={() => openLedgerStatement(l.id)}
                  >
                    <td className="py-2 px-3 font-semibold text-slate-200 flex items-center gap-2">
                      <BookOpen className="w-3.5 h-3.5 text-slate-400" />
                      <span>{l.name}</span>
                    </td>
                    <td className="py-2 px-3 text-right font-mono text-amber-300">
                      ₹{b?.totalDebit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-2 px-3 text-right font-mono text-cyan-300">
                      ₹{b?.totalCredit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-2 px-3 text-right font-mono font-bold text-emerald-400">
                      ₹{b?.balance.toLocaleString('en-IN', { minimumFractionDigits: 2 })} {b?.balanceType}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Bank Accounts Section */}
        <div
          className={`border-2 rounded shadow-xl overflow-hidden ${
            isClassic
              ? 'bg-emerald-950/95 border-emerald-700 text-amber-100'
              : 'bg-slate-900 border-slate-700 text-slate-100'
          }`}
        >
          <div className="bg-slate-800/90 px-4 py-2.5 border-b border-slate-700 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-cyan-400" />
              <h3 className="font-bold text-sm text-slate-200 uppercase">Bank Accounts Register</h3>
            </div>
            <span className="font-mono font-bold text-cyan-300">
              Total Bank: ₹{totalBankBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </span>
          </div>

          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-700 uppercase text-[10px] bg-slate-800/50 text-slate-400">
                <th className="py-2 px-3">Bank Name & A/c Details</th>
                <th className="py-2 px-3 w-32 text-right">Debit (Deposits)</th>
                <th className="py-2 px-3 w-32 text-right">Credit (Withdrawals)</th>
                <th className="py-2 px-3 w-36 text-right">Closing Balance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-sans">
              {bankLedgers.map((l) => {
                const b = balanceMap.get(l.id);
                return (
                  <tr
                    key={l.id}
                    className="hover:bg-slate-800/50 transition cursor-pointer"
                    onClick={() => openLedgerStatement(l.id)}
                  >
                    <td className="py-2.5 px-3">
                      <div className="font-semibold text-slate-200">{l.name}</div>
                      {l.bankDetails && (
                        <div className="text-[10px] text-slate-400 font-mono">
                          A/c: {l.bankDetails.accountNo} | IFSC: {l.bankDetails.ifscCode} ({l.bankDetails.branch})
                        </div>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-amber-300">
                      ₹{b?.totalDebit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-cyan-300">
                      ₹{b?.totalCredit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold text-cyan-300">
                      ₹{b?.balance.toLocaleString('en-IN', { minimumFractionDigits: 2 })} {b?.balanceType}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
