import React, { useState } from 'react';
import { useAccounting } from '../../context/AccountingContext';
import { Company } from '../../types/accounting';
import {
  Building2,
  Plus,
  Edit,
  Trash2,
  CheckCircle,
  ArrowLeft,
  Calendar,
  Layers,
  FileText,
  Search,
  Landmark,
} from 'lucide-react';

export const CompanyManagementScreen: React.FC = () => {
  const {
    company,
    companiesStore,
    companiesList,
    activeCompanyId,
    switchCompany,
    createCompany,
    deleteCompany,
    updateCompany,
    setActiveScreen,
  } = useAccounting();

  const isClassic = company.theme === 'classic';

  const [activeTab, setActiveTab] = useState<'select' | 'create' | 'alter'>('select');
  const [searchTerm, setSearchTerm] = useState('');

  // Create Form State
  const [newCompName, setNewCompName] = useState('');
  const [newMailingName, setNewMailingName] = useState('');
  const [newAddress, setNewAddress] = useState('');
  const [newState, setNewState] = useState('Telangana');
  const [newCountry, setNewCountry] = useState('India');
  const [newPinCode, setNewPinCode] = useState('');
  const [newTelephone, setNewTelephone] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPan, setNewPan] = useState('');
  const [newGstin, setNewGstin] = useState('');
  const [newFyFrom, setNewFyFrom] = useState('2024-04-01');

  // Alter Form State
  const [alterName, setAlterName] = useState(company.name);
  const [alterAddress, setAlterAddress] = useState(company.address);
  const [alterState, setAlterState] = useState(company.state);
  const [alterPin, setAlterPin] = useState(company.pinCode);
  const [alterPhone, setAlterPhone] = useState(company.telephone);
  const [alterEmail, setAlterEmail] = useState(company.email);
  const [alterPan, setAlterPan] = useState(company.pan);
  const [alterGstin, setAlterGstin] = useState(company.gstin);
  const [alterFyFrom, setAlterFyFrom] = useState(company.financialYearFrom);

  const handleCreateCompanySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCompName.trim()) {
      alert('Please enter Company Name');
      return;
    }

    const created = createCompany(
      {
        name: newCompName.trim().toUpperCase(),
        mailingName: newMailingName.trim() || newCompName.trim(),
        address: newAddress.trim(),
        state: newState.trim(),
        country: newCountry.trim(),
        pinCode: newPinCode.trim(),
        telephone: newTelephone.trim(),
        email: newEmail.trim(),
        currencySymbol: '₹',
        formalName: 'INR',
        financialYearFrom: newFyFrom,
        booksBeginningFrom: newFyFrom,
        pan: newPan.trim().toUpperCase(),
        gstin: newGstin.trim().toUpperCase(),
        theme: 'prime',
      }
    );

    alert(`Company "${created.name}" created and loaded successfully with a clean slate!`);
    setActiveTab('select');
  };

  const handleAlterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateCompany({
      name: alterName.trim().toUpperCase(),
      address: alterAddress.trim(),
      state: alterState.trim(),
      pinCode: alterPin.trim(),
      telephone: alterPhone.trim(),
      email: alterEmail.trim(),
      pan: alterPan.trim().toUpperCase(),
      gstin: alterGstin.trim().toUpperCase(),
      financialYearFrom: alterFyFrom,
    });
    alert('Company details updated successfully!');
    setActiveTab('select');
  };

  const handleDelete = (id: string, name: string) => {
    if (window.confirm(`Warning: Are you sure you want to delete company "${name}" and all its accounting books?`)) {
      const ok = deleteCompany(id);
      if (ok) {
        alert(`Company "${name}" deleted.`);
      }
    }
  };

  const filteredCompanies = companiesList.filter(
    (c) =>
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.gstin.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.state.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex-1 p-3 md:p-6 flex flex-col max-w-5xl mx-auto w-full select-none text-xs">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4 bg-slate-900 border border-slate-700 p-3 rounded shadow-sm">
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
              <Building2 className="w-4 h-4 text-amber-400" />
              Company Info & Multi-Company Manager (F3)
            </h2>
            <p className="text-[11px] text-slate-400">
              Active Company: <strong className="text-emerald-400">{company.name}</strong>
            </p>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setActiveTab('select')}
            className={`px-3 py-1.5 rounded font-bold border transition ${
              activeTab === 'select'
                ? 'bg-blue-600 text-white border-blue-400 shadow'
                : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white'
            }`}
          >
            Select Company (F1)
          </button>

          <button
            onClick={() => setActiveTab('create')}
            className={`px-3 py-1.5 rounded font-bold border transition flex items-center gap-1 ${
              activeTab === 'create'
                ? 'bg-amber-500 text-slate-950 border-amber-400 shadow'
                : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white'
            }`}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create Company</span>
          </button>

          <button
            onClick={() => {
              setAlterName(company.name);
              setAlterAddress(company.address);
              setAlterState(company.state);
              setAlterPin(company.pinCode);
              setAlterPhone(company.telephone);
              setAlterEmail(company.email);
              setAlterPan(company.pan);
              setAlterGstin(company.gstin);
              setAlterFyFrom(company.financialYearFrom);
              setActiveTab('alter');
            }}
            className={`px-3 py-1.5 rounded font-bold border transition flex items-center gap-1 ${
              activeTab === 'alter'
                ? 'bg-purple-600 text-white border-purple-400 shadow'
                : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white'
            }`}
          >
            <Edit className="w-3.5 h-3.5" />
            <span>Alter Company</span>
          </button>

          <button
            onClick={() => setActiveScreen('bank-accounts')}
            className="px-3 py-1.5 rounded font-bold border transition flex items-center gap-1 bg-emerald-700 hover:bg-emerald-600 text-white border-emerald-500 shadow"
            title="Configure Multiple Banks for Company"
          >
            <Landmark className="w-3.5 h-3.5" />
            <span>Manage Banks</span>
          </button>
        </div>
      </div>

      {/* Main Body */}
      <div
        className={`flex-1 border-2 rounded shadow-2xl p-5 ${
          isClassic
            ? 'bg-emerald-950/95 border-emerald-700 text-amber-100'
            : 'bg-slate-900 border-slate-700 text-slate-100'
        }`}
      >
        {/* TAB 1: SELECT COMPANY */}
        {activeTab === 'select' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-slate-700">
              <span className="font-bold text-slate-300 uppercase tracking-wide text-xs">
                List of Companies ({companiesList.length})
              </span>
              <div className="flex items-center space-x-2 bg-slate-800 px-2.5 py-1 rounded border border-slate-700">
                <Search className="w-3.5 h-3.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Filter company..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="bg-transparent text-slate-200 placeholder-slate-500 focus:outline-none w-48 text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3">
              {filteredCompanies.map((c) => {
                const dataset = companiesStore[c.id];
                const vchCount = dataset?.vouchers.length || 0;
                const ledCount = dataset?.ledgers.length || 0;
                const isActive = c.id === activeCompanyId;

                return (
                  <div
                    key={c.id}
                    className={`p-4 rounded border-2 transition flex flex-col md:flex-row justify-between items-start md:items-center gap-3 cursor-pointer ${
                      isActive
                        ? 'bg-slate-800/90 border-emerald-500 shadow-md ring-1 ring-emerald-500/50'
                        : 'bg-slate-800/40 border-slate-700 hover:border-slate-500 hover:bg-slate-800/70'
                    }`}
                    onClick={() => switchCompany(c.id)}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-base text-amber-300">{c.name}</span>
                        {isActive && (
                          <span className="bg-emerald-950 text-emerald-400 border border-emerald-700 px-2 py-0.5 rounded text-[10px] font-black uppercase">
                            Active Company
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-400">{c.address}, {c.state}</div>
                      <div className="flex flex-wrap gap-4 text-[11px] text-slate-300 pt-1">
                        <span>GSTIN: <strong className="text-emerald-400 font-mono">{c.gstin}</strong></span>
                        <span>PAN: <strong className="font-mono">{c.pan}</strong></span>
                        <span>FY: <strong className="font-mono">{c.financialYearFrom} to {parseInt(c.financialYearFrom.slice(0, 4)) + 1}-03-31</strong></span>
                      </div>
                    </div>

                    <div className="flex items-center space-x-4 self-end md:self-center">
                      <div className="text-right text-[11px] text-slate-400">
                        <div>Vouchers: <strong className="text-slate-200 font-mono">{vchCount}</strong></div>
                        <div>Ledgers: <strong className="text-slate-200 font-mono">{ledCount}</strong></div>
                      </div>

                      <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => switchCompany(c.id)}
                          className={`px-3 py-1.5 rounded font-bold text-xs ${
                            isActive
                              ? 'bg-emerald-600 text-white cursor-default'
                              : 'bg-blue-600 hover:bg-blue-500 text-white shadow'
                          }`}
                        >
                          {isActive ? 'Current' : 'Select'}
                        </button>

                        {companiesList.length > 1 && (
                          <button
                            onClick={() => handleDelete(c.id, c.name)}
                            className="p-1.5 text-slate-500 hover:text-red-400 rounded hover:bg-slate-700"
                            title="Delete Company"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 2: CREATE COMPANY */}
        {activeTab === 'create' && (
          <form onSubmit={handleCreateCompanySubmit} className="space-y-4 text-xs">
            <div className="border-b border-slate-700 pb-2 flex justify-between items-center">
              <h3 className="font-bold text-sm uppercase text-amber-400">
                Company Creation (Master Setup)
              </h3>
              <span className="text-slate-400">Creates an independent set of accounting books</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 bg-slate-800/60 p-4 rounded border border-slate-700">
              <div className="md:col-span-2">
                <label className="block text-slate-300 font-semibold mb-1">
                  Company Directory / Trade Name <span className="text-red-400">*</span>:
                </label>
                <input
                  type="text"
                  required
                  value={newCompName}
                  onChange={(e) => {
                    setNewCompName(e.target.value);
                    if (!newMailingName) setNewMailingName(e.target.value);
                  }}
                  placeholder="e.g. VAMSI GLOBAL ENTERPRISES PVT LTD"
                  className="w-full bg-slate-900 border border-slate-600 rounded px-2.5 py-1.5 text-slate-100 font-bold focus:border-amber-400 focus:outline-none"
                  autoFocus
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-slate-300 mb-1">Mailing Name:</label>
                <input
                  type="text"
                  value={newMailingName}
                  onChange={(e) => setNewMailingName(e.target.value)}
                  placeholder="Mailing name printed on invoices"
                  className="w-full bg-slate-900 border border-slate-600 rounded px-2.5 py-1.5 text-slate-100 focus:border-amber-400 focus:outline-none"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-slate-300 mb-1">Address:</label>
                <textarea
                  rows={2}
                  value={newAddress}
                  onChange={(e) => setNewAddress(e.target.value)}
                  placeholder="Office premises, street, locality..."
                  className="w-full bg-slate-900 border border-slate-600 rounded px-2.5 py-1.5 text-slate-100 resize-none focus:border-amber-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1">State / Province:</label>
                <input
                  type="text"
                  value={newState}
                  onChange={(e) => setNewState(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-600 rounded px-2.5 py-1.5 text-slate-100 focus:border-amber-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1">PIN Code:</label>
                <input
                  type="text"
                  value={newPinCode}
                  onChange={(e) => setNewPinCode(e.target.value)}
                  placeholder="e.g. 500001"
                  className="w-full bg-slate-900 border border-slate-600 rounded px-2.5 py-1.5 text-slate-100 focus:border-amber-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1">GSTIN / UIN:</label>
                <input
                  type="text"
                  maxLength={15}
                  value={newGstin}
                  onChange={(e) => setNewGstin(e.target.value)}
                  placeholder="36ABCDE1234F1Z5"
                  className="w-full bg-slate-900 border border-slate-600 rounded px-2.5 py-1.5 font-mono uppercase text-emerald-400 font-bold focus:border-amber-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1">PAN / IT No:</label>
                <input
                  type="text"
                  maxLength={10}
                  value={newPan}
                  onChange={(e) => setNewPan(e.target.value)}
                  placeholder="ABCDE1234F"
                  className="w-full bg-slate-900 border border-slate-600 rounded px-2.5 py-1.5 font-mono uppercase text-slate-100 focus:border-amber-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1">Financial Year Beginning From:</label>
                <input
                  type="date"
                  value={newFyFrom}
                  onChange={(e) => setNewFyFrom(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-600 rounded px-2.5 py-1.5 font-mono text-slate-100 focus:border-amber-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1">Contact Phone:</label>
                <input
                  type="text"
                  value={newTelephone}
                  onChange={(e) => setNewTelephone(e.target.value)}
                  placeholder="+91 ..."
                  className="w-full bg-slate-900 border border-slate-600 rounded px-2.5 py-1.5 text-slate-100 focus:border-amber-400 focus:outline-none"
                />
              </div>
            </div>

            <div className="bg-slate-800/40 p-3 rounded border border-slate-700 flex items-center justify-between text-slate-300">
              <span className="flex items-center gap-1.5 text-emerald-400 font-semibold">
                <CheckCircle className="w-4 h-4 text-emerald-400" />
                Clean Company Slate: 0 demo vouchers, 0 demo stock items, 0 demo banks.
              </span>
              <span className="text-slate-400 text-[11px]">Ready for your actual business entries</span>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setActiveTab('select')}
                className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded border border-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded shadow flex items-center gap-1.5"
              >
                <CheckCircle className="w-4 h-4" /> Create & Open Company
              </button>
            </div>
          </form>
        )}

        {/* TAB 3: ALTER COMPANY */}
        {activeTab === 'alter' && (
          <form onSubmit={handleAlterSubmit} className="space-y-4 text-xs">
            <div className="border-b border-slate-700 pb-2 flex justify-between items-center">
              <h3 className="font-bold text-sm uppercase text-purple-400">
                Company Alteration ({company.name})
              </h3>
              <span className="text-slate-400">Modify active company profile</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 bg-slate-800/60 p-4 rounded border border-slate-700">
              <div className="md:col-span-2">
                <label className="block text-slate-300 font-semibold mb-1">Company Name:</label>
                <input
                  type="text"
                  required
                  value={alterName}
                  onChange={(e) => setAlterName(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-600 rounded px-2.5 py-1.5 text-slate-100 font-bold focus:border-purple-400 focus:outline-none"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-slate-300 mb-1">Address:</label>
                <textarea
                  rows={2}
                  value={alterAddress}
                  onChange={(e) => setAlterAddress(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-600 rounded px-2.5 py-1.5 text-slate-100 resize-none focus:border-purple-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1">State:</label>
                <input
                  type="text"
                  value={alterState}
                  onChange={(e) => setAlterState(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-600 rounded px-2.5 py-1.5 text-slate-100 focus:border-purple-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1">PIN Code:</label>
                <input
                  type="text"
                  value={alterPin}
                  onChange={(e) => setAlterPin(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-600 rounded px-2.5 py-1.5 text-slate-100 focus:border-purple-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1">GSTIN / UIN:</label>
                <input
                  type="text"
                  maxLength={15}
                  value={alterGstin}
                  onChange={(e) => setAlterGstin(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-600 rounded px-2.5 py-1.5 font-mono uppercase text-emerald-400 font-bold focus:border-purple-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1">PAN / IT No:</label>
                <input
                  type="text"
                  maxLength={10}
                  value={alterPan}
                  onChange={(e) => setAlterPan(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-600 rounded px-2.5 py-1.5 font-mono uppercase text-slate-100 focus:border-purple-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1">Financial Year Beginning From:</label>
                <input
                  type="date"
                  value={alterFyFrom}
                  onChange={(e) => setAlterFyFrom(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-600 rounded px-2.5 py-1.5 font-mono text-slate-100 focus:border-purple-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1">Contact Phone:</label>
                <input
                  type="text"
                  value={alterPhone}
                  onChange={(e) => setAlterPhone(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-600 rounded px-2.5 py-1.5 text-slate-100 focus:border-purple-400 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setActiveTab('select')}
                className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded border border-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-1.5 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded shadow flex items-center gap-1.5"
              >
                <CheckCircle className="w-4 h-4" /> Save Changes
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
