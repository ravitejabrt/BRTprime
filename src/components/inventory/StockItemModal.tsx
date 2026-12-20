import React, { useState } from 'react';
import { useAccounting } from '../../context/AccountingContext';
import { StockItem } from '../../types/accounting';
import { Package, X, CheckCircle, Plus } from 'lucide-react';

interface StockItemModalProps {
  itemToEdit?: StockItem | null;
  onClose: () => void;
  onSaved?: (item: StockItem) => void;
}

export const StockItemModal: React.FC<StockItemModalProps> = ({
  itemToEdit,
  onClose,
  onSaved,
}) => {
  const {
    stockGroups,
    units,
    addStockItem,
    updateStockItem,
    addStockGroup,
    addUnitOfMeasure,
    company,
  } = useAccounting();

  const isClassic = company.theme === 'classic';

  const [name, setName] = useState(itemToEdit?.name || '');
  const [alias, setAlias] = useState(itemToEdit?.alias || '');
  const [stockGroupId, setStockGroupId] = useState(
    itemToEdit?.stockGroupId || (stockGroups[0] ? stockGroups[0].id : '')
  );
  const [uomId, setUomId] = useState(
    itemToEdit?.uomId || (units[0] ? units[0].id : '')
  );
  const [hsnCode, setHsnCode] = useState(itemToEdit?.hsnCode || '852852');
  const [gstRate, setGstRate] = useState<number>(itemToEdit?.gstRate ?? 18);
  const [openingQuantity, setOpeningQuantity] = useState<number>(
    itemToEdit?.openingQuantity || 0
  );
  const [openingRate, setOpeningRate] = useState<number>(
    itemToEdit?.openingRate || 0
  );
  const [standardPrice, setStandardPrice] = useState<number>(
    itemToEdit?.standardPrice || 0
  );
  const [standardCost, setStandardCost] = useState<number>(
    itemToEdit?.standardCost || 0
  );
  const [reorderLevel, setReorderLevel] = useState<number>(
    itemToEdit?.reorderLevel || 5
  );
  const [location, setLocation] = useState(itemToEdit?.location || 'Godown A');
  const [description, setDescription] = useState(itemToEdit?.description || '');

  // Quick Inline Creation for Stock Group
  const [showAddGroup, setShowAddGroup] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');

  // Quick Inline Creation for Unit
  const [showAddUnit, setShowAddUnit] = useState(false);
  const [newUnitSymbol, setNewUnitSymbol] = useState('');
  const [newUnitFormal, setNewUnitFormal] = useState('');

  const openingValue = openingQuantity * openingRate;

  const handleCreateGroup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGroupName.trim()) return;
    const created = addStockGroup({
      name: newGroupName.trim(),
      parentGroupId: null,
    });
    setStockGroupId(created.id);
    setNewGroupName('');
    setShowAddGroup(false);
  };

  const handleCreateUnit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUnitSymbol.trim()) return;
    const created = addUnitOfMeasure({
      symbol: newUnitSymbol.trim(),
      formalName: newUnitFormal.trim() || newUnitSymbol.trim(),
      decimalPlaces: 0,
    });
    setUomId(created.id);
    setNewUnitSymbol('');
    setNewUnitFormal('');
    setShowAddUnit(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      alert('Please enter Stock Item Name');
      return;
    }
    if (!stockGroupId) {
      alert('Please select or create a Stock Group');
      return;
    }
    if (!uomId) {
      alert('Please select or create a Unit of Measure');
      return;
    }

    const payload = {
      name: name.trim(),
      alias: alias.trim() || undefined,
      stockGroupId,
      uomId,
      hsnCode: hsnCode.trim(),
      gstRate: Number(gstRate) || 0,
      openingQuantity: Number(openingQuantity) || 0,
      openingRate: Number(openingRate) || 0,
      openingValue,
      standardPrice: Number(standardPrice) || Number(openingRate) || 0,
      standardCost: Number(standardCost) || Number(openingRate) || 0,
      reorderLevel: Number(reorderLevel) || 0,
      location: location.trim(),
      description: description.trim(),
    };

    let savedItem: StockItem;
    if (itemToEdit) {
      savedItem = { ...payload, id: itemToEdit.id };
      updateStockItem(savedItem);
    } else {
      savedItem = addStockItem(payload);
    }

    if (onSaved) onSaved(savedItem);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-3 overflow-y-auto">
      <div
        className={`w-full max-w-2xl rounded-lg shadow-2xl border flex flex-col font-sans my-6 ${
          isClassic
            ? 'bg-emerald-950 border-emerald-700 text-amber-100'
            : 'bg-slate-900 border-slate-700 text-slate-100'
        }`}
      >
        {/* Modal Header */}
        <div className="flex justify-between items-center px-4 py-2.5 border-b border-slate-700 bg-slate-800/80">
          <div className="flex items-center gap-2">
            <Package className="w-4 h-4 text-amber-400" />
            <h2 className="font-bold text-sm tracking-wide text-amber-300">
              {itemToEdit ? 'Alter Stock Item' : 'Stock Item Creation (Master)'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-700 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body Form */}
        <form onSubmit={handleSubmit} className="p-4 space-y-4 text-xs overflow-y-auto max-h-[80vh]">
          {/* Item Name & Alias */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="md:col-span-2">
              <label className="block text-slate-400 mb-1 font-semibold">
                Stock Item Name: <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                autoFocus
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Dell 24 FHD IPS LED Monitor"
                className="w-full bg-slate-800 border border-slate-600 rounded px-2.5 py-1.5 text-amber-300 font-semibold focus:outline-none focus:border-amber-400"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Alias / Short Name:</label>
              <input
                type="text"
                value={alias}
                onChange={(e) => setAlias(e.target.value)}
                placeholder="e.g. Dell 24"
                className="w-full bg-slate-800 border border-slate-600 rounded px-2.5 py-1.5 text-slate-200 focus:outline-none focus:border-amber-400"
              />
            </div>
          </div>

          {/* Under Stock Group & Units of Measure */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 bg-slate-800/40 p-3 rounded border border-slate-700">
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-slate-300 font-semibold">
                  Under (Stock Group): <span className="text-red-400">*</span>
                </label>
                <button
                  type="button"
                  onClick={() => setShowAddGroup(!showAddGroup)}
                  className="text-[10px] text-amber-400 hover:underline flex items-center gap-0.5"
                >
                  <Plus className="w-2.5 h-2.5" /> New Group
                </button>
              </div>

              {showAddGroup ? (
                <div className="flex gap-1 mb-1">
                  <input
                    type="text"
                    value={newGroupName}
                    placeholder="New Group Name"
                    onChange={(e) => setNewGroupName(e.target.value)}
                    className="flex-1 bg-slate-900 border border-amber-500 rounded px-2 py-1 text-slate-100 text-xs"
                  />
                  <button
                    type="button"
                    onClick={handleCreateGroup}
                    className="px-2 py-1 bg-amber-500 text-slate-950 font-bold rounded text-xs"
                  >
                    Add
                  </button>
                </div>
              ) : null}

              <select
                value={stockGroupId}
                onChange={(e) => setStockGroupId(e.target.value)}
                className="w-full bg-slate-900 border border-slate-600 rounded px-2.5 py-1.5 text-slate-200 font-medium focus:outline-none focus:border-amber-400"
              >
                <option value="">-- Select Stock Group --</option>
                {stockGroups.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-slate-300 font-semibold">
                  Unit of Measure (UoM): <span className="text-red-400">*</span>
                </label>
                <button
                  type="button"
                  onClick={() => setShowAddUnit(!showAddUnit)}
                  className="text-[10px] text-amber-400 hover:underline flex items-center gap-0.5"
                >
                  <Plus className="w-2.5 h-2.5" /> New Unit
                </button>
              </div>

              {showAddUnit ? (
                <div className="flex gap-1 mb-1">
                  <input
                    type="text"
                    value={newUnitSymbol}
                    placeholder="Symbol (e.g. Box)"
                    onChange={(e) => setNewUnitSymbol(e.target.value)}
                    className="w-20 bg-slate-900 border border-amber-500 rounded px-2 py-1 text-slate-100 text-xs"
                  />
                  <input
                    type="text"
                    value={newUnitFormal}
                    placeholder="Formal Name"
                    onChange={(e) => setNewUnitFormal(e.target.value)}
                    className="flex-1 bg-slate-900 border border-amber-500 rounded px-2 py-1 text-slate-100 text-xs"
                  />
                  <button
                    type="button"
                    onClick={handleCreateUnit}
                    className="px-2 py-1 bg-amber-500 text-slate-950 font-bold rounded text-xs"
                  >
                    Add
                  </button>
                </div>
              ) : null}

              <select
                value={uomId}
                onChange={(e) => setUomId(e.target.value)}
                className="w-full bg-slate-900 border border-slate-600 rounded px-2.5 py-1.5 text-slate-200 font-medium focus:outline-none focus:border-amber-400"
              >
                <option value="">-- Select Unit --</option>
                {units.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.symbol} ({u.formalName})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Statutory & Tax Details (HSN & GST Rate) */}
          <div className="bg-slate-800/40 p-3 rounded border border-slate-700 space-y-2">
            <span className="font-bold text-[11px] text-slate-300 uppercase tracking-wider block">
              Statutory & GST Details
            </span>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-400 mb-0.5">HSN / SAC Code:</label>
                <input
                  type="text"
                  value={hsnCode}
                  onChange={(e) => setHsnCode(e.target.value)}
                  placeholder="e.g. 852852"
                  className="w-full bg-slate-900 border border-slate-600 rounded px-2.5 py-1 font-mono text-slate-200 focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-0.5">Applicable GST Rate (%):</label>
                <select
                  value={gstRate}
                  onChange={(e) => setGstRate(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-600 rounded px-2.5 py-1 font-semibold text-emerald-400 focus:outline-none focus:border-amber-400"
                >
                  <option value="0">0% (Nil / Exempt)</option>
                  <option value="5">5% (CGST 2.5% + SGST 2.5%)</option>
                  <option value="12">12% (CGST 6% + SGST 6%)</option>
                  <option value="18">18% (CGST 9% + SGST 9%)</option>
                  <option value="28">28% (CGST 14% + SGST 14%)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Standard Rates (Sales & Purchase) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 bg-slate-800/40 p-3 rounded border border-slate-700">
            <div>
              <label className="block text-slate-400 mb-0.5">Standard Selling Price (₹):</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={standardPrice || ''}
                onChange={(e) => setStandardPrice(parseFloat(e.target.value) || 0)}
                placeholder="Selling rate for Sales Bills"
                className="w-full bg-slate-900 border border-slate-600 rounded px-2.5 py-1 font-mono text-emerald-400 font-bold focus:outline-none focus:border-amber-400"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-0.5">Standard Purchase Cost (₹):</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={standardCost || ''}
                onChange={(e) => setStandardCost(parseFloat(e.target.value) || 0)}
                placeholder="Purchase cost for Purchase Bills"
                className="w-full bg-slate-900 border border-slate-600 rounded px-2.5 py-1 font-mono text-blue-400 font-bold focus:outline-none focus:border-amber-400"
              />
            </div>
          </div>

          {/* Opening Balance (Quantity, Rate, Value) */}
          <div className="bg-slate-800/60 p-3 rounded border border-slate-700">
            <span className="font-bold text-[11px] text-slate-300 uppercase tracking-wider block mb-2">
              Opening Balance (As on Books Beginning Date)
            </span>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-slate-400 mb-0.5">Opening Quantity:</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={openingQuantity || ''}
                  onChange={(e) => setOpeningQuantity(parseFloat(e.target.value) || 0)}
                  placeholder="0"
                  className="w-full bg-slate-900 border border-slate-600 rounded px-2.5 py-1 font-mono text-right text-slate-200 font-bold focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-0.5">Rate per Unit (₹):</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={openingRate || ''}
                  onChange={(e) => setOpeningRate(parseFloat(e.target.value) || 0)}
                  placeholder="0.00"
                  className="w-full bg-slate-900 border border-slate-600 rounded px-2.5 py-1 font-mono text-right text-slate-200 font-bold focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-0.5">Total Opening Value (₹):</label>
                <div className="w-full bg-slate-950 border border-slate-700 rounded px-2.5 py-1 font-mono text-right text-amber-300 font-bold">
                  ₹{openingValue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </div>
              </div>
            </div>
          </div>

          {/* Godown Location & Description */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-400 mb-0.5">Godown / Storage Location:</label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Godown A - Rack 2"
                className="w-full bg-slate-800 border border-slate-600 rounded px-2.5 py-1 text-slate-200 focus:outline-none focus:border-amber-400"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-0.5">Item Description / Specs:</label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g. 24 inch full HD monitor"
                className="w-full bg-slate-800 border border-slate-600 rounded px-2.5 py-1 text-slate-200 focus:outline-none focus:border-amber-400"
              />
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex justify-end gap-2 pt-3 border-t border-slate-700">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold"
            >
              Cancel (Esc)
            </button>
            <button
              type="submit"
              className="px-5 py-1.5 rounded bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold flex items-center gap-1.5 shadow"
            >
              <CheckCircle className="w-4 h-4" />
              <span>{itemToEdit ? 'Accept Changes' : 'Accept (Save Item)'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
