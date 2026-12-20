import React, { useState, useEffect } from 'react';
import { CashDenomination } from '../../types/accounting';
import { Banknote, CheckCircle, AlertTriangle } from 'lucide-react';

interface CashDenominationModalProps {
  targetAmount: number;
  initialDenominations?: CashDenomination;
  onSave: (denominations: CashDenomination) => void;
  onClose: () => void;
}

export const CashDenominationModal: React.FC<CashDenominationModalProps> = ({
  targetAmount,
  initialDenominations,
  onSave,
  onClose,
}) => {
  const [denoms, setDenoms] = useState<CashDenomination>(() => {
    return (
      initialDenominations || {
        note2000: 0,
        note500: 0,
        note200: 0,
        note100: 0,
        note50: 0,
        note20: 0,
        note10: 0,
        note5: 0,
        coins: 0,
      }
    );
  });

  const denominationsList: Array<{ key: keyof CashDenomination; label: string; value: number }> = [
    { key: 'note2000', label: '₹ 2000', value: 2000 },
    { key: 'note500', label: '₹ 500', value: 500 },
    { key: 'note200', label: '₹ 200', value: 200 },
    { key: 'note100', label: '₹ 100', value: 100 },
    { key: 'note50', label: '₹ 50', value: 50 },
    { key: 'note20', label: '₹ 20', value: 20 },
    { key: 'note10', label: '₹ 10', value: 10 },
    { key: 'note5', label: '₹ 5', value: 5 },
    { key: 'coins', label: 'Coins', value: 1 },
  ];

  const calculateTotal = () => {
    return denominationsList.reduce((sum, item) => {
      const count = denoms[item.key] || 0;
      return sum + count * item.value;
    }, 0);
  };

  const currentTotal = calculateTotal();
  const diff = targetAmount - currentTotal;
  const isMatched = Math.abs(diff) < 0.01;

  const handleCountChange = (key: keyof CashDenomination, countStr: string) => {
    const count = parseInt(countStr, 10);
    setDenoms((prev) => ({
      ...prev,
      [key]: isNaN(count) || count < 0 ? 0 : count,
    }));
  };

  // Keyboard shortcut for Esc
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
      <div className="bg-slate-900 border-2 border-emerald-500 rounded shadow-2xl w-full max-w-md p-5 text-slate-100">
        {/* Title */}
        <div className="flex items-center justify-between border-b border-slate-700 pb-2 mb-3">
          <div className="flex items-center gap-2">
            <Banknote className="w-5 h-5 text-emerald-400" />
            <h3 className="font-bold text-sm uppercase tracking-wide text-emerald-400">
              Bank / Cash Denominations
            </h3>
          </div>
          <span className="text-xs bg-slate-800 text-slate-400 px-2 py-0.5 rounded border border-slate-700">
            Target: ₹{targetAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </span>
        </div>

        {/* Denominations table */}
        <div className="space-y-1.5 max-h-[60vh] overflow-y-auto pr-1">
          {denominationsList.map((item) => {
            const count = denoms[item.key] || 0;
            const lineTotal = count * item.value;

            return (
              <div
                key={item.key}
                className="flex items-center justify-between bg-slate-800/80 px-3 py-1.5 rounded border border-slate-700/80 text-xs"
              >
                <div className="w-20 font-bold text-amber-300">{item.label}</div>
                <div className="text-slate-400 font-mono">×</div>
                <div className="w-24">
                  <input
                    type="number"
                    min="0"
                    value={count === 0 ? '' : count}
                    placeholder="0"
                    onChange={(e) => handleCountChange(item.key, e.target.value)}
                    className="w-full bg-slate-900 border border-slate-600 rounded px-2 py-1 text-center font-mono text-slate-100 focus:border-emerald-400 focus:outline-none"
                  />
                </div>
                <div className="text-slate-400 font-mono">=</div>
                <div className="w-28 text-right font-mono font-medium text-slate-200">
                  ₹{lineTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer Total & Matching Indicator */}
        <div className="mt-4 border-t border-slate-700 pt-3">
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="font-semibold text-slate-300">Total Calculated:</span>
            <span className="font-mono font-bold text-sm text-emerald-400">
              ₹{currentTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </span>
          </div>

          <div className="flex items-center justify-between text-xs mb-4">
            <span className="text-slate-400">Difference:</span>
            <span
              className={`font-mono font-bold ${
                isMatched ? 'text-emerald-400' : 'text-amber-400'
              }`}
            >
              {isMatched
                ? 'Matched Exactly (₹0.00)'
                : `₹${Math.abs(diff).toLocaleString('en-IN', { minimumFractionDigits: 2 })} ${
                    diff > 0 ? 'Short' : 'Excess'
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
                onSave(denoms);
                onClose();
              }}
              className="px-4 py-1.5 text-xs bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded shadow transition flex items-center gap-1.5"
            >
              <CheckCircle className="w-3.5 h-3.5" />
              Accept Denominations
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
