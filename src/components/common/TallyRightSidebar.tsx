import React from 'react';
import { useAccounting } from '../../context/AccountingContext';
import { VoucherType } from '../../types/accounting';

interface TallyRightSidebarProps {
  onOpenLedgerCreate?: () => void;
  onOpenDateModal?: () => void;
}

export const TallyRightSidebar: React.FC<TallyRightSidebarProps> = ({
  onOpenLedgerCreate,
  onOpenDateModal,
}) => {
  const {
    company,
    activeScreen,
    openVoucherEntry,
    selectedVoucherType,
    setActiveScreen,
  } = useAccounting();

  const isClassic = company.theme === 'classic';

  const buttons = [
    {
      keyLabel: 'F2',
      title: 'Date',
      onClick: () => {
        const f2Event = new KeyboardEvent('keydown', { key: 'F2' });
        window.dispatchEvent(f2Event);
      },
      active: false,
    },
    {
      keyLabel: 'F3',
      title: 'Company',
      onClick: () => setActiveScreen('company-info'),
      active: activeScreen === 'company-info',
    },
    { divider: true },
    {
      keyLabel: 'F4',
      title: 'Contra',
      onClick: () => openVoucherEntry('Contra'),
      active: activeScreen === 'voucher-entry' && selectedVoucherType === 'Contra',
      color: 'border-l-4 border-l-blue-400',
    },
    {
      keyLabel: 'F5',
      title: 'Payment',
      onClick: () => openVoucherEntry('Payment'),
      active: activeScreen === 'voucher-entry' && selectedVoucherType === 'Payment',
      color: 'border-l-4 border-l-amber-400',
    },
    {
      keyLabel: 'F6',
      title: 'Receipt',
      onClick: () => openVoucherEntry('Receipt'),
      active: activeScreen === 'voucher-entry' && selectedVoucherType === 'Receipt',
      color: 'border-l-4 border-l-emerald-400',
    },
    {
      keyLabel: 'F7',
      title: 'Journal',
      onClick: () => openVoucherEntry('Journal'),
      active: activeScreen === 'voucher-entry' && selectedVoucherType === 'Journal',
      color: 'border-l-4 border-l-purple-400',
    },
    {
      keyLabel: 'F8',
      title: 'Sales',
      onClick: () => openVoucherEntry('Sales'),
      active: activeScreen === 'voucher-entry' && selectedVoucherType === 'Sales',
      color: 'border-l-4 border-l-green-500',
    },
    {
      keyLabel: 'F9',
      title: 'Purchase',
      onClick: () => openVoucherEntry('Purchase'),
      active: activeScreen === 'voucher-entry' && selectedVoucherType === 'Purchase',
      color: 'border-l-4 border-l-indigo-400',
    },
    { divider: true },
    {
      keyLabel: 'Alt+F5',
      title: 'Debit Note',
      onClick: () => openVoucherEntry('DebitNote'),
      active: activeScreen === 'voucher-entry' && selectedVoucherType === 'DebitNote',
    },
    {
      keyLabel: 'Alt+F6',
      title: 'Credit Note',
      onClick: () => openVoucherEntry('CreditNote'),
      active: activeScreen === 'voucher-entry' && selectedVoucherType === 'CreditNote',
    },
    { divider: true },
    {
      keyLabel: 'Alt+C',
      title: 'Create Master',
      onClick: () => {
        if (onOpenLedgerCreate) onOpenLedgerCreate();
        else setActiveScreen('master-create-ledger');
      },
      active: activeScreen === 'master-create-ledger',
    },
    {
      keyLabel: 'D',
      title: 'Day Book',
      onClick: () => setActiveScreen('day-book'),
      active: activeScreen === 'day-book',
    },
    {
      keyLabel: 'S',
      title: 'Stock Summary',
      onClick: () => setActiveScreen('stock-summary'),
      active: activeScreen === 'stock-summary',
      color: 'border-l-4 border-l-amber-400',
    },
    {
      keyLabel: 'M',
      title: 'Banks Master',
      onClick: () => setActiveScreen('bank-accounts'),
      active: activeScreen === 'bank-accounts',
    },
    {
      keyLabel: 'B',
      title: 'Balance Sheet',
      onClick: () => setActiveScreen('balance-sheet'),
      active: activeScreen === 'balance-sheet',
    },
  ];

  return (
    <aside
      className={`w-36 flex-shrink-0 flex flex-col border-l select-none transition-colors duration-150 py-1.5 px-1 space-y-1 ${
        isClassic
          ? 'bg-emerald-950/95 border-emerald-800 text-amber-200'
          : 'bg-slate-900 border-slate-700/80 text-slate-200'
      }`}
    >
      <div className="text-[10px] font-bold uppercase tracking-wider text-center text-slate-400 pb-1 border-b border-slate-700/60">
        BUTTON BAR
      </div>

      <div className="flex-1 flex flex-col space-y-1 overflow-y-auto">
        {buttons.map((btn, idx) => {
          if (btn.divider) {
            return (
              <div
                key={`div_${idx}`}
                className="my-1 border-t border-slate-700/50"
              />
            );
          }

          const isActive = btn.active;

          return (
            <button
              key={btn.keyLabel || idx}
              onClick={btn.onClick}
              className={`w-full text-left px-2 py-1.5 rounded text-xs transition flex items-center justify-between group ${
                isActive
                  ? isClassic
                    ? 'bg-amber-400 text-emerald-950 font-bold shadow-md'
                    : 'bg-blue-600 text-white font-bold shadow-md'
                  : isClassic
                  ? 'bg-emerald-900/60 hover:bg-emerald-800/80 text-amber-200 hover:text-white border border-emerald-800/60'
                  : 'bg-slate-800/80 hover:bg-slate-700 text-slate-200 hover:text-white border border-slate-700'
              } ${btn.color || ''}`}
              title={`Press ${btn.keyLabel} or click to open ${btn.title}`}
            >
              <span className="truncate">{btn.title}</span>
              <kbd
                className={`ml-1 text-[10px] font-mono font-bold px-1 py-0.5 rounded ${
                  isActive
                    ? isClassic
                      ? 'bg-emerald-950 text-amber-300'
                      : 'bg-blue-900 text-cyan-200'
                    : 'bg-slate-900/80 text-amber-300 group-hover:text-amber-200'
                }`}
              >
                {btn.keyLabel}
              </kbd>
            </button>
          );
        })}
      </div>
    </aside>
  );
};
