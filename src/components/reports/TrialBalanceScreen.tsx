import React, { useState, useMemo } from 'react';
import { useAccounting } from '../../context/AccountingContext';
import { generateTrialBalance, TrialBalanceItem } from '../../utils/accountingEngine';
import {
  ChevronDown,
  ChevronRight,
  Printer,
  Download,
  ArrowLeft,
  CheckCircle,
  AlertTriangle,
  Layers,
} from 'lucide-react';

export const TrialBalanceScreen: React.FC = () => {
  const { company, groups, enrichedLedgers, vouchers, setActiveScreen, openLedgerStatement } =
    useAccounting();

  const isClassic = company.theme === 'classic';

  const [expandedGroupIds, setExpandedGroupIds] = useState<Set<string>>(() => {
    // Default expand all top-level groups
    return new Set(groups.map((g) => g.id));
  });

  const [viewMode, setViewMode] = useState<'tree' | 'flat'>('tree');

  const trialBalance = useMemo(() => {
    return generateTrialBalance(groups, enrichedLedgers, vouchers);
  }, [groups, enrichedLedgers, vouchers]);

  const toggleGroup = (id: string) => {
    setExpandedGroupIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const expandAll = () => {
    setExpandedGroupIds(new Set(groups.map((g) => g.id)));
  };

  const collapseAll = () => {
    setExpandedGroupIds(new Set());
  };

  const handleExportCSV = () => {
    const headers = ['Particulars', 'Debit (INR)', 'Credit (INR)'];
    const rows: string[][] = [];

    function traverse(items: TrialBalanceItem[], indent = 0) {
      for (const item of items) {
        rows.push([
          `"${' '.repeat(indent * 4) + item.name}"`,
          item.debit > 0 ? item.debit.toString() : '',
          item.credit > 0 ? item.credit.toString() : '',
        ]);
        if (item.children && item.children.length > 0) {
          traverse(item.children, indent + 1);
        }
      }
    }

    traverse(trialBalance.items);
    rows.push(['"Total"', trialBalance.totalDebit.toString(), trialBalance.totalCredit.toString()]);

    const csv = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const link = document.createElement('a');
    link.href = encodeURI(csv);
    link.download = `Trial_Balance_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  // Render group tree node recursively
  const renderItemNode = (item: TrialBalanceItem, depth = 0) => {
    const isExpanded = expandedGroupIds.has(item.id);
    const hasChildren = item.children && item.children.length > 0;

    return (
      <React.Fragment key={item.id}>
        <tr
          className={`hover:bg-slate-800/60 transition cursor-pointer ${
            item.isGroup
              ? depth === 0
                ? 'bg-slate-800/40 font-bold text-slate-100'
                : 'bg-slate-900/30 font-semibold text-slate-200'
              : 'text-slate-300 font-normal hover:text-amber-300'
          }`}
          onClick={() => {
            if (item.isGroup) {
              toggleGroup(item.id);
            } else {
              // Clicking a ledger opens ledger statement
              openLedgerStatement(item.id);
            }
          }}
        >
          {/* Particulars with indentation & collapse icon */}
          <td className="py-1.5 px-3">
            <div
              className="flex items-center space-x-1"
              style={{ paddingLeft: `${depth * 20}px` }}
            >
              {item.isGroup ? (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleGroup(item.id);
                  }}
                  className="p-0.5 text-slate-400 hover:text-white"
                >
                  {isExpanded ? (
                    <ChevronDown className="w-3.5 h-3.5 text-amber-400" />
                  ) : (
                    <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                  )}
                </button>
              ) : (
                <span className="w-4 inline-block text-slate-600">•</span>
              )}
              <span className={item.isGroup ? 'text-amber-200' : 'text-slate-200'}>
                {item.name}
              </span>
              {!item.isGroup && (
                <span className="text-[10px] text-slate-500 pl-1 group-hover:text-amber-400">
                  (Click to view Khata)
                </span>
              )}
            </div>
          </td>

          {/* Debit (₹) */}
          <td className="py-1.5 px-3 text-right font-mono font-medium text-amber-300 whitespace-nowrap">
            {item.debit > 0
              ? `₹${item.debit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`
              : ''}
          </td>

          {/* Credit (₹) */}
          <td className="py-1.5 px-3 text-right font-mono font-medium text-cyan-300 whitespace-nowrap">
            {item.credit > 0
              ? `₹${item.credit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`
              : ''}
          </td>
        </tr>

        {/* Recursive Children */}
        {item.isGroup && isExpanded && hasChildren && (
          item.children!.map((child) => renderItemNode(child, depth + 1))
        )}
      </React.Fragment>
    );
  };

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
              <Layers className="w-4 h-4 text-amber-400" />
              Trial Balance (Double-Entry Verification)
            </h2>
            <p className="text-[11px] text-slate-400">
              Company: {company.name} | Period: {company.financialYearFrom} to{' '}
              {parseInt(company.financialYearFrom.slice(0, 4)) + 1}-03-31
            </p>
          </div>
        </div>

        {/* View toggles & CSV Export */}
        <div className="flex items-center space-x-2">
          <button
            onClick={expandAll}
            className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded border border-slate-700 text-[11px]"
          >
            Expand All
          </button>
          <button
            onClick={collapseAll}
            className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded border border-slate-700 text-[11px]"
          >
            Collapse All
          </button>
          <button
            onClick={handleExportCSV}
            className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-cyan-300 rounded border border-slate-700 flex items-center gap-1 font-semibold"
          >
            <Download className="w-3.5 h-3.5" />
            <span>CSV</span>
          </button>
        </div>
      </div>

      {/* Trial Balance Table */}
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
                <th className="py-2.5 px-3">Particulars (Group / Ledger Tree)</th>
                <th className="py-2.5 px-3 w-40 text-right">Debit (₹)</th>
                <th className="py-2.5 px-3 w-40 text-right">Credit (₹)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-sans">
              {trialBalance.items.map((item) => renderItemNode(item, 0))}
            </tbody>
          </table>
        </div>

        {/* Grand Total & Balancing Check */}
        <div className="bg-slate-800/95 p-3.5 border-t-2 border-slate-600 flex justify-between items-center text-xs">
          <div className="flex items-center space-x-2">
            {trialBalance.difference < 0.01 ? (
              <div className="flex items-center gap-1.5 text-emerald-400 font-bold">
                <CheckCircle className="w-4 h-4" />
                <span>Trial Balance is Matched & Balanced Perfectly!</span>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 text-red-400 font-bold">
                <AlertTriangle className="w-4 h-4" />
                <span>Difference in Balances: ₹{trialBalance.difference.toFixed(2)}</span>
              </div>
            )}
          </div>

          <div className="flex items-center space-x-8">
            <div className="text-right">
              <span className="text-slate-400 block text-[10px] uppercase">Grand Total Debit:</span>
              <span className="font-mono font-bold text-amber-300 text-sm">
                ₹{trialBalance.totalDebit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </span>
            </div>

            <div className="text-right">
              <span className="text-slate-400 block text-[10px] uppercase">Grand Total Credit:</span>
              <span className="font-mono font-bold text-cyan-300 text-sm">
                ₹{trialBalance.totalCredit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
