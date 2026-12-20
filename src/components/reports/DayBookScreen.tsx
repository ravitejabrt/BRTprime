import React, { useState, useMemo } from 'react';
import { useAccounting } from '../../context/AccountingContext';
import { Voucher, VoucherType } from '../../types/accounting';
import {
  Calendar,
  Filter,
  Search,
  Printer,
  Download,
  Trash2,
  Edit,
  ArrowLeft,
  FileText,
} from 'lucide-react';
import { PrintVoucherModal } from '../common/PrintVoucherModal';

export const DayBookScreen: React.FC = () => {
  const {
    company,
    vouchers,
    deleteVoucher,
    openVoucherEntry,
    setActiveScreen,
    currentDate,
  } = useAccounting();

  const isClassic = company.theme === 'classic';

  const [dateFilter, setDateFilter] = useState<string>('');
  const [typeFilter, setTypeFilter] = useState<string>('All');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedVoucherForPrint, setSelectedVoucherForPrint] = useState<Voucher | null>(null);

  // Filtered vouchers
  const filteredVouchers = useMemo(() => {
    return vouchers.filter((v) => {
      // Date filter
      if (dateFilter && v.date !== dateFilter) return false;

      // Type filter
      if (typeFilter !== 'All' && v.voucherType !== typeFilter) return false;

      // Search term
      if (searchTerm) {
        const term = searchTerm.toLowerCase();
        const matchesNo = v.voucherNumber.toLowerCase().includes(term);
        const matchesRef = v.referenceNo?.toLowerCase().includes(term);
        const matchesNarr = v.narration.toLowerCase().includes(term);
        const matchesLine = v.lines.some((l) => l.ledgerName.toLowerCase().includes(term));
        if (!matchesNo && !matchesRef && !matchesNarr && !matchesLine) return false;
      }

      return true;
    });
  }, [vouchers, dateFilter, typeFilter, searchTerm]);

  // Total summary of filtered vouchers
  const totalAmount = useMemo(() => {
    return filteredVouchers.reduce((sum, v) => sum + v.totalAmount, 0);
  }, [filteredVouchers]);

  const handleDelete = (id: string, vNo: string) => {
    if (window.confirm(`Are you sure you want to delete Voucher No. ${vNo}?`)) {
      deleteVoucher(id);
    }
  };

  const handleExportCSV = () => {
    const headers = ['Date', 'Voucher Type', 'Voucher No', 'Reference No', 'Particulars (Dr/Cr)', 'Amount (INR)', 'Narration'];
    const rows = filteredVouchers.map((v) => {
      const sortedLines = [...v.lines].sort((a, b) => {
        if (v.voucherType === 'Payment') return a.type === 'By' ? -1 : 1;
        if (v.voucherType === 'Receipt') return a.type === 'To' ? -1 : 1;
        return 0;
      });
      const particulars = sortedLines.map((l) => `${l.type === 'By' ? 'Dr' : 'Cr'} ${l.ledgerName} (₹${l.amount})`).join(' | ');
      return [
        v.date,
        v.voucherType,
        v.voucherNumber,
        v.referenceNo || '',
        `"${particulars.replace(/"/g, '""')}"`,
        v.totalAmount,
        `"${v.narration.replace(/"/g, '""')}"`,
      ];
    });

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `BRT_DayBook_${currentDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getVchTypeColor = (type: VoucherType) => {
    switch (type) {
      case 'Contra':
        return 'text-blue-400 bg-blue-950/60 border-blue-800';
      case 'Payment':
        return 'text-amber-400 bg-amber-950/60 border-amber-800';
      case 'Receipt':
        return 'text-emerald-400 bg-emerald-950/60 border-emerald-800';
      case 'Journal':
        return 'text-purple-400 bg-purple-950/60 border-purple-800';
      case 'Sales':
        return 'text-green-400 bg-green-950/60 border-green-800';
      case 'Purchase':
        return 'text-indigo-400 bg-indigo-950/60 border-indigo-800';
      case 'DebitNote':
        return 'text-rose-400 bg-rose-950/60 border-rose-800';
      case 'CreditNote':
        return 'text-teal-400 bg-teal-950/60 border-teal-800';
    }
  };

  return (
    <div className="flex-1 p-3 md:p-5 flex flex-col max-w-6xl mx-auto w-full select-none text-xs">
      {/* Title & Filter Bar */}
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
            <h2 className="text-sm font-bold uppercase tracking-wider text-amber-300">
              Day Book (Chronological Voucher Register)
            </h2>
            <p className="text-[11px] text-slate-400">
              Showing {filteredVouchers.length} of {vouchers.length} vouchers
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Date */}
          <div className="flex items-center space-x-1 bg-slate-800 px-2 py-1 rounded border border-slate-700">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="bg-transparent text-slate-200 font-mono focus:outline-none"
            />
            {dateFilter && (
              <button
                onClick={() => setDateFilter('')}
                className="text-slate-400 hover:text-white font-mono text-[10px]"
              >
                ✕
              </button>
            )}
          </div>

          {/* Voucher Type Filter */}
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="bg-slate-800 border border-slate-700 rounded px-2.5 py-1 text-slate-200 focus:outline-none"
          >
            <option value="All">All Voucher Types</option>
            <option value="Payment">Payment (F5)</option>
            <option value="Receipt">Receipt (F6)</option>
            <option value="Contra">Contra (F4)</option>
            <option value="Journal">Journal (F7)</option>
            <option value="Sales">Sales (F8)</option>
            <option value="Purchase">Purchase (F9)</option>
            <option value="DebitNote">Debit Note (Alt+F5)</option>
            <option value="CreditNote">Credit Note (Alt+F6)</option>
          </select>

          {/* Search box */}
          <div className="flex items-center space-x-1 bg-slate-800 px-2.5 py-1 rounded border border-slate-700">
            <Search className="w-3.5 h-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search ledger, narration..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-transparent text-slate-200 placeholder-slate-500 focus:outline-none w-36"
            />
          </div>

          <button
            onClick={handleExportCSV}
            className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-cyan-300 rounded border border-slate-700 flex items-center gap-1 font-semibold"
            title="Export Day Book to CSV"
          >
            <Download className="w-3.5 h-3.5" />
            <span>CSV</span>
          </button>
        </div>
      </div>

      {/* Day Book Table */}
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
                <th className="py-2 px-3 w-24">Date</th>
                <th className="py-2 px-3 w-28">Vch Type</th>
                <th className="py-2 px-2 w-20">Vch No.</th>
                <th className="py-2 px-3">Particulars (Debit & Credit Accounts)</th>
                <th className="py-2 px-3 w-32 text-right">Debit (₹)</th>
                <th className="py-2 px-3 w-32 text-right">Credit (₹)</th>
                <th className="py-2 px-3 w-24 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-sans">
              {filteredVouchers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-10 text-slate-500">
                    No vouchers found matching the filter criteria.
                  </td>
                </tr>
              ) : (
                filteredVouchers.map((v) => {
                  return (
                    <tr
                      key={v.id}
                      className="hover:bg-slate-800/50 transition cursor-pointer group"
                      onClick={() => openVoucherEntry(v.voucherType, v)}
                    >
                      <td className="py-2 px-3 font-mono text-slate-300 whitespace-nowrap">
                        {v.date}
                      </td>
                      <td className="py-2 px-3">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getVchTypeColor(
                            v.voucherType
                          )}`}
                        >
                          {v.voucherType}
                        </span>
                      </td>
                      <td className="py-2 px-2 font-mono font-bold text-amber-300">
                        {v.voucherNumber}
                      </td>
                      <td className="py-2 px-3">
                        <div className="space-y-0.5">
                          {([...v.lines].sort((a, b) => {
                            if (v.voucherType === 'Payment') return a.type === 'By' ? -1 : 1;
                            if (v.voucherType === 'Receipt') return a.type === 'To' ? -1 : 1;
                            return 0;
                          })).map((line, idx) => (
                            <div key={idx} className="flex items-center text-xs">
                              <span className={`w-8 font-bold font-mono text-[10px] ${
                                line.type === 'By' ? 'text-amber-400' : 'text-cyan-400'
                              }`}>
                                {line.type === 'By' ? 'Dr' : 'Cr'}
                              </span>
                              <span
                                className={`font-medium ${
                                  line.type === 'By' ? 'text-slate-200' : 'text-slate-300 pl-2'
                                }`}
                              >
                                {line.ledgerName}
                              </span>
                            </div>
                          ))}
                          {v.narration && (
                            <div className="text-[10px] text-slate-400 italic line-clamp-1 pt-0.5">
                              {v.narration}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="py-2 px-3 text-right font-mono font-bold text-amber-300 whitespace-nowrap">
                        ₹{v.totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="py-2 px-3 text-right font-mono font-bold text-cyan-300 whitespace-nowrap">
                        ₹{v.totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td
                        className="py-2 px-3 text-center whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => setSelectedVoucherForPrint(v)}
                            className="p-1 text-slate-400 hover:text-cyan-300"
                            title="Print Voucher"
                          >
                            <Printer className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => openVoucherEntry(v.voucherType, v)}
                            className="p-1 text-slate-400 hover:text-amber-300"
                            title="Edit Voucher"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDelete(v.id, v.voucherNumber)}
                            className="p-1 text-slate-400 hover:text-red-400"
                            title="Delete Voucher (Alt+D)"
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

        {/* Footer Summary */}
        <div className="bg-slate-800/90 p-3 border-t border-slate-700 flex justify-between items-center text-xs">
          <span className="text-slate-400">
            Total Vouchers: <strong className="text-slate-200">{filteredVouchers.length}</strong>
          </span>
          <div className="flex items-center space-x-4">
            <span className="text-slate-400 font-bold">Total Amount:</span>
            <span className="font-mono font-bold text-emerald-400 text-sm">
              ₹{totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </span>
          </div>
        </div>
      </div>

      {selectedVoucherForPrint && (
        <PrintVoucherModal
          voucher={selectedVoucherForPrint}
          company={company}
          onClose={() => setSelectedVoucherForPrint(null)}
        />
      )}
    </div>
  );
};
