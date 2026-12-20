import React, { useState, useEffect } from 'react';
import { useAccounting } from '../../context/AccountingContext';
import { Ledger, DrCr } from '../../types/accounting';
import { BookPlus, CheckCircle } from 'lucide-react';

interface LedgerCreateModalProps {
  onCreated?: (newLedger: Ledger) => void;
  onClose: () => void;
  defaultGroupId?: string;
  initialName?: string;
}

export const LedgerCreateModal: React.FC<LedgerCreateModalProps> = ({
  onCreated,
  onClose,
  defaultGroupId = 'grp_sundry_debtors',
  initialName = '',
}) => {
  const { groups, addLedger } = useAccounting();

  const [name, setName] = useState(initialName);
  const [alias, setAlias] = useState('');
  const [groupId, setGroupId] = useState(defaultGroupId);
  const [isBillByBill, setIsBillByBill] = useState(false);
  const [creditPeriodDays, setCreditPeriodDays] = useState(0);

  // Mailing
  const [mailingName, setMailingName] = useState(initialName);
  const [address, setAddress] = useState('');
  const [state, setState] = useState('Telangana');
  const [country, setCountry] = useState('India');
  const [pinCode, setPinCode] = useState('');

  // Tax
  const [pan, setPan] = useState('');
  const [registrationType, setRegistrationType] = useState<'Regular' | 'Composition' | 'Unregistered' | 'Consumer'>('Regular');
  const [gstin, setGstin] = useState('');

  // Bank
  const [accountNo, setAccountNo] = useState('');
  const [ifscCode, setIfscCode] = useState('');
  const [bankName, setBankName] = useState('');
  const [branch, setBranch] = useState('');

  // Opening Balance
  const [openingBalance, setOpeningBalance] = useState<number>(0);
  const [openingBalanceType, setOpeningBalanceType] = useState<DrCr>('Dr');

  // Auto-set default Dr/Cr based on group nature
  useEffect(() => {
    const selectedGroup = groups.find((g) => g.id === groupId);
    if (selectedGroup) {
      if (selectedGroup.nature === 'Assets' || selectedGroup.nature === 'Expenses') {
        setOpeningBalanceType('Dr');
      } else {
        setOpeningBalanceType('Cr');
      }

      if (selectedGroup.id === 'grp_sundry_debtors' || selectedGroup.id === 'grp_sundry_creditors') {
        setIsBillByBill(true);
      }
    }
  }, [groupId, groups]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      alert('Please enter Ledger Name.');
      return;
    }

    const newLedger = addLedger({
      name: name.trim(),
      alias: alias.trim() || undefined,
      groupId,
      isBillByBill,
      creditPeriodDays: isBillByBill ? creditPeriodDays : 0,
      mailingDetails: {
        name: mailingName.trim() || name.trim(),
        address: address.trim(),
        state: state.trim(),
        country: country.trim(),
        pinCode: pinCode.trim(),
      },
      taxDetails: {
        pan: pan.trim().toUpperCase(),
        registrationType,
        gstin: gstin.trim().toUpperCase(),
      },
      bankDetails: accountNo.trim()
        ? {
            accountNo: accountNo.trim(),
            ifscCode: ifscCode.trim().toUpperCase(),
            bankName: bankName.trim(),
            branch: branch.trim(),
          }
        : undefined,
      openingBalance: Number(openingBalance) || 0,
      openingBalanceType,
    });

    if (onCreated) {
      onCreated(newLedger);
    }
    onClose();
  };

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
      <div className="bg-slate-900 border-2 border-amber-500 rounded shadow-2xl w-full max-w-3xl p-5 text-slate-100 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="border-b border-slate-700 pb-2 mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BookPlus className="w-5 h-5 text-amber-400" />
            <h3 className="font-bold text-sm uppercase tracking-wide text-amber-400">
              Ledger Creation (Master) - [Alt+C]
            </h3>
          </div>
          <span className="text-xs text-slate-400">Press <kbd className="bg-slate-800 text-amber-300 px-1 py-0.5 rounded font-mono">Esc</kbd> to Cancel</span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {/* Row 1: Name, Alias, Group */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-slate-800/60 p-3 rounded border border-slate-700/60">
            <div className="md:col-span-2">
              <label className="block text-slate-300 font-semibold mb-1">
                Name <span className="text-red-400">*</span>:
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (!mailingName) setMailingName(e.target.value);
                }}
                placeholder="e.g. Hyderabad Hardware Traders"
                className="w-full bg-slate-900 border border-slate-600 rounded px-2.5 py-1.5 text-slate-100 focus:outline-none focus:border-amber-400 font-medium"
                autoFocus
              />
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Alias (Short Name):</label>
              <input
                type="text"
                value={alias}
                onChange={(e) => setAlias(e.target.value)}
                placeholder="e.g. HHT"
                className="w-full bg-slate-900 border border-slate-600 rounded px-2.5 py-1.5 text-slate-100 focus:outline-none focus:border-amber-400"
              />
            </div>

            <div className="md:col-span-3">
              <label className="block text-slate-300 font-semibold mb-1">
                Under (Group) <span className="text-red-400">*</span>:
              </label>
              <select
                value={groupId}
                onChange={(e) => setGroupId(e.target.value)}
                className="w-full bg-slate-900 border border-slate-600 rounded px-2.5 py-1.5 text-amber-300 font-medium focus:outline-none focus:border-amber-400"
              >
                {groups.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name} ({g.nature}) {g.parentGroupId ? '» Sub-Group' : '» Primary'}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Row 2: Bill-by-bill & Credit Period */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 bg-slate-800/40 p-3 rounded border border-slate-700/60">
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="chkBillByBill"
                checked={isBillByBill}
                onChange={(e) => setIsBillByBill(e.target.checked)}
                className="rounded bg-slate-900 border-slate-600 text-amber-500 focus:ring-0 w-4 h-4"
              />
              <label htmlFor="chkBillByBill" className="text-slate-300 font-medium cursor-pointer">
                Maintain balances bill-by-bill?
              </label>
            </div>

            {isBillByBill && (
              <div className="flex items-center space-x-2">
                <label className="text-slate-400">Default Credit Period:</label>
                <input
                  type="number"
                  min="0"
                  value={creditPeriodDays}
                  onChange={(e) => setCreditPeriodDays(parseInt(e.target.value, 10) || 0)}
                  className="w-20 bg-slate-900 border border-slate-600 rounded px-2 py-1 text-center font-mono text-slate-100"
                />
                <span className="text-slate-400">Days</span>
              </div>
            )}
          </div>

          {/* Row 3: Mailing & Tax Details (Accordion / Side-by-side) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Mailing Details */}
            <div className="bg-slate-800/50 p-3 rounded border border-slate-700/60 space-y-2">
              <h4 className="font-bold text-slate-300 text-[11px] uppercase tracking-wider text-cyan-400">
                Mailing Details
              </h4>
              <div>
                <label className="block text-slate-400 mb-0.5">Mailing Name:</label>
                <input
                  type="text"
                  value={mailingName}
                  onChange={(e) => setMailingName(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-600 rounded px-2 py-1 text-slate-100"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-0.5">Address:</label>
                <textarea
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Street, City..."
                  className="w-full bg-slate-900 border border-slate-600 rounded px-2 py-1 text-slate-100 resize-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-400 mb-0.5">State:</label>
                  <input
                    type="text"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-600 rounded px-2 py-1 text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-0.5">PIN Code:</label>
                  <input
                    type="text"
                    value={pinCode}
                    onChange={(e) => setPinCode(e.target.value)}
                    placeholder="e.g. 500001"
                    className="w-full bg-slate-900 border border-slate-600 rounded px-2 py-1 text-slate-100"
                  />
                </div>
              </div>
            </div>

            {/* Tax & GST Details */}
            <div className="bg-slate-800/50 p-3 rounded border border-slate-700/60 space-y-2">
              <h4 className="font-bold text-slate-300 text-[11px] uppercase tracking-wider text-emerald-400">
                Tax & Statutory Details
              </h4>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-400 mb-0.5">PAN / IT No:</label>
                  <input
                    type="text"
                    maxLength={10}
                    value={pan}
                    onChange={(e) => setPan(e.target.value)}
                    placeholder="ABCDE1234F"
                    className="w-full bg-slate-900 border border-slate-600 rounded px-2 py-1 font-mono uppercase text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-0.5">Registration Type:</label>
                  <select
                    value={registrationType}
                    onChange={(e) => setRegistrationType(e.target.value as any)}
                    className="w-full bg-slate-900 border border-slate-600 rounded px-2 py-1 text-slate-100"
                  >
                    <option value="Regular">Regular</option>
                    <option value="Composition">Composition</option>
                    <option value="Unregistered">Unregistered</option>
                    <option value="Consumer">Consumer</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-slate-400 mb-0.5">GSTIN / UIN:</label>
                <input
                  type="text"
                  maxLength={15}
                  value={gstin}
                  onChange={(e) => setGstin(e.target.value)}
                  placeholder="36ABCDE1234F1Z5"
                  className="w-full bg-slate-900 border border-slate-600 rounded px-2 py-1 font-mono uppercase text-emerald-300 font-semibold"
                />
              </div>
            </div>
          </div>

          {/* Row 4: Bank Details (Optional) */}
          <div className="bg-slate-800/40 p-3 rounded border border-slate-700/60">
            <h4 className="font-bold text-slate-300 text-[11px] uppercase tracking-wider text-purple-400 mb-2">
              Banking Information (Optional)
            </h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              <div>
                <label className="block text-slate-400 mb-0.5">A/c No:</label>
                <input
                  type="text"
                  value={accountNo}
                  onChange={(e) => setAccountNo(e.target.value)}
                  placeholder="Account Number"
                  className="w-full bg-slate-900 border border-slate-600 rounded px-2 py-1 font-mono text-slate-100"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-0.5">IFSC Code:</label>
                <input
                  type="text"
                  value={ifscCode}
                  onChange={(e) => setIfscCode(e.target.value)}
                  placeholder="e.g. SBIN0001234"
                  className="w-full bg-slate-900 border border-slate-600 rounded px-2 py-1 font-mono uppercase text-slate-100"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-0.5">Bank Name:</label>
                <input
                  type="text"
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  placeholder="e.g. State Bank of India"
                  className="w-full bg-slate-900 border border-slate-600 rounded px-2 py-1 text-slate-100"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-0.5">Branch:</label>
                <input
                  type="text"
                  value={branch}
                  onChange={(e) => setBranch(e.target.value)}
                  placeholder="Branch Name"
                  className="w-full bg-slate-900 border border-slate-600 rounded px-2 py-1 text-slate-100"
                />
              </div>
            </div>
          </div>

          {/* Row 5: Opening Balance */}
          <div className="bg-slate-800/80 p-3 rounded border border-slate-700 flex items-center justify-between">
            <span className="font-bold text-slate-200">Opening Balance (as on 1-Apr):</span>
            <div className="flex items-center space-x-2">
              <span className="text-slate-400 font-mono">₹</span>
              <input
                type="number"
                step="0.01"
                min="0"
                value={openingBalance === 0 ? '' : openingBalance}
                onChange={(e) => setOpeningBalance(parseFloat(e.target.value) || 0)}
                placeholder="0.00"
                className="w-36 bg-slate-900 border border-slate-600 rounded px-2.5 py-1 text-right font-mono text-slate-100 font-bold focus:border-amber-400 focus:outline-none"
              />
              <select
                value={openingBalanceType}
                onChange={(e) => setOpeningBalanceType(e.target.value as DrCr)}
                className="bg-slate-900 border border-slate-600 rounded px-2.5 py-1 font-bold text-amber-300 focus:outline-none"
              >
                <option value="Dr">Dr</option>
                <option value="Cr">Cr</option>
              </select>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex justify-end gap-2 border-t border-slate-700">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded border border-slate-600"
            >
              Cancel (Esc)
            </button>
            <button
              type="submit"
              className="px-5 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded shadow transition flex items-center gap-1.5"
            >
              <CheckCircle className="w-4 h-4" />
              Accept / Save (Ctrl+A)
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
