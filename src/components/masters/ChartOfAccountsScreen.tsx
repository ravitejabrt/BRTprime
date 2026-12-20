import React, { useState, useMemo } from 'react';
import { useAccounting } from '../../context/AccountingContext';
import { Group, Ledger } from '../../types/accounting';
import {
  ArrowLeft,
  BookPlus,
  Edit,
  Trash2,
  ChevronDown,
  ChevronRight,
  Search,
  BookOpen,
} from 'lucide-react';
import { LedgerCreateModal } from '../common/LedgerCreateModal';

export const ChartOfAccountsScreen: React.FC = () => {
  const { company, groups, enrichedLedgers, setActiveScreen, deleteLedger, openLedgerStatement } =
    useAccounting();

  const isClassic = company.theme === 'classic';

  const [searchTerm, setSearchTerm] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedGroupForNewLedger, setSelectedGroupForNewLedger] = useState<string>('grp_sundry_debtors');

  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(() => {
    return new Set(groups.map((g) => g.id));
  });

  const toggleGroup = (id: string) => {
    setExpandedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const filteredLedgers = useMemo(() => {
    if (!searchTerm) return enrichedLedgers;
    const term = searchTerm.toLowerCase();
    return enrichedLedgers.filter(
      (l) =>
        l.name.toLowerCase().includes(term) ||
        l.alias?.toLowerCase().includes(term) ||
        l.taxDetails?.gstin?.toLowerCase().includes(term)
    );
  }, [enrichedLedgers, searchTerm]);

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
              <BookOpen className="w-4 h-4 text-amber-400" />
              Chart of Accounts & Master Management
            </h2>
            <p className="text-[11px] text-slate-400">
              Browse 28 canonical groups and manage ledgers
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {/* Search box */}
          <div className="flex items-center space-x-1 bg-slate-800 px-2.5 py-1 rounded border border-slate-700">
            <Search className="w-3.5 h-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search ledger master..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-transparent text-slate-200 placeholder-slate-500 focus:outline-none w-44"
            />
          </div>

          <button
            onClick={() => {
              setSelectedGroupForNewLedger('grp_sundry_debtors');
              setShowCreateModal(true);
            }}
            className="px-3 py-1 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded flex items-center gap-1 shadow"
          >
            <BookPlus className="w-3.5 h-3.5" />
            <span>Create Ledger (Alt+C)</span>
          </button>
        </div>
      </div>

      {/* Main Container */}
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
                <th className="py-2.5 px-3">Master / Ledger Name</th>
                <th className="py-2.5 px-3 w-48">Under (Group)</th>
                <th className="py-2.5 px-3 w-32 text-right">Opening Bal</th>
                <th className="py-2.5 px-3 w-36 text-right">Current Balance</th>
                <th className="py-2.5 px-2 w-20 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-sans">
              {filteredLedgers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-8 text-slate-500">
                    No ledgers found matching search.
                  </td>
                </tr>
              ) : (
                filteredLedgers.map((l) => {
                  const grp = groups.find((g) => g.id === l.groupId);
                  return (
                    <tr
                      key={l.id}
                      className="hover:bg-slate-800/50 transition cursor-pointer"
                      onClick={() => openLedgerStatement(l.id)}
                    >
                      <td className="py-2 px-3">
                        <div className="font-semibold text-slate-100">{l.name}</div>
                        {l.alias && (
                          <div className="text-[10px] text-slate-400">Alias: {l.alias}</div>
                        )}
                        {l.taxDetails?.gstin && (
                          <div className="text-[10px] font-mono text-emerald-400">
                            GSTIN: {l.taxDetails.gstin}
                          </div>
                        )}
                      </td>
                      <td className="py-2 px-3 text-slate-300 font-medium">
                        {grp ? grp.name : l.groupId}
                        <div className="text-[10px] text-slate-500">{grp?.nature}</div>
                      </td>
                      <td className="py-2 px-3 text-right font-mono text-slate-300">
                        ₹{l.openingBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}{' '}
                        <span className="text-amber-400">{l.openingBalanceType}</span>
                      </td>
                      <td className="py-2 px-3 text-right font-mono font-bold text-emerald-400">
                        ₹{l.currentBalance?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}{' '}
                        <span className="text-amber-300">{l.currentBalanceType}</span>
                      </td>
                      <td
                        className="py-2 px-2 text-center"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => deleteLedger(l.id)}
                            className="p-1 text-slate-400 hover:text-red-400"
                            title="Delete Ledger"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="bg-slate-800/90 p-3 border-t border-slate-700 flex justify-between items-center text-xs">
          <span className="text-slate-400">
            Total Ledgers: <strong className="text-slate-200">{enrichedLedgers.length}</strong> | Total Groups: <strong className="text-slate-200">{groups.length}</strong>
          </span>
          <span className="text-slate-400">
            Click any ledger to view its detailed Statement / Khata
          </span>
        </div>
      </div>

      {showCreateModal && (
        <LedgerCreateModal
          defaultGroupId={selectedGroupForNewLedger}
          onClose={() => setShowCreateModal(false)}
        />
      )}
    </div>
  );
};
