# BRT Prime - Professional Accounting & Enterprise Application

A desktop accounting application matching the architecture, voucher entry workflows, shortcut keys, master hierarchy, multi-company support, and financial statements of enterprise accounting systems.

---

## 🔒 Guaranteed Zero Data Loss: Local Physical Database & Auto-Sync

All accounting data is saved into a local physical database file located directly inside this folder:
📁 **`data/brt_accounting_database.json`**

### How Zero Data Loss Works:
1. **Instant Auto-Sync on Every Edit:** Every time you add a voucher, edit an entry, create a ledger, alter details, or add a company, the application immediately writes the update to `data/brt_accounting_database.json` on disk.
2. **Safe Atomic Writes:** Writes use an atomic temporary-file swap (`.tmp` → `.json`) to prevent database corruption during sudden shutdowns.
3. **Automated Rotating Backups:** Every change creates an automated timestamped snapshot in `data/backups/`, retaining the last 15 states for safety.
4. **Live Sync Indicator:** A status pill in the top navigation bar displays real-time sync status (`🟢 DB Synced [HH:MM:SS]`).
5. **Portability:** Because the database file resides inside the folder, **when you copy the `Vamsi Accounting App` folder to any other laptop, 100% of your data and companies travel with it.**

---

## 🏢 Multi-Company System (Company Info - F3)

Manage and maintain **multiple separate companies**, each with its own independent:
* Chart of Accounts (28 Canonical Groups & Ledgers)
* Voucher Registers & Day Book
* Financial Statements (Balance Sheet, Profit & Loss, Trial Balance)
* Statutory Details (GSTIN, PAN, Financial Year, Registered Address)
* Cash & Bank accounts

### How Multi-Company Works:
1. **Quick Switcher in Top Bar:** Click on the Company Name in the top navigation bar to open the quick company switcher dropdown.
2. **Press `F3` (Company Info):** Opens the complete Company Management hub:
   * **Select Company (`F1` / Enter):** Browse all companies, view their vouchers/ledgers count, and switch active company with one click.
   * **Create Company:** Set up a brand new company (Name, Address, State, GSTIN, PAN, FY date) with an option to preload standard GST & trade ledgers or start blank.
   * **Alter Company:** Modify the active company's registered address, GSTIN, contact details, or financial period.
   * **Delete Company:** Safely delete a company and its accounting records (protected from accidental deletion if only one company exists).

---

## 🌟 Core Accounting Features

### 1. Full Suite of Accounting Vouchers
* **F4: Contra Voucher** — Fund transfers strictly between Cash and Bank accounts. Includes the **Cash Denomination Counter** (₹2000, ₹500, ₹200, ₹100, ₹50, ₹20, ₹10, ₹5, Coins) with automated reconciliation.
* **F5: Payment Voucher** — Payments made via Cash/Bank. Supports **Single-Entry Mode** (Account + Particulars) and **Double-Entry Mode** (By/To or Dr/Cr), plus Bank Details (Cheque No, NEFT/RTGS, Instrument Date, Payee).
* **F6: Receipt Voucher** — Inflows received from debtors, capital, or income into Cash or Bank with Bill-wise allocations and bank details.
* **F7: Journal Voucher** — Non-cash adjustments, accruals, prepayments, and depreciation entries with strict multi-line Dr/Cr balancing validation.
* **F8: Sales Voucher** — Both **Accounting Invoice Mode** (with automatic CGST 9% + SGST 9% / IGST 18% tax calculation, Buyer/Consignee details, Place of Supply, Round Off) and **As Voucher Mode** (pure Dr/Cr).
* **F9: Purchase Voucher** — Input Tax Credit (ITC) purchases with supplier invoice reference and Bill-wise tracking.
* **Alt+F5: Debit Note** — Purchase returns and vendor rate adjustments.
* **Alt+F6: Credit Note** — Sales returns and customer credit adjustments.

### 2. Standard Keyboard Navigation & Shortcuts
* **`F3`**: **Company Info / Select Company / Create Company**.
* **`F4` to `F9`**: Instant voucher type selection.
* **`Alt + F5` / `Alt + F6`**: Debit Note / Credit Note.
* **`Alt + C`**: **Create Ledger on the fly** from inside any voucher entry screen.
* **`Ctrl + A`**: **Accept & Save** voucher or master.
* **`Esc`**: Step back / return to Gateway of BRT Prime.
* **`F2`**: Change Voucher Date.
* **`Alt + P`**: Print Preview Voucher Slip / Tax Invoice.

### 3. Financial Statements & Statutory Reports
* **Gateway of BRT Prime:** Canonical menu structure with single-letter navigation hotkeys (`V`, `D`, `B`, `P`, `T`, `G`, `K`, `O`, `L`, `C`, `A`, `F3`).
* **Day Book:** Daily chronological voucher book with type filtering, search, drill-down to edit, and CSV export.
* **Ledger Statement (Khata):** Account book for any ledger with opening balance (Dr/Cr), opposite particulars, running balance, closing balance, and CSV export.
* **Trial Balance:** Hierarchical group tree with collapse/expand and verified Grand Total Debit = Grand Total Credit.
* **Profit & Loss Account:** Dual-section Trading Account (Gross Profit computation) and P&L Account (Net Profit computation).
* **Balance Sheet:** Horizontal layout (Liabilities & Capital on Left, Assets on Right) with automatic Net Profit transfer from P&L into Capital & Reserves.
* **GST Analysis (GSTR-1 & 3B):** Outward taxable sales, Output CGST/SGST/IGST, Inward ITC, and Net GST Payable calculation.
* **Bills Outstanding (Aging):** Receivables (Debtors) and Payables (Creditors) with reference numbers and overdue days.
* **Cash & Bank Registers:** Liquid funds and bank account statements.

---

## 🚀 How to Run BRT Prime

1. **Option 1 (Recommended One-Click Launcher):**
   Double-click [`Start-BRT-Prime.bat`](file:///D:/BRT%20Application/Vamsi%20Accounting%20App/Start-BRT-Prime.bat).
   * Automatically verifies environment.
   * Auto-selects an open port without port-block conflicts.
   * Starts the local physical database server.
   * Opens BRT Prime in your default web browser.

2. **Option 2 (Terminal):**
   ```powershell
   node server.js
   ```
