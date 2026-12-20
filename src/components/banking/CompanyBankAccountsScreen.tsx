import React, { useState } from 'react';
import { useAccounting } from '../../context/AccountingContext';
import { CompanyBankAccount, DrCr } from '../../types/accounting';
import {
  Landmark,
  Plus,
  ArrowLeft,
  CheckCircle,
  Edit2,
  Trash2,
  Star,
  CreditCard,
  Building2,
  QrCode,
  ShieldCheck,
} from 'lucide-react';

export const CompanyBankAccountsScreen: React.FC = () => {
  const {
    company,
    bankAccounts,
    enrichedLedgers,
    addBankAccount,
    updateBankAccount,
    deleteBankAccount,
    setDefaultBankAccount,
    setActiveScreen,
    companiesList,
    switchCompany,
  } = useAccounting();

  const isClassic = company.theme === 'classic';

  const [showAddModal, setShowAddModal] = useState(false);
  const [bankToEdit, setBankToEdit] = useState<CompanyBankAccount | null>(null);

  // Form State
  const [bankName, setBankName] = useState('');
  const [accountHolderName, setAccountHolderName] = useState(company.name);
  const [accountNumber, setAccountNumber] = useState('');
  const [ifscCode, setIfscCode] = useState('');
  const [branchName, setBranchName] = useState('');
  const [swiftCode, setSwiftCode] = useState('');
  const [accountType, setAccountType] = useState<CompanyBankAccount['accountType']>('Current');
  const [openingBalance, setOpeningBalance] = useState<number>(0);
  const [openingBalanceType, setOpeningBalanceType] = useState<DrCr>('Dr');
  const [upiId, setUpiId] = useState('');
  const [isDefault, setIsDefault] = useState(false);

  const openCreateModal = () => {
    setBankToEdit(null);
    setBankName('');
    setAccountHolderName(company.name);
    setAccountNumber('');
    setIfscCode('');
    setBranchName('');
    setSwiftCode('');
    setAccountType('Current');
    setOpeningBalance(0);
    setOpeningBalanceType('Dr');
    setUpiId('');
    setIsDefault(bankAccounts.length === 0);
    setShowAddModal(true);
  };

  const openEditModal = (bank: CompanyBankAccount) => {
    setBankToEdit(bank);
    setBankName(bank.bankName);
    setAccountHolderName(bank.accountHolderName);
    setAccountNumber(bank.accountNumber);
    setIfscCode(bank.ifscCode);
    setBranchName(bank.branchName);
    setSwiftCode(bank.swiftCode || '');
    setAccountType(bank.accountType);
    setOpeningBalance(bank.openingBalance);
    setOpeningBalanceType(bank.openingBalanceType);
    setUpiId(bank.upiId || '');
    setIsDefault(bank.isDefault);
    setShowAddModal(true);
  };

  const handleSaveBank = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bankName.trim()) {
      alert('Please enter Bank Name');
      return;
    }
    if (!accountNumber.trim()) {
      alert('Please enter Account Number');
      return;
    }
    if (!ifscCode.trim()) {
      alert('Please enter IFSC Code');
      return;
    }

    const payload = {
      bankName: bankName.trim(),
      accountHolderName: accountHolderName.trim() || company.name,
      accountNumber: accountNumber.trim(),
      ifscCode: ifscCode.trim().toUpperCase(),
      branchName: branchName.trim(),
      swiftCode: swiftCode.trim().toUpperCase() || undefined,
      accountType,
      openingBalance: Number(openingBalance) || 0,
      openingBalanceType,
      upiId: upiId.trim() || undefined,
      isDefault,
    };

    if (bankToEdit) {
      updateBankAccount({
        ...payload,
        id: bankToEdit.id,
        ledgerId: bankToEdit.ledgerId,
      });
      alert(`Bank account ${bankName} updated successfully!`);
    } else {
      addBankAccount(payload);
      alert(`Bank account ${bankName} added and linked to Ledgers successfully!`);
    }

    setShowAddModal(false);
  };

  const handleDeleteBank = (id: string, name: string) => {
    if (confirm(`Are you sure you want to remove bank account "${name}" from ${company.name}?`)) {
      deleteBankAccount(id);
    }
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
              <Landmark className="w-4 h-4 text-emerald-400" />
              Company Bank Accounts Master (Multiple Banks)
            </h2>
            <p className="text-[11px] text-slate-400">
              Active Company: <strong className="text-slate-200">{company.name}</strong> ({bankAccounts.length} Banks configured)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Quick Company Switcher */}
          <select
            value={company.id}
            onChange={(e) => switchCompany(e.target.value)}
            className="bg-slate-800 border border-slate-600 rounded px-2.5 py-1.5 text-amber-300 font-bold focus:outline-none"
            title="Switch company to manage its banks"
          >
            {companiesList.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <button
            onClick={openCreateModal}
            className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded flex items-center gap-1.5 shadow"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Bank Account</span>
          </button>
        </div>
      </div>

      {/* Info Pill */}
      <div className="mb-3 p-3 bg-slate-800/60 border border-slate-700 rounded text-slate-300 text-xs flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>
            Every bank added here is automatically linked to your Chart of Accounts under{' '}
            <strong className="text-amber-300">Bank Accounts</strong> and can be selected on Sales Bills, Payments, and Receipts.
          </span>
        </div>
        <span className="text-[10px] text-slate-400">
          Default Bank will print on GST Tax Invoices.
        </span>
      </div>

      {/* Cards of Configured Bank Accounts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {bankAccounts.length === 0 ? (
          <div className="md:col-span-2 p-8 text-center bg-slate-900 border border-slate-700 rounded">
            <Landmark className="w-8 h-8 text-slate-500 mx-auto mb-2" />
            <p className="text-slate-400">No bank accounts configured for {company.name} yet.</p>
            <button
              onClick={openCreateModal}
              className="mt-3 px-4 py-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded text-xs"
            >
              Add First Bank Account
            </button>
          </div>
        ) : (
          bankAccounts.map((bank) => {
            // Find current balance from enriched ledgers if linked
            const matchedLedger = enrichedLedgers.find(
              (l) => l.id === bank.ledgerId || l.bankDetails?.accountNo === bank.accountNumber
            );
            const curBal = matchedLedger?.currentBalance ?? bank.openingBalance;
            const curType = matchedLedger?.currentBalanceType ?? bank.openingBalanceType;

            return (
              <div
                key={bank.id}
                className={`p-4 rounded-lg border shadow-xl relative flex flex-col justify-between transition ${
                  bank.isDefault
                    ? 'bg-slate-900 border-amber-500/80 shadow-amber-950/20'
                    : 'bg-slate-900 border-slate-700 hover:border-slate-500'
                }`}
              >
                <div>
                  {/* Top Bar of Card */}
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex items-center gap-2">
                      <div className="p-2 bg-slate-800 rounded border border-slate-700 text-amber-400">
                        <Landmark className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-bold text-sm text-slate-100 flex items-center gap-2">
                          <span>{bank.bankName}</span>
                          {bank.isDefault && (
                            <span className="text-[10px] bg-amber-500/20 text-amber-300 border border-amber-500/40 px-1.5 py-0.5 rounded font-bold flex items-center gap-1">
                              <Star className="w-2.5 h-2.5 fill-amber-400" /> Default Invoice Bank
                            </span>
                          )}
                        </h3>
                        <span className="text-[11px] text-slate-400 font-medium">
                          {bank.accountType} Account • {bank.branchName || 'Main Branch'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => openEditModal(bank)}
                        className="p-1.5 rounded text-slate-400 hover:text-amber-300 hover:bg-slate-800"
                        title="Edit Bank Account"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteBank(bank.id, bank.bankName)}
                        className="p-1.5 rounded text-slate-400 hover:text-red-400 hover:bg-slate-800"
                        title="Delete Bank Account"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Bank Details Grid */}
                  <div className="grid grid-cols-2 gap-2 text-xs bg-slate-800/40 p-2.5 rounded border border-slate-700/80 my-3 font-mono">
                    <div>
                      <span className="text-slate-500 block text-[10px] font-sans">Account No:</span>
                      <span className="font-bold text-slate-200">{bank.accountNumber}</span>
                    </div>

                    <div>
                      <span className="text-slate-500 block text-[10px] font-sans">IFSC Code:</span>
                      <span className="font-bold text-slate-200">{bank.ifscCode}</span>
                    </div>

                    <div>
                      <span className="text-slate-500 block text-[10px] font-sans">A/c Holder:</span>
                      <span className="font-medium text-slate-300 font-sans truncate block">
                        {bank.accountHolderName}
                      </span>
                    </div>

                    <div>
                      <span className="text-slate-500 block text-[10px] font-sans">UPI ID:</span>
                      <span className="font-semibold text-emerald-400">
                        {bank.upiId || '—'}
                      </span>
                    </div>
                  </div>

                  {/* Balance Status */}
                  <div className="flex justify-between items-center py-1 text-xs">
                    <span className="text-slate-400">Current Ledger Balance:</span>
                    <span className="font-mono font-bold text-sm text-emerald-400">
                      ₹{curBal.toLocaleString('en-IN', { minimumFractionDigits: 2 })} {curType}
                    </span>
                  </div>
                </div>

                {/* Footer of Card */}
                <div className="pt-3 border-t border-slate-800 flex justify-between items-center">
                  <span className="text-[10px] text-slate-500">
                    Opening: ₹{bank.openingBalance.toLocaleString('en-IN')} {bank.openingBalanceType}
                  </span>

                  {!bank.isDefault ? (
                    <button
                      onClick={() => setDefaultBankAccount(bank.id)}
                      className="text-[11px] text-amber-400 hover:text-amber-300 hover:underline font-semibold flex items-center gap-1"
                    >
                      <Star className="w-3 h-3" /> Make Default for Invoices
                    </button>
                  ) : (
                    <span className="text-[10px] text-emerald-400 font-semibold flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" /> Prints on Sales Invoices
                    </span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Add / Edit Bank Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-3 overflow-y-auto">
          <div
            className={`w-full max-w-xl rounded-lg shadow-2xl border flex flex-col font-sans my-6 ${
              isClassic
                ? 'bg-emerald-950 border-emerald-700 text-amber-100'
                : 'bg-slate-900 border-slate-700 text-slate-100'
            }`}
          >
            <div className="flex justify-between items-center px-4 py-2.5 border-b border-slate-700 bg-slate-800">
              <div className="flex items-center gap-2">
                <Landmark className="w-4 h-4 text-amber-400" />
                <h3 className="font-bold text-sm text-amber-300">
                  {bankToEdit ? 'Alter Bank Account' : 'Add Bank Account to Company'}
                </h3>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveBank} className="p-4 space-y-3 text-xs overflow-y-auto max-h-[80vh]">
              <div>
                <label className="block text-slate-400 mb-0.5">
                  Bank Name (e.g. HDFC Bank, SBI, ICICI Bank): <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  placeholder="e.g. HDFC Bank Ltd"
                  className="w-full bg-slate-800 border border-slate-600 rounded px-2.5 py-1.5 text-amber-300 font-semibold focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 mb-0.5">
                    Account Number: <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={accountNumber}
                    onChange={(e) => setAccountNumber(e.target.value)}
                    placeholder="e.g. 50200012345678"
                    className="w-full bg-slate-800 border border-slate-600 rounded px-2.5 py-1.5 font-mono text-slate-100 font-bold focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 mb-0.5">
                    IFSC Code: <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={ifscCode}
                    onChange={(e) => setIfscCode(e.target.value)}
                    placeholder="e.g. HDFC0001234"
                    className="w-full bg-slate-800 border border-slate-600 rounded px-2.5 py-1.5 font-mono text-slate-100 font-bold uppercase focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 mb-0.5">Branch Name:</label>
                  <input
                    type="text"
                    value={branchName}
                    onChange={(e) => setBranchName(e.target.value)}
                    placeholder="e.g. Banjara Hills Branch, Hyderabad"
                    className="w-full bg-slate-800 border border-slate-600 rounded px-2.5 py-1.5 text-slate-200 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 mb-0.5">Account Type:</label>
                  <select
                    value={accountType}
                    onChange={(e) => setAccountType(e.target.value as any)}
                    className="w-full bg-slate-800 border border-slate-600 rounded px-2.5 py-1.5 text-slate-200 focus:outline-none"
                  >
                    <option value="Current">Current Account</option>
                    <option value="Savings">Savings Account</option>
                    <option value="Overdraft">Bank OD (Overdraft)</option>
                    <option value="Cash Credit">Cash Credit (CC)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 mb-0.5">Account Holder Name:</label>
                  <input
                    type="text"
                    value={accountHolderName}
                    onChange={(e) => setAccountHolderName(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-600 rounded px-2.5 py-1.5 text-slate-200 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 mb-0.5">UPI ID (for QR / Instant Pay):</label>
                  <input
                    type="text"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="e.g. company@hdfcbank"
                    className="w-full bg-slate-800 border border-slate-600 rounded px-2.5 py-1.5 font-mono text-emerald-400 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 bg-slate-800/40 p-2.5 rounded border border-slate-700">
                <div className="col-span-2">
                  <label className="block text-slate-400 mb-0.5">Opening Balance (₹):</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={openingBalance || ''}
                    onChange={(e) => setOpeningBalance(parseFloat(e.target.value) || 0)}
                    placeholder="0.00"
                    className="w-full bg-slate-900 border border-slate-600 rounded px-2.5 py-1 font-mono text-right text-slate-100 font-bold focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 mb-0.5">Dr / Cr:</label>
                  <select
                    value={openingBalanceType}
                    onChange={(e) => setOpeningBalanceType(e.target.value as DrCr)}
                    className="w-full bg-slate-900 border border-slate-600 rounded px-2 py-1 font-bold text-amber-300 focus:outline-none"
                  >
                    <option value="Dr">Dr (Asset / In Hand)</option>
                    <option value="Cr">Cr (Overdraft / Liability)</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="isDefCheck"
                  checked={isDefault}
                  onChange={(e) => setIsDefault(e.target.checked)}
                  className="rounded bg-slate-800 border-slate-600 text-amber-500 focus:ring-0"
                />
                <label htmlFor="isDefCheck" className="text-slate-300 font-medium cursor-pointer">
                  Set as <strong>Default Bank</strong> for Sales Invoices / Tax Bills of {company.name}
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-700">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-1.5 rounded bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold flex items-center gap-1.5 shadow"
                >
                  <CheckCircle className="w-4 h-4" />
                  <span>{bankToEdit ? 'Save Changes' : 'Add Bank Account'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
