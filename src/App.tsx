import React, { useState } from 'react';
import { AccountingProvider, useAccounting } from './context/AccountingContext';
import { TallyHeader } from './components/common/TallyHeader';
import { TallyRightSidebar } from './components/common/TallyRightSidebar';
import { TallyStatusBar } from './components/common/TallyStatusBar';
import { GatewayOfTally } from './components/gateway/GatewayOfTally';
import { VoucherEntryScreen } from './components/vouchers/VoucherEntryScreen';
import { DayBookScreen } from './components/reports/DayBookScreen';
import { LedgerStatementScreen } from './components/reports/LedgerStatementScreen';
import { TrialBalanceScreen } from './components/reports/TrialBalanceScreen';
import { ProfitAndLossScreen } from './components/reports/ProfitAndLossScreen';
import { BalanceSheetScreen } from './components/reports/BalanceSheetScreen';
import { GSTReportScreen } from './components/reports/GSTReportScreen';
import { OutstandingScreen } from './components/reports/OutstandingScreen';
import { CashBankBookScreen } from './components/reports/CashBankBookScreen';
import { ChartOfAccountsScreen } from './components/masters/ChartOfAccountsScreen';
import { CompanyManagementScreen } from './components/company/CompanyManagementScreen';
import { LedgerCreateModal } from './components/common/LedgerCreateModal';
import { StockSummaryScreen } from './components/inventory/StockSummaryScreen';
import { InventoryManagementScreen } from './components/inventory/InventoryManagementScreen';
import { CompanyBankAccountsScreen } from './components/banking/CompanyBankAccountsScreen';

const AppContent: React.FC = () => {
  const { activeScreen, setActiveScreen, company, selectedVoucherType, editingVoucher } = useAccounting();
  const [showGlobalLedgerCreate, setShowGlobalLedgerCreate] = useState(false);

  const isClassic = company.theme === 'classic';

  const renderActiveScreen = () => {
    switch (activeScreen) {
      case 'gateway':
        return <GatewayOfTally />;
      case 'company-info':
        return <CompanyManagementScreen />;
      case 'voucher-entry':
        return <VoucherEntryScreen key={selectedVoucherType + '_' + (editingVoucher?.id || 'new')} />;
      case 'day-book':
        return <DayBookScreen />;
      case 'ledger-statement':
        return <LedgerStatementScreen />;
      case 'trial-balance':
        return <TrialBalanceScreen />;
      case 'profit-and-loss':
        return <ProfitAndLossScreen />;
      case 'balance-sheet':
        return <BalanceSheetScreen />;
      case 'gst-reports':
        return <GSTReportScreen />;
      case 'outstanding-receivables':
      case 'outstanding-payables':
        return <OutstandingScreen />;
      case 'cash-bank-book':
        return <CashBankBookScreen />;
      case 'stock-summary':
        return <StockSummaryScreen />;
      case 'stock-items':
        return <InventoryManagementScreen />;
      case 'bank-accounts':
        return <CompanyBankAccountsScreen />;
      case 'chart-of-accounts':
      case 'master-alter-ledger':
        return <ChartOfAccountsScreen />;
      case 'master-create-ledger':
        return (
          <div className="flex-1 p-6">
            <LedgerCreateModal
              onClose={() => setActiveScreen('chart-of-accounts')}
              onCreated={() => setActiveScreen('chart-of-accounts')}
            />
          </div>
        );
      default:
        return <GatewayOfTally />;
    }
  };

  return (
    <div
      className={`min-h-screen flex flex-col font-sans transition-colors duration-150 ${
        isClassic ? 'bg-emerald-950 text-slate-100' : 'bg-slate-950 text-slate-100'
      }`}
    >
      {/* Top Header */}
      <TallyHeader />

      {/* Main Workspace Area (Content + Right F-Key Sidebar) */}
      <div className="flex-1 flex overflow-hidden">
        {/* Screen Content View */}
        <main className="flex-1 flex overflow-y-auto bg-slate-950/40 relative">
          {renderActiveScreen()}
        </main>

        {/* Right Sidebar (F1-F12 shortcuts) */}
        <TallyRightSidebar
          onOpenLedgerCreate={() => setShowGlobalLedgerCreate(true)}
        />
      </div>

      {/* Bottom Status Bar */}
      <TallyStatusBar />

      {/* Global Quick Ledger Master Modal */}
      {showGlobalLedgerCreate && (
        <LedgerCreateModal onClose={() => setShowGlobalLedgerCreate(false)} />
      )}
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <AccountingProvider>
      <AppContent />
    </AccountingProvider>
  );
};

export default App;
