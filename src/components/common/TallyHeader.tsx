import React, { useState } from 'react';
import { useAccounting } from '../../context/AccountingContext';
import {
  Building2,
  Calendar,
  HelpCircle,
  Settings,
  Palette,
  BookOpen,
  ChevronDown,
  Plus,
  Check,
  Database,
  RefreshCw,
} from 'lucide-react';
import { CompanySettingsModal } from './CompanySettingsModal';

export const TallyHeader: React.FC = () => {
  const {
    company,
    companiesList,
    activeCompanyId,
    switchCompany,
    currentDate,
    setCurrentDate,
    activeScreen,
    setActiveScreen,
    toggleTheme,
    syncStatus,
    lastSyncTime,
    forceSyncToDatabase,
  } = useAccounting();

  const [showSettings, setShowSettings] = useState(false);
  const [showDateModal, setShowDateModal] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [showCompanyDropdown, setShowCompanyDropdown] = useState(false);
  const [tempDate, setTempDate] = useState(currentDate);

  const isClassic = company.theme === 'classic';

  const formatDisplayDate = (dStr: string) => {
    try {
      const d = new Date(dStr);
      return d.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
    } catch {
      return dStr;
    }
  };

  const getScreenTitle = () => {
    switch (activeScreen) {
      case 'gateway':
        return 'Gateway of BRT Prime';
      case 'company-info':
        return 'Company Info & Multi-Company Manager';
      case 'voucher-entry':
        return 'Accounting Voucher Creation';
      case 'day-book':
        return 'Day Book (All Vouchers)';
      case 'ledger-statement':
        return 'Account Book: Ledger Vouchers';
      case 'trial-balance':
        return 'Trial Balance';
      case 'profit-and-loss':
        return 'Profit & Loss A/c';
      case 'balance-sheet':
        return 'Balance Sheet';
      case 'gst-reports':
        return 'GST Analysis & Returns (GSTR-1 & 3B)';
      case 'outstanding-receivables':
        return 'Bills Outstanding: Receivables (Debtors)';
      case 'outstanding-payables':
        return 'Bills Outstanding: Payables (Creditors)';
      case 'chart-of-accounts':
        return 'Chart of Accounts (Masters)';
      case 'master-create-ledger':
        return 'Ledger Creation';
      case 'master-alter-ledger':
        return 'Ledger Alteration';
      case 'cash-bank-book':
        return 'Cash / Bank Summary';
      case 'stock-summary':
        return 'Stock Summary (Inventory Statement)';
      case 'stock-items':
        return 'Inventory Masters (Items, Units & Groups)';
      case 'bank-accounts':
        return 'Company Bank Accounts (Multiple Banks)';
      default:
        return 'BRT Prime Accounting';
    }
  };

  return (
    <>
      <header
        className={`w-full border-b select-none transition-colors duration-150 relative ${
          isClassic
            ? 'bg-emerald-950 text-amber-200 border-emerald-800'
            : 'bg-slate-900 text-slate-100 border-slate-700'
        }`}
      >
        {/* Top Bar with Company Info & Period */}
        <div className="px-4 py-2 flex flex-wrap items-center justify-between gap-3 text-xs">
          {/* Left: Brand & Company with Fast Company Switcher */}
          <div className="flex items-center space-x-3">
            <div
              className={`px-3 py-1 rounded font-black tracking-wider uppercase text-xs shadow-sm flex items-center gap-1.5 cursor-pointer ${
                isClassic
                  ? 'bg-amber-400 text-emerald-950'
                  : 'bg-blue-600 hover:bg-blue-500 text-white'
              }`}
              onClick={() => setActiveScreen('gateway')}
              title="Click to go to Gateway of BRT Prime"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>{isClassic ? 'BRT CLASSIC' : 'BRT PRIME'}</span>
            </div>

            {/* Company Selector Dropdown Trigger */}
            <div className="relative border-l border-slate-700/60 pl-3">
              <button
                type="button"
                onClick={() => setShowCompanyDropdown(!showCompanyDropdown)}
                className="flex items-center space-x-2 bg-slate-800/80 hover:bg-slate-700/90 px-2.5 py-1 rounded border border-slate-700 transition text-left group"
                title="Click or press F3 to switch company"
              >
                <Building2 className="w-3.5 h-3.5 text-amber-400" />
                <span className="font-semibold text-sm tracking-wide text-amber-300 group-hover:text-amber-200 max-w-[280px] truncate">
                  {company.name}
                </span>
                <span className="text-[10px] text-slate-400 font-mono">
                  ({companiesList.length} Comps)
                </span>
                <ChevronDown className="w-3 h-3 text-slate-400 group-hover:text-white" />
              </button>

              {/* Company Switcher Dropdown */}
              {showCompanyDropdown && (
                <div className="absolute left-3 top-full mt-1.5 z-50 w-80 bg-slate-900 border-2 border-amber-500/80 rounded shadow-2xl p-2 text-xs divide-y divide-slate-800">
                  <div className="pb-2 px-1 flex justify-between items-center text-[10px] uppercase font-bold text-slate-400">
                    <span>Select Active Company</span>
                    <kbd className="bg-slate-800 text-amber-400 px-1 py-0.5 rounded font-mono">
                      F3
                    </kbd>
                  </div>

                  <div className="py-1 max-h-60 overflow-y-auto space-y-1">
                    {companiesList.map((c) => {
                      const isSelected = c.id === activeCompanyId;
                      return (
                        <div
                          key={c.id}
                          onClick={() => {
                            switchCompany(c.id);
                            setShowCompanyDropdown(false);
                          }}
                          className={`p-2 rounded flex items-center justify-between cursor-pointer transition ${
                            isSelected
                              ? 'bg-slate-800 text-amber-300 font-bold border border-amber-500/50'
                              : 'hover:bg-slate-800/60 text-slate-200'
                          }`}
                        >
                          <div className="truncate pr-2">
                            <div className="truncate">{c.name}</div>
                            <div className="text-[10px] text-slate-400 font-mono font-normal">
                              GSTIN: {c.gstin}
                            </div>
                          </div>
                          {isSelected && <Check className="w-4 h-4 text-emerald-400 flex-shrink-0" />}
                        </div>
                      );
                    })}
                  </div>

                  <div className="pt-2 px-1 flex gap-2">
                    <button
                      onClick={() => {
                        setShowCompanyDropdown(false);
                        setActiveScreen('company-info');
                      }}
                      className="w-full text-center py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded font-bold flex items-center justify-center gap-1"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Company Info / Create</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Center: Financial Year Period & Current Voucher Date */}
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-1.5 text-slate-300">
              <span className="text-slate-400">Period:</span>
              <span className="font-mono font-medium text-slate-200">
                {company.financialYearFrom} to{' '}
                {parseInt(company.financialYearFrom.slice(0, 4)) + 1}-03-31
              </span>
            </div>

            <button
              onClick={() => setShowDateModal(true)}
              className="flex items-center space-x-1.5 bg-slate-800 hover:bg-slate-700 text-amber-300 px-2 py-1 rounded border border-slate-600 transition"
              title="Press F2 to change date"
            >
              <Calendar className="w-3.5 h-3.5 text-amber-400" />
              <span className="text-slate-400">Date (F2):</span>
              <span className="font-mono font-bold">{formatDisplayDate(currentDate)}</span>
            </button>
          </div>

          {/* Right: Real-time Database Sync Indicator & Actions */}
          <div className="flex items-center space-x-2">
            {/* Live Database Sync Badge */}
            <button
              onClick={() => forceSyncToDatabase()}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-mono border transition ${
                syncStatus === 'synced'
                  ? 'bg-emerald-950/80 text-emerald-400 border-emerald-700'
                  : syncStatus === 'syncing'
                  ? 'bg-amber-950/80 text-amber-300 border-amber-700 animate-pulse'
                  : 'bg-slate-800 text-cyan-400 border-slate-700'
              }`}
              title="Database physically saved on disk. Click to force instant save."
            >
              <Database className="w-3 h-3" />
              <span>
                {syncStatus === 'synced'
                  ? `DB Synced (${lastSyncTime})`
                  : syncStatus === 'syncing'
                  ? 'Saving to DB...'
                  : 'Local Cache Active'}
              </span>
            </button>

            <button
              onClick={() => setActiveScreen('company-info')}
              className="flex items-center gap-1 px-2.5 py-1 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 rounded border border-amber-500/40 transition font-semibold"
              title="Press F3 for Company Info"
            >
              <Building2 className="w-3.5 h-3.5 text-amber-400" />
              <span>Company (F3)</span>
            </button>

            <button
              onClick={toggleTheme}
              className="flex items-center gap-1 px-2 py-1 bg-slate-800 hover:bg-slate-700 rounded text-slate-300 border border-slate-700 transition"
              title="Toggle Theme: BRT Prime vs BRT Classic"
            >
              <Palette className="w-3 h-3 text-cyan-400" />
              <span>{isClassic ? 'Classic' : 'Prime'}</span>
            </button>

            <button
              onClick={() => setShowHelp(true)}
              className="flex items-center gap-1 px-2 py-1 bg-slate-800 hover:bg-slate-700 rounded text-slate-300 border border-slate-700 transition"
              title="BRT Prime Hotkeys & Cheatsheet"
            >
              <HelpCircle className="w-3 h-3 text-emerald-400" />
              <span>Keys</span>
            </button>

            <button
              onClick={() => setShowSettings(true)}
              className="flex items-center gap-1 px-2 py-1 bg-slate-800 hover:bg-slate-700 rounded text-slate-300 border border-slate-700 transition"
              title="Settings, Backup & Restore"
            >
              <Settings className="w-3 h-3 text-amber-400" />
              <span>Tools</span>
            </button>
          </div>
        </div>

        {/* Screen Breadcrumb / Title Bar */}
        <div
          className={`px-4 py-1.5 flex items-center justify-between text-xs font-medium border-t ${
            isClassic
              ? 'bg-emerald-900 text-amber-300 border-emerald-800'
              : 'bg-slate-800/90 text-slate-200 border-slate-700/80'
          }`}
        >
          <div className="flex items-center space-x-2">
            <span
              onClick={() => setActiveScreen('gateway')}
              className="hover:underline cursor-pointer text-slate-400 hover:text-amber-300"
            >
              Gateway of BRT Prime
            </span>
            {activeScreen !== 'gateway' && (
              <>
                <span className="text-slate-500">&gt;</span>
                <span className="font-semibold text-amber-300">{getScreenTitle()}</span>
              </>
            )}
          </div>

          <div className="text-[11px] text-slate-400 flex items-center gap-3">
            <span>
              Press <kbd className="bg-slate-700 text-amber-300 px-1 py-0.5 rounded font-mono text-[10px]">F3</kbd> for Companies
            </span>
            <span>•</span>
            <span>
              Press <kbd className="bg-slate-700 text-amber-300 px-1 py-0.5 rounded font-mono text-[10px]">Esc</kbd> for Gateway
            </span>
          </div>
        </div>
      </header>

      {/* Date Changer Modal (F2) */}
      {showDateModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-slate-900 border-2 border-amber-500 rounded shadow-2xl w-full max-w-sm p-5 text-slate-200">
            <h3 className="text-sm font-bold uppercase tracking-wider text-amber-400 mb-3 border-b border-slate-700 pb-2 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-amber-400" />
              Change Voucher Date (F2)
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Select Voucher Date:
                </label>
                <input
                  type="date"
                  value={tempDate}
                  onChange={(e) => setTempDate(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-600 rounded px-3 py-2 text-sm text-slate-100 font-mono focus:border-amber-400 focus:outline-none"
                  autoFocus
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  onClick={() => setShowDateModal(false)}
                  className="px-3 py-1.5 text-xs bg-slate-700 hover:bg-slate-600 rounded text-slate-200"
                >
                  Cancel (Esc)
                </button>
                <button
                  onClick={() => {
                    setCurrentDate(tempDate);
                    setShowDateModal(false);
                  }}
                  className="px-4 py-1.5 text-xs bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded"
                >
                  Accept (Enter)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Keyboard Cheatsheet Modal */}
      {showHelp && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-slate-900 border-2 border-cyan-500 rounded shadow-2xl w-full max-w-xl p-5 text-slate-200 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-700 pb-2 mb-3">
              <h3 className="text-sm font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-2">
                <HelpCircle className="w-4 h-4" />
                BRT Prime Standard Keyboard Shortcuts
              </h3>
              <button
                onClick={() => setShowHelp(false)}
                className="text-slate-400 hover:text-white font-mono text-sm"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <div className="bg-slate-800/80 p-2.5 rounded border border-slate-700">
                  <div className="font-semibold text-amber-300 mb-1.5">Company & Vouchers</div>
                  <div className="space-y-1">
                    <div className="flex justify-between"><span className="font-mono text-cyan-300">F3</span> <span>Company Info / Switch</span></div>
                    <div className="flex justify-between"><span className="font-mono text-cyan-300">F4</span> <span>Contra (Cash ↔ Bank)</span></div>
                    <div className="flex justify-between"><span className="font-mono text-cyan-300">F5</span> <span>Payment Voucher</span></div>
                    <div className="flex justify-between"><span className="font-mono text-cyan-300">F6</span> <span>Receipt Voucher</span></div>
                    <div className="flex justify-between"><span className="font-mono text-cyan-300">F7</span> <span>Journal Voucher</span></div>
                    <div className="flex justify-between"><span className="font-mono text-cyan-300">F8</span> <span>Sales Voucher</span></div>
                    <div className="flex justify-between"><span className="font-mono text-cyan-300">F9</span> <span>Purchase Voucher</span></div>
                  </div>
                </div>

                <div className="bg-slate-800/80 p-2.5 rounded border border-slate-700">
                  <div className="font-semibold text-emerald-300 mb-1.5">Essential Navigation</div>
                  <div className="space-y-1">
                    <div className="flex justify-between"><span className="font-mono text-cyan-300">Alt + C</span> <span>Create Ledger (On the fly)</span></div>
                    <div className="flex justify-between"><span className="font-mono text-cyan-300">Ctrl + A</span> <span>Accept / Save voucher</span></div>
                    <div className="flex justify-between"><span className="font-mono text-cyan-300">Esc</span> <span>Quit / Step back to Gateway</span></div>
                    <div className="flex justify-between"><span className="font-mono text-cyan-300">F2</span> <span>Change Current Date</span></div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-4 flex justify-end">
              <button
                onClick={() => setShowHelp(false)}
                className="px-4 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-white rounded font-medium text-xs"
              >
                Close (Esc)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Company Settings Modal */}
      {showSettings && <CompanySettingsModal onClose={() => setShowSettings(false)} />}
    </>
  );
};
