import React from 'react';
import { useAccounting } from '../../context/AccountingContext';
import { ShieldCheck, Database, Layers, CheckCircle } from 'lucide-react';

export const TallyStatusBar: React.FC = () => {
  const { company, vouchers, enrichedLedgers, syncStatus, lastSyncTime } = useAccounting();
  const isClassic = company.theme === 'classic';

  return (
    <footer
      className={`w-full border-t select-none text-[11px] py-1 px-4 flex items-center justify-between transition-colors ${
        isClassic
          ? 'bg-emerald-950 text-amber-300 border-emerald-800'
          : 'bg-slate-900 text-slate-300 border-slate-800'
      }`}
    >
      {/* Left: BRT Prime keyboard action hints */}
      <div className="flex items-center space-x-3 overflow-x-auto py-0.5">
        <span className="flex items-center gap-1 font-mono">
          <kbd className="bg-slate-800 text-amber-300 px-1.5 py-0.5 rounded border border-slate-700 text-[10px]">
            Esc
          </kbd>
          <span className="text-slate-400">Quit/Back</span>
        </span>

        <span className="flex items-center gap-1 font-mono">
          <kbd className="bg-slate-800 text-amber-300 px-1.5 py-0.5 rounded border border-slate-700 text-[10px]">
            F3
          </kbd>
          <span className="text-slate-400">Companies</span>
        </span>

        <span className="flex items-center gap-1 font-mono">
          <kbd className="bg-slate-800 text-amber-300 px-1.5 py-0.5 rounded border border-slate-700 text-[10px]">
            Alt+C
          </kbd>
          <span className="text-slate-400">Create Ledger</span>
        </span>

        <span className="flex items-center gap-1 font-mono">
          <kbd className="bg-slate-800 text-amber-300 px-1.5 py-0.5 rounded border border-slate-700 text-[10px]">
            Ctrl+A
          </kbd>
          <span className="text-slate-400">Accept/Save</span>
        </span>

        <span className="flex items-center gap-1 font-mono">
          <kbd className="bg-slate-800 text-amber-300 px-1.5 py-0.5 rounded border border-slate-700 text-[10px]">
            Enter
          </kbd>
          <span className="text-slate-400">Next Field</span>
        </span>
      </div>

      {/* Right: Real-time DB Persistence Status */}
      <div className="flex items-center space-x-4 text-slate-400">
        <div className="flex items-center gap-1.5">
          <Database className="w-3 h-3 text-cyan-400" />
          <span>Vouchers: <strong className="text-slate-200">{vouchers.length}</strong></span>
        </div>

        <div className="flex items-center gap-1.5">
          <Layers className="w-3 h-3 text-emerald-400" />
          <span>Ledgers: <strong className="text-slate-200">{enrichedLedgers.length}</strong></span>
        </div>

        <div className="flex items-center gap-1.5 font-mono">
          {syncStatus === 'synced' ? (
            <span className="text-emerald-400 flex items-center gap-1">
              <CheckCircle className="w-3 h-3" />
              <span>DB Synced ({lastSyncTime})</span>
            </span>
          ) : syncStatus === 'syncing' ? (
            <span className="text-amber-400 animate-pulse">
              <span>Saving to Disk...</span>
            </span>
          ) : (
            <span className="text-slate-400">
              <span>Local Storage Active</span>
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 text-emerald-400">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span className="font-medium">BRT Double-Entry Engine</span>
        </div>
      </div>
    </footer>
  );
};
