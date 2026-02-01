import React from 'react';
import { Search, RefreshCw, Database, Filter, ChevronRight, Hash } from 'lucide-react';
import { StockData } from '../types';

interface InventoryViewProps {
    inventory: StockData[];
    searchQuery: string;
    setSearchQuery: (query: string) => void;
    onSync: () => void;
    isSyncing: boolean;
    lastSyncedAt: string;
}

const InventoryView: React.FC<InventoryViewProps> = ({
    inventory,
    searchQuery,
    setSearchQuery,
    onSync,
    isSyncing,
    lastSyncedAt
}) => {
    const filteredInventory = inventory.filter(i =>
        i.Coil_No.toLowerCase().includes(searchQuery.toLowerCase()) ||
        i.Client.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="space-y-6">
            {/* Toolbar */}
            <div className="bg-white p-2 rounded-2xl border border-[#f2f2f4] shadow-sm flex items-center justify-between">
                <div className="flex items-center flex-1">
                    <div className="relative flex-1 max-w-md">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search by Coil ID or Customer..."
                            className="w-full pl-11 pr-4 py-3 bg-transparent text-sm outline-none font-medium text-slate-700 placeholder:text-slate-300"
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                        />
                    </div>
                </div>

                <div className="flex items-center gap-2 p-1">
                    <button className="flex items-center gap-2 px-4 py-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-all font-semibold text-[13px]">
                        <Filter className="w-4 h-4" />
                        Filters
                    </button>
                    <div className="h-4 w-[1px] bg-slate-200"></div>
                    <button
                        onClick={onSync}
                        disabled={isSyncing}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg font-bold text-[13px] transition-all ${isSyncing
                                ? 'bg-slate-50 text-slate-400 cursor-not-allowed'
                                : 'bg-slate-950 text-white shadow-lg shadow-slate-900/10 hover:bg-slate-800'
                            }`}
                    >
                        <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
                        Sync Data
                    </button>
                </div>
            </div>

            {/* Table Section */}
            <div className="bg-white border border-[#f2f2f4] rounded-2xl overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm whitespace-nowrap">
                        <thead>
                            <tr className="bg-slate-50/50 border-b border-slate-100">
                                <th className="px-6 py-4 font-semibold text-slate-400 text-xs uppercase tracking-wider">Item ID</th>
                                <th className="px-6 py-4 font-semibold text-slate-400 text-xs uppercase tracking-wider">Client Source</th>
                                <th className="px-6 py-4 font-semibold text-slate-400 text-xs uppercase tracking-wider">Parameters</th>
                                <th className="px-6 py-4 font-semibold text-slate-400 text-xs uppercase tracking-wider">Status</th>
                                <th className="px-6 py-4 font-semibold text-slate-400 text-xs uppercase tracking-wider text-right">Balance</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#f8f8f9]">
                            {filteredInventory.length > 0 ? filteredInventory.map((c, i) => (
                                <tr key={i} className="hover:bg-[#fcfcfd] transition-colors group cursor-pointer">
                                    <td className="px-6 py-5">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-center">
                                                <Hash className="w-4 h-4 text-slate-400" />
                                            </div>
                                            <span className="font-semibold text-slate-950">{c.Coil_No}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-5">
                                        <span className="font-medium text-slate-600">{c.Client}</span>
                                        <p className="text-[10px] text-slate-300 font-bold uppercase mt-0.5">{c.Grade} / {c.Finish}</p>
                                    </td>
                                    <td className="px-6 py-5">
                                        <span className="text-slate-500 font-medium">{c.Thickness} mm <span className="opacity-30 px-1">×</span> {c.Width} mm</span>
                                    </td>
                                    <td className="px-6 py-5">
                                        <div className="flex items-center gap-2">
                                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                                            <span className="text-xs font-semibold text-slate-600">In Stock</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-5 text-right">
                                        <div className="flex items-center justify-end gap-3 translate-x-2 group-hover:translate-x-0 transition-transform">
                                            <span className="font-bold text-slate-900">{c.Balance.toLocaleString()} KG</span>
                                            <button className="p-1.5 opacity-0 group-hover:opacity-100 bg-slate-50 rounded-lg text-slate-400 hover:text-slate-900 transition-all">
                                                <ChevronRight className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan={5} className="px-6 py-24 text-center">
                                        <div className="flex flex-col items-center opacity-30">
                                            <Database className="w-12 h-12 mb-4" />
                                            <p className="text-sm font-semibold">No coils found matching your search</p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Footer info */}
                <div className="px-6 py-4 bg-slate-50/50 border-t border-slate-100 flex justify-between items-center">
                    <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                        Showing {filteredInventory.length} results <span className="mx-2 opacity-30">|</span>
                        Latest sync: <span className="text-slate-900 uppercase">{lastSyncedAt}</span>
                    </p>
                    <div className="flex items-center gap-1">
                        <button disabled className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-300 hover:bg-white hover:shadow-sm">1</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default InventoryView;
