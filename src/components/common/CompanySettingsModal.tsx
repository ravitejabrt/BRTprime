import React, { useState } from 'react';
import { useAccounting } from '../../context/AccountingContext';
import {
  Building2,
  Download,
  Upload,
  RotateCcw,
  Trash2,
  CheckCircle,
  X,
  FileSpreadsheet,
} from 'lucide-react';

interface CompanySettingsModalProps {
  onClose: () => void;
}

export const CompanySettingsModal: React.FC<CompanySettingsModalProps> = ({ onClose }) => {
  const {
    company,
    updateCompany,
    resetToSampleData,
    clearAllData,
    exportDataAsJSON,
    importDataFromJSON,
  } = useAccounting();

  const [name, setName] = useState(company.name);
  const [address, setAddress] = useState(company.address);
  const [state, setState] = useState(company.state);
  const [pinCode, setPinCode] = useState(company.pinCode);
  const [telephone, setTelephone] = useState(company.telephone);
  const [email, setEmail] = useState(company.email);
  const [pan, setPan] = useState(company.pan);
  const [gstin, setGstin] = useState(company.gstin);
  const [financialYearFrom, setFinancialYearFrom] = useState(company.financialYearFrom);

  const [importText, setImportText] = useState('');
  const [showImportBox, setShowImportBox] = useState(false);

  const handleSaveCompany = (e: React.FormEvent) => {
    e.preventDefault();
    updateCompany({
      name,
      address,
      state,
      pinCode,
      telephone,
      email,
      pan: pan.toUpperCase(),
      gstin: gstin.toUpperCase(),
      financialYearFrom,
    });
    alert('Company details updated successfully!');
    onClose();
  };

  const handleDownloadBackup = () => {
    const dataStr = exportDataAsJSON();
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `BRT_Prime_Accounting_Backup_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleImportSubmit = () => {
    if (!importText.trim()) return;
    const success = importDataFromJSON(importText);
    if (success) {
      alert('Data imported successfully!');
      onClose();
    } else {
      alert('Invalid JSON backup file structure.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border-2 border-slate-600 rounded-lg shadow-2xl w-full max-w-2xl p-5 text-slate-100 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center border-b border-slate-700 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <Building2 className="w-5 h-5 text-amber-400" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-amber-400">
              Company Configuration & Data Management (F3)
            </h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSaveCompany} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 bg-slate-800/60 p-3 rounded border border-slate-700">
            <div className="md:col-span-2">
              <label className="block text-slate-300 font-semibold mb-1">Company Name:</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-900 border border-slate-600 rounded px-2.5 py-1.5 text-slate-100 font-bold focus:border-amber-400 focus:outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-slate-300 mb-1">Registered Address:</label>
              <textarea
                rows={2}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full bg-slate-900 border border-slate-600 rounded px-2.5 py-1.5 text-slate-100 resize-none focus:border-amber-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-slate-300 mb-1">State / Province:</label>
              <input
                type="text"
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="w-full bg-slate-900 border border-slate-600 rounded px-2.5 py-1.5 text-slate-100 focus:border-amber-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-slate-300 mb-1">PIN Code:</label>
              <input
                type="text"
                value={pinCode}
                onChange={(e) => setPinCode(e.target.value)}
                className="w-full bg-slate-900 border border-slate-600 rounded px-2.5 py-1.5 text-slate-100 focus:border-amber-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-slate-300 mb-1">GSTIN / UIN:</label>
              <input
                type="text"
                maxLength={15}
                value={gstin}
                onChange={(e) => setGstin(e.target.value)}
                className="w-full bg-slate-900 border border-slate-600 rounded px-2.5 py-1.5 font-mono uppercase text-emerald-400 font-bold focus:border-amber-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-slate-300 mb-1">PAN / IT No:</label>
              <input
                type="text"
                maxLength={10}
                value={pan}
                onChange={(e) => setPan(e.target.value)}
                className="w-full bg-slate-900 border border-slate-600 rounded px-2.5 py-1.5 font-mono uppercase text-slate-100 focus:border-amber-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-slate-300 mb-1">Financial Year Beginning From:</label>
              <input
                type="date"
                value={financialYearFrom}
                onChange={(e) => setFinancialYearFrom(e.target.value)}
                className="w-full bg-slate-900 border border-slate-600 rounded px-2.5 py-1.5 font-mono text-slate-100 focus:border-amber-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-slate-300 mb-1">Contact Phone:</label>
              <input
                type="text"
                value={telephone}
                onChange={(e) => setTelephone(e.target.value)}
                className="w-full bg-slate-900 border border-slate-600 rounded px-2.5 py-1.5 text-slate-100 focus:border-amber-400 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded border border-slate-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded shadow flex items-center gap-1.5"
            >
              <CheckCircle className="w-4 h-4" /> Save Company Details
            </button>
          </div>
        </form>

        {/* Backup, Restore & Reset Section */}
        <div className="mt-6 pt-4 border-t border-slate-700 space-y-3 text-xs">
          <h4 className="font-bold text-slate-300 uppercase tracking-wider text-[11px] text-cyan-400">
            Database Backup & Reset Tools
          </h4>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
            <button
              onClick={handleDownloadBackup}
              className="p-2.5 bg-slate-800 hover:bg-slate-700 rounded border border-slate-600 text-left flex items-center gap-2 group"
            >
              <Download className="w-4 h-4 text-cyan-400 group-hover:scale-110 transition" />
              <div>
                <div className="font-bold text-slate-200">Export Backup (JSON)</div>
                <div className="text-[10px] text-slate-400">Save complete books to disk</div>
              </div>
            </button>

            <button
              onClick={() => setShowImportBox(!showImportBox)}
              className="p-2.5 bg-slate-800 hover:bg-slate-700 rounded border border-slate-600 text-left flex items-center gap-2 group"
            >
              <Upload className="w-4 h-4 text-emerald-400 group-hover:scale-110 transition" />
              <div>
                <div className="font-bold text-slate-200">Import Backup</div>
                <div className="text-[10px] text-slate-400">Restore from JSON backup</div>
              </div>
            </button>

            <button
              onClick={() => {
                if (window.confirm('Clear all vouchers and reset company to clean slate?')) {
                  clearAllData();
                  alert('Company reset to clean slate successfully!');
                  onClose();
                }
              }}
              className="p-2.5 bg-slate-800 hover:bg-slate-700 rounded border border-slate-600 text-left flex items-center gap-2 group"
            >
              <RotateCcw className="w-4 h-4 text-amber-400 group-hover:scale-110 transition" />
              <div>
                <div className="font-bold text-slate-200">Clear All Vouchers</div>
                <div className="text-[10px] text-slate-400">Reset to clean slate (0 entries)</div>
              </div>
            </button>
          </div>

          {showImportBox && (
            <div className="bg-slate-950 p-3 rounded border border-cyan-500/50 space-y-2">
              <label className="block text-slate-300 font-semibold">
                Paste JSON Backup Content:
              </label>
              <textarea
                rows={4}
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
                placeholder="Paste JSON text here..."
                className="w-full bg-slate-900 border border-slate-700 rounded p-2 font-mono text-[11px] text-slate-200"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowImportBox(false)}
                  className="px-3 py-1 bg-slate-800 rounded text-slate-400"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleImportSubmit}
                  className="px-4 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded"
                >
                  Restore Now
                </button>
              </div>
            </div>
          )}

          <div className="pt-2">
            <button
              onClick={() => {
                if (window.confirm('Warning: This will delete all vouchers and custom ledgers. Continue?')) {
                  clearAllData();
                  alert('Books cleared!');
                  onClose();
                }
              }}
              className="text-red-400 hover:text-red-300 flex items-center gap-1.5 text-[11px]"
            >
              <Trash2 className="w-3.5 h-3.5" /> Clear All Transactions (Start Blank Company)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
