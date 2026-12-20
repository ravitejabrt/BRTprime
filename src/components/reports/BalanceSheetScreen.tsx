import React, { useMemo } from 'react';
import { useAccounting } from '../../context/AccountingContext';
import { generateBalanceSheet } from '../../utils/accountingEngine';
import { ArrowLeft, CheckCircle, AlertTriangle, ShieldCheck, Download } from 'lucide-react';

export const BalanceSheetScreen: React.FC = () => {
  const { company, groups, enrichedLedgers, vouchers, setActiveScreen, openLedgerStatement } =
    useAccounting();

  const isClassic = company.theme === 'classic';

  const balanceSheet = useMemo(() => {
    return generateBalanceSheet(groups, enrichedLedgers, vouchers);
  }, [groups, enrichedLedgers, vouchers]);

  const isBalanced = balanceSheet.difference < 0.01;

  const handleExportCSV = () => {
    const headers = ['Liabilities', 'Amount (INR)', 'Assets', 'Amount (INR)'];
    const maxRows = Math.max(
      balanceSheet.liabilities.reduce((sum, s) => sum + s.items.length + 1, 0),
      balanceSheet.assets.reduce((sum, s) => sum + s.items.length + 1, 0)
    );

    const leftLines: { text: string; amount: number | string }[] = [];
    for (const sec of balanceSheet.liabilities) {
      leftLines.push({ text: sec.title.toUpperCase(), amount: sec.total });
      for (const item of sec.items) {
        leftLines.push({ text: `  ${item.name}`, amount: item.amount });
      }
    }

    const rightLines: { text: string; amount: number | string }[] = [];
    for (const sec of balanceSheet.assets) {
      rightLines.push({ text: sec.title.toUpperCase(), amount: sec.total });
      for (const item of sec.items) {
        rightLines.push({ text: `  ${item.name}`, amount: item.amount });
      }
    }

    const rows: string[][] = [];
    const count = Math.max(leftLines.length, rightLines.length);
    for (let i = 0; i < count; i++) {
      const l = leftLines[i] || { text: '', amount: '' };
      const r = rightLines[i] || { text: '', amount: '' };
      rows.push([`"${l.text}"`, l.amount.toString(), `"${r.text}"`, r.amount.toString()]);
    }

    rows.push([
      '"TOTAL LIABILITIES"',
      balanceSheet.totalLiabilities.toString(),
      '"TOTAL ASSETS"',
      balanceSheet.totalAssets.toString(),
    ]);

    const csv = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const link = document.createElement('a');
    link.href = encodeURI(csv);
    link.download = `Balance_Sheet_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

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
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              Balance Sheet (Horizontal Format - BRT Prime)
            </h2>
            <p className="text-[11px] text-slate-400">
              {company.name} | as on 31-Mar-{parseInt(company.financialYearFrom.slice(0, 4)) + 1}
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleExportCSV}
            className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-cyan-300 rounded border border-slate-700 flex items-center gap-1 font-semibold"
          >
            <Download className="w-3.5 h-3.5" />
            <span>CSV</span>
          </button>
        </div>
      </div>

      {/* Main Two-Column Balance Sheet */}
      <div
        className={`flex-1 border-2 rounded shadow-xl overflow-hidden flex flex-col justify-between ${
          isClassic
            ? 'bg-emerald-950/95 border-emerald-700 text-amber-100'
            : 'bg-slate-900 border-slate-700 text-slate-100'
        }`}
      >
        <div className="overflow-x-auto flex-1">
          <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-700 min-h-full">
            {/* LEFT COLUMN: LIABILITIES */}
            <div className="p-3 space-y-4">
              <div className="font-bold text-slate-300 uppercase text-[11px] pb-1.5 border-b border-slate-700 flex justify-between bg-slate-800/60 px-2 py-1 rounded">
                <span>Liabilities & Capital</span>
                <span>Amount (₹)</span>
              </div>

              {balanceSheet.liabilities.map((section, idx) => (
                <div key={idx} className="space-y-1">
                  <div className="flex justify-between font-bold text-slate-200 border-b border-slate-800 pb-1">
                    <span className="text-amber-300">{section.title}</span>
                    <span className="font-mono text-amber-300">
                      ₹{section.total.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </span>
                  </div>

                  <div className="pl-3 space-y-1 pt-1">
                    {section.items.map((item, itemIdx) => (
                      <div
                        key={itemIdx}
                        className="flex justify-between text-[11px] text-slate-300 hover:text-white"
                      >
                        <span className={item.isSubgroup ? 'font-semibold text-slate-200' : 'text-slate-400'}>
                          {item.name}
                        </span>
                        <span className="font-mono text-slate-300">
                          ₹{item.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* RIGHT COLUMN: ASSETS */}
            <div className="p-3 space-y-4">
              <div className="font-bold text-slate-300 uppercase text-[11px] pb-1.5 border-b border-slate-700 flex justify-between bg-slate-800/60 px-2 py-1 rounded">
                <span>Assets</span>
                <span>Amount (₹)</span>
              </div>

              {balanceSheet.assets.map((section, idx) => (
                <div key={idx} className="space-y-1">
                  <div className="flex justify-between font-bold text-slate-200 border-b border-slate-800 pb-1">
                    <span className="text-cyan-300">{section.title}</span>
                    <span className="font-mono text-cyan-300">
                      ₹{section.total.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </span>
                  </div>

                  <div className="pl-3 space-y-1 pt-1">
                    {section.items.map((item, itemIdx) => (
                      <div
                        key={itemIdx}
                        className="flex justify-between text-[11px] text-slate-300 hover:text-white"
                      >
                        <span className={item.isSubgroup ? 'font-semibold text-slate-200' : 'text-slate-400'}>
                          {item.name}
                        </span>
                        <span className="font-mono text-slate-300">
                          ₹{item.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer Total Bar & Balancing Status */}
        <div className="border-t-2 border-slate-700 bg-slate-800/95 p-3">
          <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-700 font-mono font-bold text-xs">
            <div className="px-3 py-1 flex justify-between items-center text-slate-200">
              <span className="font-sans uppercase text-slate-400">Total Liabilities:</span>
              <span className="text-sm font-bold text-amber-300">
                ₹{balanceSheet.totalLiabilities.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </span>
            </div>
            <div className="px-3 py-1 flex justify-between items-center text-slate-200">
              <span className="font-sans uppercase text-slate-400">Total Assets:</span>
              <span className="text-sm font-bold text-cyan-300">
                ₹{balanceSheet.totalAssets.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </span>
            </div>
          </div>

          <div className="mt-2 pt-2 border-t border-slate-700 flex justify-between items-center text-xs">
            {isBalanced ? (
              <div className="flex items-center gap-1.5 text-emerald-400 font-bold">
                <CheckCircle className="w-4 h-4" />
                <span>Balance Sheet is Perfectly Balanced (Liabilities = Assets)</span>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 text-amber-400 font-bold">
                <AlertTriangle className="w-4 h-4" />
                <span>Difference in Balance Sheet: ₹{balanceSheet.difference.toFixed(2)}</span>
              </div>
            )}
            <span className="text-slate-400 text-[11px]">
              Net Profit from P&L is automatically integrated into Capital Account
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
