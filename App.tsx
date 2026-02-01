import React, { useState } from 'react';
import { Menu, Bell, User } from 'lucide-react';
import { useProductionData } from './hooks/useProductionData';
import Sidebar from './components/Sidebar';
import SettingsModal from './components/SettingsModal';
import InventoryView from './components/InventoryView';
import Planner from './components/Planner';
import JobQueue from './components/JobQueue';
import HistoryView from './components/HistoryView';

function App() {
  const [activeTab, setActiveTab] = useState<'PLANNER' | 'QUEUE' | 'INVENTORY' | 'OPERATOR' | 'HISTORY'>('INVENTORY');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const {
    plans,
    inventory,
    isSyncing,
    lastSyncedAt,
    appScriptUrl,
    addPlan,
    deletePlan,
    updatePlanStatus,
    syncInventory,
    saveSettings
  } = useProductionData();

  return (
    <div className="min-h-screen flex flex-col md:flex-row antialiased select-none">
      {/* Sidebar - Zentro Minimalist */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isMobileMenuOpen={isMobileMenuOpen}
        setIsMobileMenuOpen={setIsMobileMenuOpen}
        setShowSettings={setShowSettings}
      />

      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Top Header - Zentro Style */}
        <header className="h-16 border-b border-[#f2f2f4] bg-white/80 backdrop-blur-xl px-6 flex items-center justify-between sticky top-0 z-40">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="p-2 -ml-2 text-slate-400 hover:text-slate-600 md:hidden"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="h-4 w-[1px] bg-slate-200 mx-2 hidden md:block"></div>
            <p className="text-xs font-medium text-slate-400 tracking-wide uppercase">
              Workspaces <span className="mx-2 text-slate-200">/</span>
              <span className="text-slate-900 font-semibold">{activeTab === 'INVENTORY' ? 'Stock Management' : activeTab === 'PLANNER' ? 'Production Planning' : 'Operations Pool'}</span>
            </p>
          </div>

          <div className="flex items-center gap-4">
            <button className="p-2 text-slate-400 hover:text-slate-600 relative">
              <Bell className="w-5 h-5" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full border-2 border-white"></span>
            </button>
            <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center">
              <User className="w-4 h-4 text-slate-400" />
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-6 md:p-10 custom-scrollbar">
          <div className="max-w-6xl mx-auto">
            {activeTab === 'PLANNER' && (
              <div className="animate-in fade-in slide-in-from-bottom-2 duration-400">
                <div className="mb-10">
                  <h2 className="text-2xl font-semibold text-slate-900 tracking-tight">Job Planner</h2>
                  <p className="text-slate-500 text-sm mt-1">Configure and schedule new production modules.</p>
                </div>
                <Planner inventory={inventory} onAddPlan={addPlan} />
              </div>
            )}

            {(activeTab === 'QUEUE' || activeTab === 'OPERATOR') && (
              <div className="animate-in fade-in slide-in-from-bottom-2 duration-400">
                <JobQueue
                  inventory={inventory}
                  jobs={plans}
                  isOperatorView={activeTab === 'OPERATOR'}
                  onDeleteJob={deletePlan}
                  onUpdateStatus={updatePlanStatus}
                />
              </div>
            )}

            {activeTab === 'HISTORY' && (
              <div className="animate-in fade-in slide-in-from-bottom-2 duration-400">
                <HistoryView jobs={plans} />
              </div>
            )}

            {activeTab === 'INVENTORY' && (
              <div className="animate-in fade-in slide-in-from-bottom-2 duration-400">
                <div className="mb-10">
                  <h2 className="text-2xl font-semibold text-slate-900 tracking-tight">Stock Inventory</h2>
                  <p className="text-slate-500 text-sm mt-1">Real-time raw material management.</p>
                </div>
                <InventoryView
                  inventory={inventory}
                  searchQuery={searchQuery}
                  setSearchQuery={setSearchQuery}
                  onSync={() => syncInventory(appScriptUrl, true)}
                  isSyncing={isSyncing}
                  lastSyncedAt={lastSyncedAt}
                />
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Settings Modal - Minimalist */}
      <SettingsModal
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        appScriptUrl={appScriptUrl}
        onSave={saveSettings}
      />
    </div>
  );
}

export default App;