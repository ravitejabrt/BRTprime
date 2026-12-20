import React, { useState } from 'react';
import { useAccounting } from '../../context/AccountingContext';
import { StockItem, StockGroup, UnitOfMeasure } from '../../types/accounting';
import {
  Package,
  Layers,
  Ruler,
  Plus,
  ArrowLeft,
  Edit2,
  Trash2,
  Boxes,
  CheckCircle,
} from 'lucide-react';
import { StockItemModal } from './StockItemModal';

export const InventoryManagementScreen: React.FC = () => {
  const {
    company,
    enrichedStockItems,
    stockGroups,
    units,
    deleteStockItem,
    addStockGroup,
    addUnitOfMeasure,
    setActiveScreen,
  } = useAccounting();

  const isClassic = company.theme === 'classic';

  const [activeTab, setActiveTab] = useState<'items' | 'groups' | 'units'>('items');
  const [showItemModal, setShowItemModal] = useState(false);
  const [itemToEdit, setItemToEdit] = useState<StockItem | null>(null);

  // Group Form State
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupParent, setNewGroupParent] = useState<string>('');

  // Unit Form State
  const [newUnitSymbol, setNewUnitSymbol] = useState('');
  const [newUnitFormal, setNewUnitFormal] = useState('');
  const [newUnitDecimals, setNewUnitDecimals] = useState<number>(0);

  const handleCreateGroup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGroupName.trim()) return;
    addStockGroup({
      name: newGroupName.trim(),
      parentGroupId: newGroupParent || null,
    });
    setNewGroupName('');
    setNewGroupParent('');
    alert('Stock Group created successfully!');
  };

  const handleCreateUnit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUnitSymbol.trim()) return;
    addUnitOfMeasure({
      symbol: newUnitSymbol.trim(),
      formalName: newUnitFormal.trim() || newUnitSymbol.trim(),
      decimalPlaces: Number(newUnitDecimals) || 0,
    });
    setNewUnitSymbol('');
    setNewUnitFormal('');
    setNewUnitDecimals(0);
    alert('Unit of Measure created successfully!');
  };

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
              <Package className="w-4 h-4 text-emerald-400" />
              Inventory Masters Hub (BRT Prime)
            </h2>
            <p className="text-[11px] text-slate-400">
              {company.name} | Manage Stock Items, Groups & Units of Measure
            </p>
          </div>
        </div>

        <button
          onClick={() => setActiveScreen('stock-summary')}
          className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded flex items-center gap-1.5 shadow"
        >
          <Boxes className="w-3.5 h-3.5" />
          <span>View Stock Summary</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-slate-700 mb-3">
        <button
          onClick={() => setActiveTab('items')}
          className={`px-4 py-2 font-bold flex items-center gap-2 rounded-t transition ${
            activeTab === 'items'
              ? 'bg-slate-800 text-amber-300 border-t-2 border-amber-400'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Package className="w-3.5 h-3.5" />
          <span>Stock Items ({enrichedStockItems.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('groups')}
          className={`px-4 py-2 font-bold flex items-center gap-2 rounded-t transition ${
            activeTab === 'groups'
              ? 'bg-slate-800 text-amber-300 border-t-2 border-amber-400'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Stock Groups ({stockGroups.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('units')}
          className={`px-4 py-2 font-bold flex items-center gap-2 rounded-t transition ${
            activeTab === 'units'
              ? 'bg-slate-800 text-amber-300 border-t-2 border-amber-400'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Ruler className="w-3.5 h-3.5" />
          <span>Units of Measure ({units.length})</span>
        </button>
      </div>

      {/* Tab 1: Stock Items */}
      {activeTab === 'items' && (
        <div
          className={`flex-1 border-2 rounded p-4 shadow-xl flex flex-col justify-between ${
            isClassic
              ? 'bg-emerald-950 border-emerald-700 text-amber-100'
              : 'bg-slate-900 border-slate-700 text-slate-100'
          }`}
        >
          <div className="flex justify-between items-center mb-3">
            <span className="font-bold text-sm text-slate-200">All Stock Items</span>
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
          </div>

          <div className="overflow-x-auto flex-1 border border-slate-700 rounded">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-800 border-b border-slate-700 text-slate-300 font-bold uppercase text-[11px]">
                  <th className="py-2 px-3 border-r border-slate-700">Stock Item Name</th>
                  <th className="py-2 px-2.5 border-r border-slate-700">Stock Group</th>
                  <th className="py-2 px-2.5 border-r border-slate-700 w-20 text-center">Unit</th>
                  <th className="py-2 px-2.5 border-r border-slate-700 w-24 text-center">HSN Code</th>
                  <th className="py-2 px-2.5 border-r border-slate-700 w-20 text-center">GST %</th>
                  <th className="py-2 px-2.5 border-r border-slate-700 w-24 text-right">Standard Sell (₹)</th>
                  <th className="py-2 px-2.5 border-r border-slate-700 w-28 text-right text-amber-300">
                    Closing Qty
                  </th>
                  <th className="py-2 px-2 w-20 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {enrichedStockItems.map((item) => {
                  const grp = stockGroups.find((g) => g.id === item.stockGroupId)?.name || 'General';
                  const uom = units.find((u) => u.id === item.uomId)?.symbol || 'Pcs';

                  return (
                    <tr key={item.id} className="hover:bg-slate-800/60">
                      <td className="py-2 px-3 border-r border-slate-800 font-bold text-slate-100">
                        {item.name}
                        {item.alias && (
                          <span className="text-[10px] text-slate-400 font-normal ml-2">
                            ({item.alias})
                          </span>
                        )}
                      </td>
                      <td className="py-2 px-2.5 border-r border-slate-800 text-slate-300">{grp}</td>
                      <td className="py-2 px-2.5 border-r border-slate-800 text-center font-mono">
                        {uom}
                      </td>
                      <td className="py-2 px-2.5 border-r border-slate-800 text-center font-mono text-slate-300">
                        {item.hsnCode || '—'}
                      </td>
                      <td className="py-2 px-2.5 border-r border-slate-800 text-center font-bold text-emerald-400">
                        {item.gstRate}%
                      </td>
                      <td className="py-2 px-2.5 border-r border-slate-800 text-right font-mono text-slate-200">
                        ₹{(item.standardPrice || item.openingRate || 0).toLocaleString('en-IN')}
                      </td>
                      <td className="py-2 px-2.5 border-r border-slate-800 text-right font-mono font-bold text-amber-300">
                        {item.closingQuantity} {uom}
                      </td>
                      <td className="py-2 px-2 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => {
                              setItemToEdit(item);
                              setShowItemModal(true);
                            }}
                            className="p-1 rounded text-slate-400 hover:text-amber-300"
                            title="Edit Item"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm(`Delete ${item.name}?`)) deleteStockItem(item.id);
                            }}
                            className="p-1 rounded text-slate-400 hover:text-red-400"
                            title="Delete Item"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Stock Groups */}
      {activeTab === 'groups' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Create Group Form */}
          <div className="bg-slate-900 border border-slate-700 p-4 rounded shadow-xl">
            <h3 className="font-bold text-sm text-amber-300 mb-3 flex items-center gap-2">
              <Plus className="w-4 h-4 text-amber-400" />
              Create Stock Group
            </h3>
            <form onSubmit={handleCreateGroup} className="space-y-3">
              <div>
                <label className="block text-slate-400 mb-1">Group Name:</label>
                <input
                  type="text"
                  required
                  value={newGroupName}
                  onChange={(e) => setNewGroupName(e.target.value)}
                  placeholder="e.g. Networking Devices"
                  className="w-full bg-slate-800 border border-slate-600 rounded px-2.5 py-1.5 text-slate-100 font-semibold focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Parent Group (Under):</label>
                <select
                  value={newGroupParent}
                  onChange={(e) => setNewGroupParent(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-600 rounded px-2.5 py-1.5 text-slate-200 focus:outline-none"
                >
                  <option value="">Primary (No Parent)</option>
                  {stockGroups.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded flex items-center justify-center gap-1.5 shadow mt-2"
              >
                <CheckCircle className="w-4 h-4" />
                <span>Save Stock Group</span>
              </button>
            </form>
          </div>

          {/* Groups List */}
          <div className="md:col-span-2 bg-slate-900 border border-slate-700 p-4 rounded shadow-xl">
            <h3 className="font-bold text-sm text-slate-200 mb-3">Existing Stock Groups</h3>
            <div className="divide-y divide-slate-800 border border-slate-700 rounded overflow-hidden">
              {stockGroups.map((g) => {
                const count = enrichedStockItems.filter((i) => i.stockGroupId === g.id).length;
                return (
                  <div key={g.id} className="p-2.5 flex items-center justify-between hover:bg-slate-800/40">
                    <div>
                      <div className="font-bold text-slate-100">{g.name}</div>
                      <div className="text-[10px] text-slate-500">
                        {g.parentGroupId ? `Under: ${stockGroups.find((p) => p.id === g.parentGroupId)?.name}` : 'Primary Group'}
                      </div>
                    </div>
                    <span className="text-xs bg-slate-800 text-amber-300 font-mono px-2 py-0.5 rounded border border-slate-700">
                      {count} items
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Units of Measure */}
      {activeTab === 'units' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Create Unit Form */}
          <div className="bg-slate-900 border border-slate-700 p-4 rounded shadow-xl">
            <h3 className="font-bold text-sm text-amber-300 mb-3 flex items-center gap-2">
              <Plus className="w-4 h-4 text-amber-400" />
              Create Unit of Measure
            </h3>
            <form onSubmit={handleCreateUnit} className="space-y-3">
              <div>
                <label className="block text-slate-400 mb-1">Symbol (e.g. Pcs, Box, Kg):</label>
                <input
                  type="text"
                  required
                  value={newUnitSymbol}
                  onChange={(e) => setNewUnitSymbol(e.target.value)}
                  placeholder="e.g. Roll"
                  className="w-full bg-slate-800 border border-slate-600 rounded px-2.5 py-1.5 text-slate-100 font-semibold focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Formal Name:</label>
                <input
                  type="text"
                  required
                  value={newUnitFormal}
                  onChange={(e) => setNewUnitFormal(e.target.value)}
                  placeholder="e.g. Rolls"
                  className="w-full bg-slate-800 border border-slate-600 rounded px-2.5 py-1.5 text-slate-100 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Decimal Places:</label>
                <input
                  type="number"
                  min="0"
                  max="4"
                  value={newUnitDecimals}
                  onChange={(e) => setNewUnitDecimals(parseInt(e.target.value) || 0)}
                  className="w-full bg-slate-800 border border-slate-600 rounded px-2.5 py-1.5 text-slate-100 font-mono focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded flex items-center justify-center gap-1.5 shadow mt-2"
              >
                <CheckCircle className="w-4 h-4" />
                <span>Save Unit (UoM)</span>
              </button>
            </form>
          </div>

          {/* Units List */}
          <div className="md:col-span-2 bg-slate-900 border border-slate-700 p-4 rounded shadow-xl">
            <h3 className="font-bold text-sm text-slate-200 mb-3">Configured Units of Measure</h3>
            <div className="divide-y divide-slate-800 border border-slate-700 rounded overflow-hidden">
              {units.map((u) => (
                <div key={u.id} className="p-2.5 flex items-center justify-between hover:bg-slate-800/40">
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-bold text-base text-amber-300 w-16">
                      {u.symbol}
                    </span>
                    <span className="text-slate-300">{u.formalName}</span>
                  </div>
                  <span className="text-xs text-slate-500 font-mono">
                    Decimals: {u.decimalPlaces}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Stock Item Create/Alter Modal */}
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
