import React, { useState, useEffect } from 'react';
import { BankAllocation } from '../../types/accounting';
import { CreditCard, CheckCircle } from 'lucide-react';

interface BankAllocationModalProps {
  bankName: string;
  amount: number;
  initialAllocation?: BankAllocation;
  onSave: (allocation: BankAllocation) => void;
  onClose: () => void;
}

export const BankAllocationModal: React.FC<BankAllocationModalProps> = ({
  bankName,
  amount,
  initialAllocation,
  onSave,
  onClose,
}) => {
  const [allocation, setAllocation] = useState<BankAllocation>(() => {
    return (
      initialAllocation || {
        transactionType: 'Cheque',
        instrumentNo: '',
        instrumentDate: new Date().toISOString().split('T')[0],
        bankName,
        favoringName: '',
      }
    );
  });

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
      <div className="bg-slate-900 border-2 border-indigo-500 rounded shadow-2xl w-full max-w-md p-5 text-slate-100">
        <div className="border-b border-slate-700 pb-2 mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-indigo-400" />
            <h3 className="font-bold text-sm uppercase tracking-wide text-indigo-400">
              Bank Allocations
            </h3>
          </div>
          <span className="text-xs bg-slate-800 text-amber-300 px-2 py-0.5 rounded border border-slate-700 font-mono">
            ₹{amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </span>
        </div>

        <div className="space-y-3 text-xs">
          <div>
            <label className="block text-slate-400 mb-1">Transaction Type:</label>
            <select
              value={allocation.transactionType}
              onChange={(e) =>
                setAllocation((prev) => ({
                  ...prev,
                  transactionType: e.target.value as any,
                }))
              }
              className="w-full bg-slate-800 border border-slate-600 rounded px-2.5 py-1.5 text-slate-100 focus:outline-none focus:border-indigo-400"
            >
              <option value="Cheque">Cheque</option>
              <option value="e-Fund Transfer">e-Fund Transfer / NEFT</option>
              <option value="RTGS">RTGS</option>
              <option value="IMPS">IMPS</option>
              <option value="UPI">UPI</option>
              <option value="Demand Draft">Demand Draft</option>
              <option value="Others">Others</option>
            </select>
          </div>

          <div>
            <label className="block text-slate-400 mb-1">
              {allocation.transactionType === 'Cheque' ? 'Cheque No. / Inst No:' : 'UTR / Ref No:'}
            </label>
            <input
              type="text"
              value={allocation.instrumentNo || ''}
              placeholder={allocation.transactionType === 'Cheque' ? 'e.g. 556601' : 'e.g. UTR123456789'}
              onChange={(e) =>
                setAllocation((prev) => ({ ...prev, instrumentNo: e.target.value }))
              }
              className="w-full bg-slate-800 border border-slate-600 rounded px-2.5 py-1.5 font-mono text-slate-100 focus:outline-none focus:border-indigo-400"
            />
          </div>

          <div>
            <label className="block text-slate-400 mb-1">Instrument Date:</label>
            <input
              type="date"
              value={allocation.instrumentDate || ''}
              onChange={(e) =>
                setAllocation((prev) => ({ ...prev, instrumentDate: e.target.value }))
              }
              className="w-full bg-slate-800 border border-slate-600 rounded px-2.5 py-1.5 font-mono text-slate-100 focus:outline-none focus:border-indigo-400"
            />
          </div>

          <div>
            <label className="block text-slate-400 mb-1">Bank Name:</label>
            <input
              type="text"
              value={allocation.bankName || ''}
              onChange={(e) =>
                setAllocation((prev) => ({ ...prev, bankName: e.target.value }))
              }
              className="w-full bg-slate-800 border border-slate-600 rounded px-2.5 py-1.5 text-slate-100 focus:outline-none focus:border-indigo-400"
            />
          </div>

          <div>
            <label className="block text-slate-400 mb-1">Favoring Name / Payee:</label>
            <input
              type="text"
              value={allocation.favoringName || ''}
              placeholder="e.g. Vendor Name or Company Name"
              onChange={(e) =>
                setAllocation((prev) => ({ ...prev, favoringName: e.target.value }))
              }
              className="w-full bg-slate-800 border border-slate-600 rounded px-2.5 py-1.5 text-slate-100 focus:outline-none focus:border-indigo-400"
            />
          </div>
        </div>

        <div className="mt-5 border-t border-slate-700 pt-3 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 rounded border border-slate-600"
          >
            Cancel (Esc)
          </button>
          <button
            type="button"
            onClick={() => {
              onSave(allocation);
              onClose();
            }}
            className="px-4 py-1.5 text-xs bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded shadow transition flex items-center gap-1.5"
          >
            <CheckCircle className="w-3.5 h-3.5" />
            Accept (Enter)
          </button>
        </div>
      </div>
    </div>
  );
};
