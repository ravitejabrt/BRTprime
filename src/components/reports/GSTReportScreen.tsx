import React, { useMemo } from 'react';
import { useAccounting } from '../../context/AccountingContext';
import { generateGSTReport } from '../../utils/accountingEngine';
import { ArrowLeft, ShieldCheck, Download, FileSpreadsheet } from 'lucide-react';

export const GSTReportScreen: React.FC = () => {
  const { company, vouchers, setActiveScreen } = useAccounting();
  const isClassic = company.theme === 'classic';

  const gst = useMemo(() => {
    return generateGSTReport(vouchers);
  }, [vouchers]);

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
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              GST Analysis & Computation (GSTR-1 & GSTR-3B)
            </h2>
            <p className="text-[11px] text-slate-400">
              Company GSTIN: <strong className="text-emerald-400 font-mono">{company.gstin}</strong> | State: {company.state}
            </p>
          </div>
        </div>
      </div>

      <div
        className={`flex-1 border-2 rounded shadow-xl overflow-hidden p-4 space-y-5 ${
          isClassic
            ? 'bg-emerald-950/95 border-emerald-700 text-amber-100'
            : 'bg-slate-900 border-slate-700 text-slate-100'
        }`}
      >
        {/* Outward Supplies (GSTR-1) */}
        <div className="bg-slate-800/80 p-3.5 rounded border border-slate-700 space-y-2">
          <div className="flex justify-between items-center border-b border-slate-700 pb-2">
            <h3 className="font-bold text-sm text-amber-300 uppercase tracking-wide">
              1. Outward Supplies (Sales) - GSTR-1
            </h3>
            <span className="font-mono text-xs text-slate-400">
              Taxable Value: ₹{gst.outwardTaxable.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 pt-1">
            <div className="bg-slate-900/90 p-2.5 rounded border border-slate-700">
              <span className="text-[10px] text-slate-400 block uppercase">Output CGST (Central):</span>
              <span className="font-mono font-bold text-cyan-300 text-sm">
                ₹{gst.outputCGST.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </span>
            </div>
            <div className="bg-slate-900/90 p-2.5 rounded border border-slate-700">
              <span className="text-[10px] text-slate-400 block uppercase">Output SGST (State):</span>
              <span className="font-mono font-bold text-cyan-300 text-sm">
                ₹{gst.outputSGST.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </span>
            </div>
            <div className="bg-slate-900/90 p-2.5 rounded border border-slate-700">
              <span className="text-[10px] text-slate-400 block uppercase">Output IGST (Interstate):</span>
              <span className="font-mono font-bold text-indigo-300 text-sm">
                ₹{gst.outputIGST.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </span>
            </div>
            <div className="bg-slate-900/90 p-2.5 rounded border border-slate-700">
              <span className="text-[10px] text-slate-400 block uppercase">Total Output Tax Liability:</span>
              <span className="font-mono font-black text-amber-300 text-sm">
                ₹{gst.totalOutputTax.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </span>
            </div>
          </div>
        </div>

        {/* Inward Supplies & Eligible ITC (GSTR-2B / 3B) */}
        <div className="bg-slate-800/80 p-3.5 rounded border border-slate-700 space-y-2">
          <div className="flex justify-between items-center border-b border-slate-700 pb-2">
            <h3 className="font-bold text-sm text-cyan-300 uppercase tracking-wide">
              2. Eligible Input Tax Credit (ITC on Purchases) - GSTR-3B Table 4
            </h3>
            <span className="font-mono text-xs text-slate-400">
              Taxable Inward: ₹{gst.inwardTaxable.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 pt-1">
            <div className="bg-slate-900/90 p-2.5 rounded border border-slate-700">
              <span className="text-[10px] text-slate-400 block uppercase">Input CGST (Credit):</span>
              <span className="font-mono font-bold text-cyan-300 text-sm">
                ₹{gst.inputCGST.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </span>
            </div>
            <div className="bg-slate-900/90 p-2.5 rounded border border-slate-700">
              <span className="text-[10px] text-slate-400 block uppercase">Input SGST (Credit):</span>
              <span className="font-mono font-bold text-cyan-300 text-sm">
                ₹{gst.inputSGST.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </span>
            </div>
            <div className="bg-slate-900/90 p-2.5 rounded border border-slate-700">
              <span className="text-[10px] text-slate-400 block uppercase">Input IGST (Credit):</span>
              <span className="font-mono font-bold text-indigo-300 text-sm">
                ₹{gst.inputIGST.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </span>
            </div>
            <div className="bg-slate-900/90 p-2.5 rounded border border-slate-700">
              <span className="text-[10px] text-slate-400 block uppercase">Total ITC Available:</span>
              <span className="font-mono font-black text-cyan-300 text-sm">
                ₹{gst.totalInputTax.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </span>
            </div>
          </div>
        </div>

        {/* Net GST Payable / Refundable Summary */}
        <div className="bg-slate-800/90 p-4 rounded border-2 border-emerald-500/80 space-y-3">
          <h3 className="font-bold text-sm text-emerald-400 uppercase tracking-wide">
            3. Net Tax Payable (Output Tax - Eligible ITC)
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="bg-slate-900 p-3 rounded border border-slate-700">
              <span className="text-slate-400 block text-xs">Net CGST Payable:</span>
              <span className="font-mono font-bold text-slate-100 text-base">
                ₹{gst.netCGSTPayable.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </span>
            </div>
            <div className="bg-slate-900 p-3 rounded border border-slate-700">
              <span className="text-slate-400 block text-xs">Net SGST Payable:</span>
              <span className="font-mono font-bold text-slate-100 text-base">
                ₹{gst.netSGSTPayable.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </span>
            </div>
            <div className="bg-slate-900 p-3 rounded border border-slate-700">
              <span className="text-slate-400 block text-xs">Net IGST Payable:</span>
              <span className="font-mono font-bold text-slate-100 text-base">
                ₹{gst.netIGSTPayable.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </span>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-700 flex justify-between items-center">
            <span className="font-bold text-slate-200">
              Total Net GST Payable to Government:
            </span>
            <span className="font-mono font-black text-emerald-400 text-base">
              ₹{gst.totalNetPayable.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
