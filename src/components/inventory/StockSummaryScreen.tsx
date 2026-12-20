import React, { useState, useMemo } from 'react';
import { useAccounting } from '../../context/AccountingContext';
import { StockItem } from '../../types/accounting';
import {
  Boxes,
  Plus,
  Search,
  Filter,
  ArrowLeft,
  ArrowDownRight,
  ArrowUpRight,
  Package,
  Layers,
  Edit2,
  Trash2,
} from 'lucide-react';
import { StockItemModal } from './StockItemModal';

export const StockSummaryScreen: React.FC = () => {
  const {
    company,
    enrichedStockItems,
    stockGroups,
    units,
    deleteStockItem,
    setActiveScreen,
  } = useAccounting();

  const isClassic = company.theme === 'classic';

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGroupId, setSelectedGroupId] = useState<string>('all');
  const [itemToEdit, setItemToEdit] = useState<StockItem | null>(null);
  const [showItemModal, setShowItemModal] = useState(false);

  // Filtered Stock Items
  const filteredItems = useMemo(() => {
    return enrichedStockItems.filter((item) => {
      const matchesSearch =
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.alias && item.alias.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (item.hsnCode && item.hsnCode.includes(searchTerm));

      const matchesGroup =
        selectedGroupId === 'all' || item.stockGroupId === selectedGroupId;

      return matchesSearch && matchesGroup;
    });
  }, [enrichedStockItems, searchTerm, selectedGroupId]);

  // Overall Inventory Totals
  const { totalInwardQty, totalInwardVal, totalOutwardQty, totalOutwardVal, totalClosingVal, totalClosingQty } =
    useMemo(() => {
      let inQty = 0;
      let inVal = 0;
      let outQty = 0;
      let outVal = 0;
      let closeVal = 0;
      let closeQty = 0;

      for (const item of filteredItems) {
        inQty += item.inwardQuantity || 0;
        inVal += (item.inwardQuantity || 0) * (item.standardCost || item.openingRate || 0);
        outQty += item.outwardQuantity || 0;
        outVal += (item.outwardQuantity || 0) * (item.standardPrice || item.openingRate || 0);
        closeVal += item.closingValue || 0;
        closeQty += item.closingQuantity || 0;
      }

      return {
        totalInwardQty: inQty,
        totalInwardVal: inVal,
        totalOutwardQty: outQty,
        totalOutwardVal: outVal,
        totalClosingVal: closeVal,
        totalClosingQty: closeQty,
      };
    }, [filteredItems]);

  const getGroupName = (id: string) => {
    const g = stockGroups.find((grp) => grp.id === id);
    return g ? g.name : 'Primary';
  };

  const getUnitSymbol = (uomId: string) => {
    const u = units.find((unit) => unit.id === uomId);
    return u ? u.symbol : 'Pcs';
  };

  const handleDelete = (id: string, name: string) => {
    if (confirm(`Are you sure you want to delete stock item "${name}"?`)) {
      deleteStockItem(id);
    }
  };

  return (
    <div className="flex-1 p-3 md:p-5 flex flex-col max-w-6xl mx-auto w-full select-none text-xs">
      {/* Top Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3 bg-slate-900 border border-slate-700 p-3 rounded shadow-sm">
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setActiveScreen('gateway')}
            className="flex items-center gap-1 text-slate-400 hover:text-white px-2 py-1 rounded bg-slate-800 border border-slate-700"
            title="Press Esc to exit"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Esc (Gateway)</span>
          </button>
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-amber-300 flex items-center gap-2">
              <Boxes className="w-4 h-4 text-emerald-400" />
              Stock Summary (Inventory Statement)
            </h2>
            <p className="text-[11px] text-slate-400">
              {company.name} | Closing Stock Valuation & Inventory Tracking
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setItemToEdit(null);
              setShowItemModal(true);
            }}
            className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded flex items-center gap-1.5 shadow"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create Stock Item</span>
          </button>
          <button
            onClick={() => setActiveScreen('stock-items')}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600 font-semibold rounded flex items-center gap-1.5"
          >
            <Layers className="w-3.5 h-3.5 text-cyan-400" />
            <span>Inventory Masters</span>
          </button>
        </div>
      </div>

      {/* Summary Valuation Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 mb-3">
        <div className="bg-slate-900 p-3 rounded border border-slate-700">
          <span className="text-slate-400 text-[11px] block">Total Stock Valuation:</span>
          <span className="font-mono text-base font-extrabold text-amber-400">
            ₹{totalClosingVal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </span>
          <span className="text-[10px] text-slate-500 block mt-0.5">Asset in Balance Sheet</span>
        </div>

        <div className="bg-slate-900 p-3 rounded border border-slate-700">
          <div className="flex items-center justify-between text-slate-400 text-[11px]">
            <span>Total Inwards (Purchases):</span>
            <ArrowDownRight className="w-3 h-3 text-blue-400" />
          </div>
          <span className="font-mono text-sm font-bold text-blue-400">
            {totalInwardQty.toLocaleString('en-IN')} Units
          </span>
          <span className="text-[10px] text-slate-500 block mt-0.5">
            Value: ₹{totalInwardVal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </span>
        </div>

        <div className="bg-slate-900 p-3 rounded border border-slate-700">
          <div className="flex items-center justify-between text-slate-400 text-[11px]">
            <span>Total Outwards (Sales):</span>
            <ArrowUpRight className="w-3 h-3 text-emerald-400" />
          </div>
          <span className="font-mono text-sm font-bold text-emerald-400">
            {totalOutwardQty.toLocaleString('en-IN')} Units
          </span>
          <span className="text-[10px] text-slate-500 block mt-0.5">
            Value: ₹{totalOutwardVal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </span>
        </div>

        <div className="bg-slate-900 p-3 rounded border border-slate-700">
          <span className="text-slate-400 text-[11px] block">Stock Items in Inventory:</span>
          <span className="font-mono text-base font-extrabold text-cyan-400">
            {filteredItems.length} Items ({totalClosingQty} Qty)
          </span>
          <span className="text-[10px] text-slate-500 block mt-0.5">Across {stockGroups.length} Groups</span>
        </div>
      </div>

      {/* Filter / Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3 bg-slate-900 p-2.5 rounded border border-slate-700">
        <div className="flex items-center gap-2 flex-1 max-w-sm">
          <div className="relative w-full">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by Stock Item name, alias, HSN..."
              className="w-full bg-slate-800 border border-slate-600 rounded pl-8 pr-2.5 py-1 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-400"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-slate-400 flex items-center gap-1">
            <Filter className="w-3 h-3 text-slate-400" /> Group:
          </span>
          <select
            value={selectedGroupId}
            onChange={(e) => setSelectedGroupId(e.target.value)}
            className="bg-slate-800 border border-slate-600 rounded px-2.5 py-1 text-slate-200 font-semibold focus:outline-none"
          >
            <option value="all">All Stock Groups ({stockGroups.length})</option>
            {stockGroups.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Stock Summary Statement Table */}
      <div
        className={`flex-1 border-2 rounded shadow-2xl overflow-hidden flex flex-col justify-between ${
          isClassic
            ? 'bg-emerald-950/95 border-emerald-700 text-amber-100'
            : 'bg-slate-900 border-slate-700 text-slate-100'
        }`}
      >
        <div className="overflow-x-auto flex-1">
          <table className="w-full text-left border-collapse border-b border-slate-700">
            <thead>
              <tr className="bg-slate-800 border-b border-slate-700 font-bold uppercase text-[11px] text-slate-300">
                <th className="py-2 px-3 border-r border-slate-700">Item Name (Particulars)</th>
                <th className="py-2 px-2.5 border-r border-slate-700 w-24 text-center">HSN / GST</th>
                <th className="py-2 px-2.5 border-r border-slate-700 w-28 text-right">Inwards (Purch)</th>
                <th className="py-2 px-2.5 border-r border-slate-700 w-28 text-right">Outwards (Sales)</th>
                <th className="py-2 px-2.5 border-r border-slate-700 w-28 text-right bg-slate-800/80">
                  Closing Qty
                </th>
                <th className="py-2 px-2.5 border-r border-slate-700 w-24 text-right">Rate (₹)</th>
                <th className="py-2 px-3 border-r border-slate-700 w-32 text-right text-amber-300 bg-slate-800/80">
                  Closing Value (₹)
                </th>
                <th className="py-2 px-2 w-20 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-500 italic">
                    No stock items match your search or filter criteria.
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => {
                  const uomSymbol = getUnitSymbol(item.uomId);
                  const isLowStock = (item.closingQuantity || 0) <= (item.reorderLevel || 0);

                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-slate-800/60 transition group font-sans"
                    >
                      {/* Name & Group */}
                      <td className="py-2 px-3 border-r border-slate-800">
                        <div className="font-bold text-slate-100 group-hover:text-amber-300 flex items-center gap-1.5">
                          <Package className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                          <span>{item.name}</span>
                        </div>
                        <div className="text-[10px] text-slate-400 pl-5">
                          Group: {getGroupName(item.stockGroupId)}
                          {item.location && <span className="ml-2">| Location: {item.location}</span>}
                        </div>
                      </td>

                      {/* HSN & GST */}
                      <td className="py-2 px-2.5 border-r border-slate-800 text-center font-mono">
                        <div className="text-slate-300">{item.hsnCode || '—'}</div>
                        <div className="text-[10px] text-emerald-400 font-bold">{item.gstRate}% GST</div>
                      </td>

                      {/* Inwards */}
                      <td className="py-2 px-2.5 border-r border-slate-800 text-right font-mono text-blue-300">
                        {item.inwardQuantity ? (
                          <>
                            <div>{item.inwardQuantity} {uomSymbol}</div>
                            <div className="text-[10px] text-slate-500">
                              ₹{(item.inwardValue || 0).toLocaleString('en-IN')}
                            </div>
                          </>
                        ) : (
                          <span className="text-slate-600">—</span>
                        )}
                      </td>

                      {/* Outwards */}
                      <td className="py-2 px-2.5 border-r border-slate-800 text-right font-mono text-emerald-300">
                        {item.outwardQuantity ? (
                          <>
                            <div>{item.outwardQuantity} {uomSymbol}</div>
                            <div className="text-[10px] text-slate-500">
                              ₹{(item.outwardValue || 0).toLocaleString('en-IN')}
                            </div>
                          </>
                        ) : (
                          <span className="text-slate-600">—</span>
                        )}
                      </td>

                      {/* Closing Qty */}
                      <td
                        className={`py-2 px-2.5 border-r border-slate-800 text-right font-mono font-bold ${
                          isLowStock ? 'text-rose-400' : 'text-slate-100'
                        }`}
                      >
                        <div>
                          {item.closingQuantity} {uomSymbol}
                        </div>
                        {isLowStock && (
                          <span className="text-[9px] bg-rose-950/80 text-rose-300 px-1 rounded border border-rose-800">
                            Reorder!
                          </span>
                        )}
                      </td>

                      {/* Closing Rate */}
                      <td className="py-2 px-2.5 border-r border-slate-800 text-right font-mono text-slate-300">
                        ₹{(item.closingRate || 0).toLocaleString('en-IN', {
                          minimumFractionDigits: 2,
                        })}
                      </td>

                      {/* Closing Value */}
                      <td className="py-2 px-3 border-r border-slate-800 text-right font-mono font-bold text-amber-300 bg-slate-900/60">
                        ₹{(item.closingValue || 0).toLocaleString('en-IN', {
                          minimumFractionDigits: 2,
                        })}
                      </td>

                      {/* Actions */}
                      <td className="py-2 px-2 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => {
                              setItemToEdit(item);
                              setShowItemModal(true);
                            }}
                            className="p-1 rounded text-slate-400 hover:text-amber-300 hover:bg-slate-800"
                            title="Alter Stock Item"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDelete(item.id, item.name)}
                            className="p-1 rounded text-slate-400 hover:text-red-400 hover:bg-slate-800"
                            title="Delete Stock Item"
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
            <tfoot>
              <tr className="bg-slate-800 font-black border-t-2 border-slate-600 text-slate-100">
                <td className="py-2 px-3 border-r border-slate-700">Total Closing Inventory:</td>
                <td className="py-2 px-2.5 border-r border-slate-700 text-center">—</td>
                <td className="py-2 px-2.5 border-r border-slate-700 text-right font-mono text-blue-300">
                  {totalInwardQty} Units
                </td>
                <td className="py-2 px-2.5 border-r border-slate-700 text-right font-mono text-emerald-300">
                  {totalOutwardQty} Units
                </td>
                <td className="py-2 px-2.5 border-r border-slate-700 text-right font-mono text-amber-400">
                  {totalClosingQty} Units
                </td>
                <td className="py-2 px-2.5 border-r border-slate-700 text-right">—</td>
                <td className="py-2 px-3 border-r border-slate-700 text-right font-mono text-amber-300 text-sm">
                  ₹{totalClosingVal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </td>
                <td className="py-2 px-2 text-center">—</td>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* Footer */}
        <div className="p-2 bg-slate-950/80 border-t border-slate-700 flex justify-between items-center text-[11px] text-slate-400">
          <span>
            Valuation Method: <strong>Weighted Average Cost</strong> (Tally Standard)
          </span>
          <span>Press Alt+C on voucher item entry to create stock items on the fly</span>
        </div>
      </div>

      {/* Stock Item Create / Alter Modal */}
      {showItemModal && (
        <StockItemModal
          itemToEdit={itemToEdit}
          onClose={() => {
            setShowItemModal(false);
            setItemToEdit(null);
          }}
        />
      )}
    </div>
  );
};
