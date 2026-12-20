import React, { useState, useEffect } from 'react';
import { BillAllocation, BillRefType } from '../../types/accounting';
import { Plus, Trash2, CheckCircle } from 'lucide-react';

interface BillAllocationModalProps {
  partyName: string;
  targetAmount: number;
  initialAllocations?: BillAllocation[];
  onSave: (allocations: BillAllocation[]) => void;
  onClose: () => void;
}

export const BillAllocationModal: React.FC<BillAllocationModalProps> = ({
  partyName,
  targetAmount,
  initialAllocations,
  onSave,
  onClose,
}) => {
  const [allocations, setAllocations] = useState<BillAllocation[]>(() => {
    if (initialAllocations && initialAllocations.length > 0) {
      return initialAllocations;
    }
    return [
      {
        id: 'bill_' + Date.now(),
        refType: 'New Ref',
        refNo: 'REF-' + Math.floor(1000 + Math.random() * 9000),
        amount: targetAmount,
        creditDays: 30,
      },
    ];
  });

  const handleAddRow = () => {
    const currentAllocated = allocations.reduce((sum, a) => sum + (a.amount || 0), 0);
    const remaining = Math.max(0, targetAmount - currentAllocated);

    setAllocations((prev) => [
      ...prev,
      {
        id: 'bill_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
        refType: 'Agst Ref',
        refNo: '',
        amount: remaining,
        creditDays: 0,
      },
    ]);
  };

  const handleRemoveRow = (id: string) => {
    if (allocations.length === 1) return;
    setAllocations((prev) => prev.filter((a) => a.id !== id));
  };

  const handleRowChange = (id: string, field: keyof BillAllocation, value: any) => {
    setAllocations((prev) =>
      prev.map((a) => (a.id === id ? { ...a, [field]: value } : a))
    );
  };

  const totalAllocated = allocations.reduce((sum, a) => sum + (Number(a.amount) || 0), 0);
  const diff = targetAmount - totalAllocated;
  const isBalanced = Math.abs(diff) < 0.01;

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
      <div className="bg-slate-900 border-2 border-blue-500 rounded shadow-2xl w-full max-w-xl p-5 text-slate-100">
        {/* Header */}
        <div className="border-b border-slate-700 pb-2 mb-3 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-sm uppercase tracking-wide text-blue-400">
              Bill-wise Details
            </h3>
            <p className="text-xs text-slate-400">
              For: <span className="text-amber-300 font-semibold">{partyName}</span>
            </p>
          </div>
          <div className="text-right">
            <span className="text-xs text-slate-400">Total Voucher Amount:</span>
            <div className="font-mono font-bold text-sm text-cyan-300">
              ₹{targetAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </div>
          </div>
        </div>

        {/* Allocations Table */}
        <div className="overflow-x-auto max-h-[50vh] pr-1">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-slate-700 text-slate-400 uppercase text-[10px]">
                <th className="py-2 px-2 w-28">Type of Ref</th>
                <th className="py-2 px-2">Name / Ref No.</th>
                <th className="py-2 px-2 w-24">Credit Days</th>
                <th className="py-2 px-2 w-28 text-right">Amount (₹)</th>
                <th className="py-2 px-1 w-8"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {allocations.map((alloc) => (
                <tr key={alloc.id} className="hover:bg-slate-800/50">
                  <td className="py-2 px-2">
                    <select
                      value={alloc.refType}
                      onChange={(e) =>
                        handleRowChange(alloc.id, 'refType', e.target.value as BillRefType)
                      }
                      className="w-full bg-slate-800 border border-slate-600 rounded px-2 py-1 text-slate-200 focus:outline-none focus:border-blue-400"
                    >
                      <option value="Agst Ref">Agst Ref</option>
                      <option value="New Ref">New Ref</option>
                      <option value="Advance">Advance</option>
                      <option value="On Account">On Account</option>
                    </select>
                  </td>
                  <td className="py-2 px-2">
                    <input
                      type="text"
                      value={alloc.refNo}
                      placeholder="e.g. INV-1002"
                      onChange={(e) => handleRowChange(alloc.id, 'refNo', e.target.value)}
                      className="w-full bg-slate-800 border border-slate-600 rounded px-2 py-1 font-mono text-slate-100 focus:outline-none focus:border-blue-400"
                    />
                  </td>
                  <td className="py-2 px-2">
                    <input
                      type="number"
                      min="0"
                      value={alloc.creditDays || 0}
                      onChange={(e) =>
                        handleRowChange(alloc.id, 'creditDays', parseInt(e.target.value, 10) || 0)
                      }
                      className="w-full bg-slate-800 border border-slate-600 rounded px-2 py-1 text-center font-mono text-slate-100 focus:outline-none focus:border-blue-400"
                    />
                  </td>
                  <td className="py-2 px-2">
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={alloc.amount}
                      onChange={(e) =>
                        handleRowChange(alloc.id, 'amount', parseFloat(e.target.value) || 0)
                      }
                      className="w-full bg-slate-800 border border-slate-600 rounded px-2 py-1 text-right font-mono text-slate-100 focus:outline-none focus:border-blue-400"
                    />
                  </td>
                  <td className="py-2 px-1 text-center">
                    {allocations.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveRow(alloc.id)}
                        className="text-red-400 hover:text-red-300"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <button
          type="button"
          onClick={handleAddRow}
          className="mt-2 text-xs flex items-center gap-1 text-cyan-400 hover:text-cyan-300 py-1"
        >
          <Plus className="w-3.5 h-3.5" /> Add Another Reference
        </button>

        {/* Footer */}
        <div className="mt-4 border-t border-slate-700 pt-3">
          <div className="flex justify-between items-center text-xs mb-2">
            <span className="text-slate-400">Total Allocated:</span>
            <span className="font-mono font-bold text-slate-200">
              ₹{totalAllocated.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </span>
          </div>

          <div className="flex justify-between items-center text-xs mb-4">
            <span className="text-slate-400">Difference:</span>
            <span
              className={`font-mono font-bold ${
                isBalanced ? 'text-emerald-400' : 'text-amber-400'
              }`}
            >
              {isBalanced
                ? 'Balanced (₹0.00)'
                : `₹${Math.abs(diff).toLocaleString('en-IN', { minimumFractionDigits: 2 })} ${
                    diff > 0 ? 'Remaining' : 'Excess'
                  }`}
            </span>
          </div>

          <div className="flex justify-end gap-2">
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
                onSave(allocations);
                onClose();
              }}
              className="px-4 py-1.5 text-xs bg-blue-600 hover:bg-blue-500 text-white font-bold rounded shadow transition flex items-center gap-1.5"
            >
              <CheckCircle className="w-3.5 h-3.5" />
              Accept (Enter)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
