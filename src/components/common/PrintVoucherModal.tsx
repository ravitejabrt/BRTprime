import React, { useMemo } from 'react';
import { Voucher, Company, CompanyBankAccount } from '../../types/accounting';
import { numberToWordsIndian } from '../../utils/numberToWords';
import { Printer, X } from 'lucide-react';

interface PrintVoucherModalProps {
  voucher: Voucher;
  company: Company;
  bankAccounts?: CompanyBankAccount[];
  onClose: () => void;
}

export const PrintVoucherModal: React.FC<PrintVoucherModalProps> = ({
  voucher,
  company,
  bankAccounts = [],
  onClose,
}) => {
  const getVoucherTitle = () => {
    switch (voucher.voucherType) {
      case 'Contra':
        return 'CONTRA VOUCHER';
      case 'Payment':
        return 'PAYMENT VOUCHER';
      case 'Receipt':
        return 'RECEIPT VOUCHER';
      case 'Journal':
        return 'JOURNAL VOUCHER';
      case 'Sales':
        return 'TAX INVOICE (SALES)';
      case 'Purchase':
        return 'PURCHASE VOUCHER / BILL';
      case 'DebitNote':
        return 'DEBIT NOTE';
      case 'CreditNote':
        return 'CREDIT NOTE';
      default:
        return 'ACCOUNTING VOUCHER';
    }
  };

  const amountInWords = numberToWordsIndian(voucher.totalAmount);

  const selectedBank =
    bankAccounts.find((b) => b.id === voucher.selectedBankId) ||
    bankAccounts.find((b) => b.isDefault) ||
    bankAccounts[0];

  const hasItemLines = voucher.itemLines && voucher.itemLines.length > 0;

  // Extract tax and ledger lines
  const taxAndLedgerLines = voucher.lines.filter((l) => {
    // In item invoice, party line is header; main sales/purchase is item total
    return l.id !== 'inv_line_party' && l.id !== 'inv_line_sales_purch';
  });

  // Sort lines: Payment puts Debit ('By') first; Receipt puts Credit ('To') first
  const sortedLines = useMemo(() => {
    if (!voucher.lines) return [];
    if (voucher.voucherType === 'Payment') {
      return [...voucher.lines].sort((a, b) => (a.type === 'By' ? -1 : 1));
    }
    if (voucher.voucherType === 'Receipt') {
      return [...voucher.lines].sort((a, b) => (a.type === 'To' ? -1 : 1));
    }
    return voucher.lines;
  }, [voucher.lines, voucher.voucherType]);

  const goodsSubtotal = hasItemLines
    ? voucher.itemLines!.reduce((sum, item) => sum + (Number(item.amount) || 0), 0)
    : 0;

  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white text-slate-900 rounded-lg shadow-2xl w-full max-w-3xl p-6 my-8 font-sans border border-slate-300">
        {/* Action Bar (Not printed) */}
        <div className="flex justify-between items-center mb-4 pb-3 border-b border-slate-200 print:hidden">
          <div className="text-xs text-slate-500 font-medium">
            Print Preview - Press Ctrl+P or click Print
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => window.print()}
              className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded flex items-center gap-1.5 shadow"
            >
              <Printer className="w-3.5 h-3.5" /> Print Voucher
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-600 rounded"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Area */}
        <div className="p-4 border-2 border-slate-800 rounded">
          {/* Header */}
          <div className="text-center border-b-2 border-slate-800 pb-3 mb-3">
            <h1 className="text-xl font-bold uppercase tracking-wider text-slate-900">
              {company.name}
            </h1>
            <p className="text-xs text-slate-600">{company.address}, {company.state} - {company.pinCode}</p>
            <div className="text-[11px] text-slate-600 mt-1 flex justify-center gap-4">
              <span><strong>GSTIN:</strong> {company.gstin}</span>
              <span><strong>PAN:</strong> {company.pan}</span>
              <span><strong>Phone:</strong> {company.telephone}</span>
            </div>
          </div>

          {/* Voucher Title & Number Bar */}
          <div className="flex justify-between items-center bg-slate-100 px-3 py-1.5 border border-slate-300 font-bold text-xs uppercase mb-3">
            <span className="text-slate-800 font-extrabold text-sm">{getVoucherTitle()}</span>
            <div className="flex gap-4">
              <span>Voucher No: <strong className="font-mono">{voucher.voucherNumber}</strong></span>
              <span>Date: <strong className="font-mono">{voucher.date}</strong></span>
            </div>
          </div>

          {voucher.referenceNo && (
            <div className="text-xs text-slate-700 mb-2 px-1">
              <span>Ref / Invoice No: <strong>{voucher.referenceNo}</strong></span>
              {voucher.referenceDate && <span className="ml-4">Ref Date: <strong>{voucher.referenceDate}</strong></span>}
            </div>
          )}

          {voucher.buyerDetails && (
            <div className="bg-slate-50 p-2 border border-slate-200 rounded text-xs mb-3">
              <span className="font-bold text-slate-800">Buyer / Consignee:</span>
              <div>{voucher.buyerDetails.buyerName}</div>
              <div>{voucher.buyerDetails.address}</div>
              <div>GSTIN: {voucher.buyerDetails.gstin} | State: {voucher.buyerDetails.state}</div>
            </div>
          )}

          {/* Entries Table: If has Item Lines, show full GST Itemized Invoice Table */}
          {hasItemLines ? (
            <table className="w-full text-xs text-left border-collapse border border-slate-300 mb-3">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-300 font-bold">
                  <th className="py-1.5 px-2 border-r border-slate-300 w-8 text-center">#</th>
                  <th className="py-1.5 px-2 border-r border-slate-300">Description of Goods / Stock Item</th>
                  <th className="py-1.5 px-2 border-r border-slate-300 w-20 text-center">HSN/SAC</th>
                  <th className="py-1.5 px-2 border-r border-slate-300 w-20 text-right">Quantity</th>
                  <th className="py-1.5 px-2 border-r border-slate-300 w-24 text-right">Rate (₹)</th>
                  <th className="py-1.5 px-2 border-r border-slate-300 w-16 text-right">Disc %</th>
                  <th className="py-1.5 px-2 w-28 text-right">Amount (₹)</th>
                </tr>
              </thead>
              <tbody>
                {voucher.itemLines!.map((item, idx) => (
                  <tr key={item.id || idx} className="border-b border-slate-200">
                    <td className="py-1.5 px-2 border-r border-slate-300 text-center font-mono text-slate-500">
                      {idx + 1}
                    </td>
                    <td className="py-1.5 px-2 border-r border-slate-300">
                      <div className="font-bold text-slate-900">{item.itemName}</div>
                      <div className="text-[10px] text-slate-500">GST Rate: {item.gstRate}%</div>
                    </td>
                    <td className="py-1.5 px-2 border-r border-slate-300 text-center font-mono">
                      {item.hsnCode || '—'}
                    </td>
                    <td className="py-1.5 px-2 border-r border-slate-300 text-right font-mono font-bold">
                      {item.quantity} {item.uom}
                    </td>
                    <td className="py-1.5 px-2 border-r border-slate-300 text-right font-mono">
                      ₹{item.rate.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-1.5 px-2 border-r border-slate-300 text-right font-mono text-slate-600">
                      {item.discountPercent ? `${item.discountPercent}%` : '—'}
                    </td>
                    <td className="py-1.5 px-2 text-right font-mono font-bold">
                      ₹{item.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                  </tr>
                ))}

                {/* Subtotal of Goods */}
                <tr className="bg-slate-50 font-semibold border-b border-slate-300">
                  <td colSpan={6} className="py-1.5 px-2 text-right border-r border-slate-300 text-slate-700">
                    Goods Subtotal:
                  </td>
                  <td className="py-1.5 px-2 text-right font-mono font-bold">
                    ₹{goodsSubtotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </td>
                </tr>

                {/* Duties, Taxes & Other Charges */}
                {taxAndLedgerLines.map((line, idx) => (
                  <tr key={line.id || idx} className="border-b border-slate-200 text-slate-700 bg-slate-50/50">
                    <td colSpan={6} className="py-1 px-2 text-right border-r border-slate-300 italic">
                      {line.ledgerName}:
                    </td>
                    <td className="py-1 px-2 text-right font-mono font-medium">
                      ₹{line.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-slate-200 font-black border-t-2 border-slate-500 text-slate-900">
                  <td colSpan={6} className="py-2 px-2 text-right border-r border-slate-400 text-sm">
                    Grand Total (₹):
                  </td>
                  <td className="py-2 px-2 text-right font-mono text-sm text-blue-900">
                    ₹{voucher.totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </td>
                </tr>
              </tfoot>
            </table>
          ) : (
            <table className="w-full text-xs text-left border-collapse border border-slate-300 mb-3">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-300">
                  <th className="py-1.5 px-2 border-r border-slate-300 w-12 text-center">Dr/Cr</th>
                  <th className="py-1.5 px-2 border-r border-slate-300">Particulars (Ledger Name)</th>
                  <th className="py-1.5 px-2 border-r border-slate-300 w-28 text-right">Debit (₹)</th>
                  <th className="py-1.5 px-2 w-28 text-right">Credit (₹)</th>
                </tr>
              </thead>
              <tbody>
                {sortedLines.map((line, idx) => {
                  const isDebit = line.type === 'By';
                  return (
                    <tr key={idx} className="border-b border-slate-200">
                      <td className="py-1.5 px-2 border-r border-slate-300 text-center font-bold text-slate-700">
                        {isDebit ? 'By (Dr)' : 'To (Cr)'}
                      </td>
                      <td className="py-1.5 px-2 border-r border-slate-300">
                        <div className="font-semibold text-slate-900">{line.ledgerName}</div>
                        {line.billAllocations && line.billAllocations.length > 0 && (
                          <div className="text-[10px] text-slate-500 pl-2">
                            Bill Ref: {line.billAllocations.map((b) => `${b.refType} ${b.refNo} (₹${b.amount})`).join(', ')}
                          </div>
                        )}
                        {line.bankAllocation && (
                          <div className="text-[10px] text-slate-500 pl-2">
                            Bank Details: {line.bankAllocation.transactionType} Inst No: {line.bankAllocation.instrumentNo || 'N/A'} dt {line.bankAllocation.instrumentDate}
                          </div>
                        )}
                      </td>
                      <td className="py-1.5 px-2 border-r border-slate-300 text-right font-mono font-medium">
                        {isDebit ? line.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 }) : ''}
                      </td>
                      <td className="py-1.5 px-2 text-right font-mono font-medium">
                        {!isDebit ? line.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 }) : ''}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="bg-slate-100 font-bold border-t-2 border-slate-400">
                  <td colSpan={2} className="py-2 px-2 text-right border-r border-slate-300">
                    Total (₹):
                  </td>
                  <td className="py-2 px-2 text-right border-r border-slate-300 font-mono text-sm">
                    ₹{voucher.totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="py-2 px-2 text-right font-mono text-sm">
                    ₹{voucher.totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </td>
                </tr>
              </tfoot>
            </table>
          )}

          {/* Amount In Words */}
          <div className="text-xs bg-slate-50 p-2 border border-slate-200 rounded mb-3">
            <span className="font-semibold text-slate-700">Amount in Words: </span>
            <span className="font-medium text-slate-900 italic">{amountInWords}</span>
          </div>

          {/* Company Bank Details Section (Multiple Banks Support) */}
          {selectedBank && (
            <div className="border border-slate-300 p-2.5 rounded bg-slate-50/80 text-xs mb-3">
              <div className="font-bold text-slate-800 uppercase tracking-wider text-[11px] mb-1 flex items-center justify-between">
                <span>Bank Details for Remittance / NEFT / RTGS / UPI</span>
                <span className="text-[10px] text-slate-500 font-normal">Active Bank of {company.name}</span>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-slate-700">
                <div>
                  <span className="text-slate-500 block text-[10px]">Bank Name:</span>
                  <span className="font-semibold text-slate-900">{selectedBank.bankName}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">A/c Number:</span>
                  <span className="font-mono font-bold text-slate-900">{selectedBank.accountNumber}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">IFSC Code:</span>
                  <span className="font-mono font-bold text-slate-900">{selectedBank.ifscCode}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Branch:</span>
                  <span className="text-slate-800">{selectedBank.branchName}</span>
                </div>
                {selectedBank.upiId && (
                  <div className="col-span-2">
                    <span className="text-slate-500 block text-[10px]">UPI ID:</span>
                    <span className="font-mono font-bold text-emerald-700">{selectedBank.upiId}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Narration */}
          <div className="text-xs border border-slate-200 p-2 rounded mb-6">
            <span className="font-bold text-slate-800">Narration: </span>
            <span className="text-slate-700 italic">{voucher.narration || 'N/A'}</span>
          </div>

          {/* Signatures */}
          <div className="grid grid-cols-3 gap-4 pt-10 text-center text-xs text-slate-700">
            <div className="border-t border-slate-400 pt-1">
              <strong>Prepared By</strong>
            </div>
            <div className="border-t border-slate-400 pt-1">
              <strong>Verified / Checked By</strong>
            </div>
            <div className="border-t border-slate-400 pt-1">
              <strong>Authorised Signatory</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
