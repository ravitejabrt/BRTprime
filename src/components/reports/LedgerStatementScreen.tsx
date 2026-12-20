import React, { useState, useMemo } from 'react';
import { useAccounting } from '../../context/AccountingContext';
import { generateLedgerStatement } from '../../utils/accountingEngine';
import {
  Calendar,
  Printer,
  Download,
  ArrowLeft,
  BookOpen,
  Search,
} from 'lucide-react';

export const LedgerStatementScreen: React.FC = () => {
  const {
    company,
    enrichedLedgers,
    vouchers,
    selectedLedgerIdForStatement,
    openLedgerStatement,
    setActiveScreen,
    openVoucherEntry,
  } = useAccounting();

  const isClassic = company.theme === 'classic';

  const [currentLedgerId, setCurrentLedgerId] = useState<string>(() => {
    return selectedLedgerIdForStatement || (enrichedLedgers[0] ? enrichedLedgers[0].id : '');
  });

  const [fromDate, setFromDate] = useState<string>('2024-04-01');
  const [toDate, setToDate] = useState<string>('2025-03-31');
  const [searchTerm, setSearchTerm] = useState<string>('');

  const statement = useMemo(() => {
    if (!currentLedgerId) return null;
    return generateLedgerStatement(
      currentLedgerId,
      enrichedLedgers,
      vouchers,
      fromDate || undefined,
      toDate || undefined
    );
  }, [currentLedgerId, enrichedLedgers, vouchers, fromDate, toDate]);

  const filteredLines = useMemo(() => {
    if (!statement) return [];
    if (!searchTerm) return statement.lines;
    const term = searchTerm.toLowerCase();
    return statement.lines.filter(
      (l) =>
        l.particulars.toLowerCase().includes(term) ||
        l.narration.toLowerCase().includes(term) ||
        l.voucherNumber.includes(term)
    );
  }, [statement, searchTerm]);

  const handleExportCSV = () => {
    if (!statement) return;
    const headers = ['Date', 'Particulars', 'Voucher Type', 'Voucher No', 'Debit (INR)', 'Credit (INR)', 'Balance (INR)', 'Dr/Cr', 'Narration'];
    const rows = statement.lines.map((l) => [
      l.date,
      `"${l.particulars.replace(/"/g, '""')}"`,
      l.voucherType,
      l.voucherNumber,
      l.debit || '',
      l.credit || '',
      l.runningBalance,
      l.runningBalanceType,
      `"${l.narration.replace(/"/g, '""')}"`,
    ]);

    const csv = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const link = document.createElement('a');
    link.href = encodeURI(csv);
    link.download = `Ledger_${statement.ledger.name.replace(/\s+/g, '_')}_Statement.csv`;
    link.click();
  };

  return (
    <div className="flex-1 p-3 md:p-5 flex flex-col max-w-6xl mx-auto w-full select-none text-xs">
      {/* Top Bar */}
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
              <BookOpen className="w-4 h-4 text-amber-400" />
              Ledger Account Book (Khata)
            </h2>
            <p className="text-[11px] text-slate-400">
              Detailed ledger vouchers statement & running balances
            </p>
          </div>
        </div>

        {/* Ledger Selector & Date Range */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Ledger Picker */}
          <select
            value={currentLedgerId}
            onChange={(e) => setCurrentLedgerId(e.target.value)}
            className="bg-slate-800 border border-slate-700 rounded px-3 py-1.5 text-amber-300 font-bold focus:outline-none max-w-xs"
          >
            {enrichedLedgers.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name}
              </option>
            ))}
          </select>

          {/* Date range */}
          <div className="flex items-center space-x-1 bg-slate-800 px-2 py-1 rounded border border-slate-700 text-slate-200">
            <span className="text-[10px] text-slate-400">From:</span>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="bg-transparent font-mono focus:outline-none"
            />
            <span className="text-[10px] text-slate-400 ml-1">To:</span>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="bg-transparent font-mono focus:outline-none"
            />
          </div>

          <button
            onClick={handleExportCSV}
            className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-cyan-300 rounded border border-slate-700 flex items-center gap-1 font-semibold"
            title="Export Ledger Statement to CSV"
          >
            <Download className="w-3.5 h-3.5" />
            <span>CSV</span>
          </button>
        </div>
      </div>

      {statement && (
        <div
          className={`flex-1 border-2 rounded shadow-xl overflow-hidden flex flex-col justify-between ${
            isClassic
              ? 'bg-emerald-950/95 border-emerald-700 text-amber-100'
              : 'bg-slate-900 border-slate-700 text-slate-100'
          }`}
        >
          {/* Header Summary for Selected Ledger */}
          <div className="bg-slate-800/80 px-4 py-3 border-b border-slate-700 flex flex-wrap justify-between items-center gap-3">
            <div>
              <h3 className="text-base font-bold text-amber-300">{statement.ledger.name}</h3>
              {statement.ledger.alias && (
                <div className="text-[11px] text-slate-400">Alias: {statement.ledger.alias}</div>
              )}
              {statement.ledger.taxDetails?.gstin && (
                <div className="text-[11px] text-emerald-400 font-mono">
                  GSTIN: {statement.ledger.taxDetails.gstin}
                </div>
              )}
            </div>

            <div className="flex items-center space-x-6 text-xs">
              <div className="text-right">
                <span className="text-slate-400 block text-[10px] uppercase">Opening Balance:</span>
                <span className="font-mono font-bold text-slate-200">
                  ₹{statement.openingBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}{' '}
                  <span className="text-amber-400">{statement.openingBalanceType}</span>
                </span>
              </div>

              <div className="text-right border-l border-slate-700 pl-4">
                <span className="text-slate-400 block text-[10px] uppercase">Closing Balance:</span>
                <span className="font-mono font-bold text-emerald-400 text-sm">
                  ₹{statement.closingBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}{' '}
                  <span className="text-amber-300">{statement.closingBalanceType}</span>
                </span>
              </div>
            </div>
          </div>

          {/* Statement Entries Table */}
          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-700 uppercase text-[10px] bg-slate-800/90 text-slate-400 sticky top-0">
                  <th className="py-2 px-3 w-24">Date</th>
                  <th className="py-2 px-3">Particulars (Opposite A/c)</th>
                  <th className="py-2 px-3 w-24">Vch Type</th>
                  <th className="py-2 px-2 w-20">Vch No.</th>
                  <th className="py-2 px-3 w-28 text-right">Debit (₹)</th>
                  <th className="py-2 px-3 w-28 text-right">Credit (₹)</th>
                  <th className="py-2 px-3 w-32 text-right">Closing Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-sans">
                {/* Row for Opening Balance */}
                <tr className="bg-slate-950/40 font-semibold italic text-slate-400 text-xs">
                  <td className="py-2 px-3 font-mono">{fromDate}</td>
                  <td className="py-2 px-3" colSpan={3}>
                    Opening Balance b/f
                  </td>
                  <td className="py-2 px-3 text-right font-mono text-amber-300">
                    {statement.openingBalanceType === 'Dr'
                      ? `₹${statement.openingBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`
                      : ''}
                  </td>
                  <td className="py-2 px-3 text-right font-mono text-cyan-300">
                    {statement.openingBalanceType === 'Cr'
                      ? `₹${statement.openingBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`
                      : ''}
                  </td>
                  <td className="py-2 px-3 text-right font-mono font-bold text-slate-300">
                    ₹{statement.openingBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}{' '}
                    {statement.openingBalanceType}
                  </td>
                </tr>

                {filteredLines.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-8 text-slate-500">
                      No voucher entries for this period.
                    </td>
                  </tr>
                ) : (
                  filteredLines.map((line, idx) => {
                    const originalVoucher = vouchers.find((v) => v.id === line.voucherId);

                    return (
                      <tr
                        key={idx}
                        className="hover:bg-slate-800/50 transition cursor-pointer group"
                        onClick={() => {
                          if (originalVoucher) {
                            openVoucherEntry(originalVoucher.voucherType, originalVoucher);
                          }
                        }}
                      >
                        <td className="py-2 px-3 font-mono text-slate-300 whitespace-nowrap">
                          {line.date}
                        </td>
                        <td className="py-2 px-3">
                          <div className="font-semibold text-slate-100">{line.particulars}</div>
                          {line.narration && (
                            <div className="text-[10px] text-slate-400 italic line-clamp-1">
                              {line.narration}
                            </div>
                          )}
                          {line.billAllocations && line.billAllocations.length > 0 && (
                            <div className="text-[9px] text-cyan-400">
                              Ref: {line.billAllocations.map((b) => `${b.refType} ${b.refNo}`).join(', ')}
                            </div>
                          )}
                        </td>
                        <td className="py-2 px-3">
                          <span className="font-medium text-slate-300">{line.voucherType}</span>
                        </td>
                        <td className="py-2 px-2 font-mono font-bold text-amber-300">
                          {line.voucherNumber}
                        </td>
                        <td className="py-2 px-3 text-right font-mono font-bold text-amber-300 whitespace-nowrap">
                          {line.debit > 0
                            ? `₹${line.debit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`
                            : ''}
                        </td>
                        <td className="py-2 px-3 text-right font-mono font-bold text-cyan-300 whitespace-nowrap">
                          {line.credit > 0
                            ? `₹${line.credit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`
                            : ''}
                        </td>
                        <td className="py-2 px-3 text-right font-mono font-bold text-slate-200 whitespace-nowrap">
                          ₹{line.runningBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}{' '}
                          <span className="text-amber-400 text-[10px]">{line.runningBalanceType}</span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Statement Footer */}
          <div className="bg-slate-800/95 p-3 border-t border-slate-700 flex justify-between items-center text-xs">
            <span className="text-slate-400">
              Total Transactions: <strong className="text-slate-200">{filteredLines.length}</strong>
            </span>

            <div className="flex items-center space-x-6">
              <div className="flex items-center space-x-2">
                <span className="text-slate-400">Total Debit:</span>
                <span className="font-mono font-bold text-amber-300">
                  ₹{statement.totalDebit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </span>
              </div>

              <div className="flex items-center space-x-2">
                <span className="text-slate-400">Total Credit:</span>
                <span className="font-mono font-bold text-cyan-300">
                  ₹{statement.totalCredit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </span>
              </div>

              <div className="flex items-center space-x-2 border-l border-slate-700 pl-4">
                <span className="text-slate-300 font-bold">Closing Balance:</span>
                <span className="font-mono font-black text-emerald-400 text-sm">
                  ₹{statement.closingBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}{' '}
                  {statement.closingBalanceType}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
