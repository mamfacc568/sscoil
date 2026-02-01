import React from 'react';
import { LayoutDashboard, ScrollText, Database, UserCircle, Settings, X, ChevronRight, History } from 'lucide-react';

interface SidebarProps {
    activeTab: string;
    setActiveTab: (tab: any) => void;
    isMobileMenuOpen: boolean;
    setIsMobileMenuOpen: (open: boolean) => void;
    setShowSettings: (show: boolean) => void;
}

const Sidebar: React.FC<SidebarProps> = ({
    activeTab,
    setActiveTab,
    isMobileMenuOpen,
    setIsMobileMenuOpen,
    setShowSettings
}) => {
    return (
        <aside className={`fixed inset-y-0 left-0 z-50 w-72 bg-white border-r border-[#f2f2f4] transform transition-transform duration-300 md:relative md:translate-x-0 ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
            <div className="h-full flex flex-col">
                {/* Brand */}
                <div className="p-8 pb-10 flex justify-between items-center">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-slate-950 rounded-lg flex items-center justify-center text-white font-bold text-xl">M</div>
                        <div>
                            <h1 className="text-base font-semibold text-slate-900 leading-none">MAHESH</h1>
                            <p className="text-[10px] text-slate-400 font-medium uppercase tracking-[0.2em] mt-1">FABRINOX</p>
                        </div>
                    </div>
                    <button onClick={() => setIsMobileMenuOpen(false)} className="md:hidden text-slate-400 hover:text-slate-600 transition-colors">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Navigation */}
                <div className="flex-1 px-4 space-y-6">
                    <div>
                        <p className="px-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">Core Modules</p>
                        <nav className="space-y-1">
                            <NavItem
                                id="INVENTORY"
                                icon={Database}
                                label="Inventory Stock"
                                activeTab={activeTab}
                                setActiveTab={setActiveTab}
                            />
                            <NavItem
                                id="PLANNER"
                                icon={LayoutDashboard}
                                label="Job Planner"
                                activeTab={activeTab}
                                setActiveTab={setActiveTab}
                            />
                        </nav>
                    </div>

                    <div>
                        <p className="px-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">Operations</p>
                        <nav className="space-y-1">
                            <NavItem
                                id="QUEUE"
                                icon={ScrollText}
                                label="Production Plan"
                                activeTab={activeTab}
                                setActiveTab={setActiveTab}
                            />
                            <NavItem
                                id="OPERATOR"
                                icon={UserCircle}
                                label="Operator Desk"
                                activeTab={activeTab}
                                setActiveTab={setActiveTab}
                            />
                            <NavItem
                                id="HISTORY"
                                icon={History}
                                label="Production Logs"
                                activeTab={activeTab}
                                setActiveTab={setActiveTab}
                            />
                        </nav>
                    </div>
                </div>

                {/* Footer */}
                <div className="p-6">
                    <button
                        onClick={() => setShowSettings(true)}
                        className="w-full flex items-center justify-between p-4 rounded-2xl bg-slate-50 border border-slate-100 group hover:border-slate-200 transition-all"
                    >
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-white border border-slate-100 flex items-center justify-center shadow-sm">
                                <Settings className="w-5 h-5 text-slate-400 group-hover:text-slate-600 transition-colors" />
                            </div>
                            <div className="text-left">
                                <p className="text-xs font-semibold text-slate-900">Settings</p>
                                <p className="text-[10px] text-slate-400 font-medium">Sync & Config</p>
                            </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-slate-400 transition-colors" />
                    </button>

                    <div className="mt-8 flex items-center gap-3 px-4">
                        <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                        <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">System Live</p>
                    </div>
                </div>
            </div>
        </aside>
    );
};

function NavItem({ id, icon: Icon, label, activeTab, setActiveTab }: any) {
    const isActive = activeTab === id;
    return (
        <button
            onClick={() => setActiveTab(id)}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all ${isActive
                ? 'bg-slate-50 text-slate-900 ring-1 ring-slate-100 shadow-sm'
                : 'text-slate-500 hover:text-slate-900'
                }`}
        >
            <div className="flex items-center gap-3">
                <Icon className={`w-4.5 h-4.5 ${isActive ? 'text-slate-900' : 'text-slate-400'}`} />
                <span className={`text-sm tracking-tight ${isActive ? 'font-semibold' : 'font-medium'}`}>{label}</span>
            </div>
            {isActive && <div className="w-1.5 h-1.5 rounded-full bg-slate-950"></div>}
        </button>
    );
}

export default Sidebar;
