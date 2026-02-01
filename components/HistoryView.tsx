import React, { useMemo } from 'react';
import { ProductionPlan } from '../types';
import {
    ClipboardList,
    Clock,
    CheckCircle2,
    Calendar,
    History,
    Timer,
    ExternalLink
} from 'lucide-react';

interface HistoryViewProps {
    jobs: ProductionPlan[];
}

const HistoryView: React.FC<HistoryViewProps> = ({ jobs }) => {
    const completedJobs = useMemo(() => {
        return jobs
            .filter(j => j.Status === 'Completed')
            .sort((a, b) => new Date(b.completedAt || 0).getTime() - new Date(a.completedAt || 0).getTime());
    }, [jobs]);

    const calculateDuration = (start?: string, end?: string) => {
        if (!start || !end) return '-';
        const s = new Date(start).getTime();
        const e = new Date(end).getTime();
        const diffMs = e - s;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHrs = Math.floor(diffMins / 60);
        const mins = diffMins % 60;

        if (diffHrs > 0) return `${diffHrs}h ${mins}m`;
        return `${mins}m`;
    };

    const formatTime = (isoString?: string) => {
        if (!isoString) return '-';
        return new Date(isoString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    const formatDate = (isoString?: string) => {
        if (!isoString) return '-';
        return new Date(isoString).toLocaleDateString([], { day: '2-digit', month: 'short' });
    };

    return (
        <div className="space-y-8">
            <div className="flex justify-between items-center mb-10">
                <div>
                    <h2 className="text-2xl font-semibold text-slate-900 tracking-tight">Production History</h2>
                    <p className="text-slate-500 text-sm mt-1">Full audit log of completed manufacturing cycles.</p>
                </div>
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 bg-white px-4 py-2 rounded-xl border border-slate-100 shadow-sm">
                    <History className="w-3.5 h-3.5" />
                    {completedJobs.length} COMPLETED ENTRIES
                </div>
            </div>

            {completedJobs.length > 0 ? (
                <div className="bg-white border border-[#f2f2f4] rounded-2xl overflow-hidden shadow-sm">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm whitespace-nowrap">
                            <thead>
                                <tr className="bg-slate-50/50 border-b border-slate-100">
                                    <th className="py-4 px-6 font-bold text-slate-400 text-[10px] uppercase tracking-widest">Date / ID</th>
                                    <th className="py-4 px-6 font-bold text-slate-400 text-[10px] uppercase tracking-widest">Coil & Party</th>
                                    <th className="py-4 px-6 font-bold text-slate-400 text-[10px] uppercase tracking-widest">Punched At</th>
                                    <th className="py-4 px-6 font-bold text-slate-400 text-[10px] uppercase tracking-widest">Started At</th>
                                    <th className="py-4 px-6 font-bold text-slate-400 text-[10px] uppercase tracking-widest">Finished At</th>
                                    <th className="py-4 px-6 font-bold text-slate-400 text-[10px] uppercase tracking-widest text-center">Duration</th>
                                    <th className="py-4 px-6 font-bold text-slate-400 text-[10px] uppercase tracking-widest text-right">Output</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {completedJobs.map((job) => (
                                    <tr key={job.Plan_ID} className="hover:bg-slate-50/30 transition-colors">
                                        <td className="py-5 px-6">
                                            <div className="flex flex-col">
                                                <span className="font-bold text-slate-900 text-xs">{formatDate(job.completedAt)}</span>
                                                <span className="text-[10px] text-slate-400 font-medium">{job.Batch_ID}</span>
                                            </div>
                                        </td>
                                        <td className="py-5 px-6">
                                            <div className="flex flex-col">
                                                <span className="font-bold text-slate-900">{job.Coil_Selector}</span>
                                                <span className="text-[10px] text-slate-400 font-medium truncate max-w-[120px]">{job.Party_Selector}</span>
                                            </div>
                                        </td>
                                        <td className="py-5 px-6">
                                            <div className="flex items-center gap-2 text-slate-600">
                                                <Calendar className="w-3 h-3 opacity-30" />
                                                <span className="font-medium text-xs">{formatTime(job.createdAt)}</span>
                                            </div>
                                        </td>
                                        <td className="py-5 px-6">
                                            <div className="flex items-center gap-2 text-indigo-600/70">
                                                <Clock className="w-3 h-3 opacity-30" />
                                                <span className="font-medium text-xs">{formatTime(job.startedAt)}</span>
                                            </div>
                                        </td>
                                        <td className="py-5 px-6">
                                            <div className="flex items-center gap-2 text-emerald-600">
                                                <CheckCircle2 className="w-3 h-3 opacity-30" />
                                                <span className="font-bold text-xs">{formatTime(job.completedAt)}</span>
                                            </div>
                                        </td>
                                        <td className="py-5 px-6 text-center">
                                            <div className="inline-flex items-center gap-1.5 bg-slate-100 px-2.5 py-1 rounded-lg text-slate-600">
                                                <Timer className="w-3 h-3" />
                                                <span className="text-[10px] font-bold">{calculateDuration(job.startedAt, job.completedAt)}</span>
                                            </div>
                                        </td>
                                        <td className="py-5 px-6 text-right">
                                            <div className="flex flex-col items-end">
                                                <span className="font-bold text-slate-900 text-xs">{job.meta?.outputQuantity || 0} PCS</span>
                                                <span className="text-[10px] text-slate-400 font-bold">{job.meta?.targetWeight?.toFixed(2)} KG</span>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            ) : (
                <div className="bg-white border border-[#f2f2f4] rounded-[2rem] p-32 flex flex-col items-center justify-center text-center shadow-sm relative overflow-hidden">
                    <div className="w-20 h-20 bg-slate-50 border border-slate-100 rounded-[2rem] flex items-center justify-center mb-8 relative z-10 shadow-sm">
                        <ClipboardList className="w-10 h-10 text-slate-200" />
                    </div>
                    <h3 className="text-2xl font-semibold text-slate-900 tracking-tight mb-2 relative z-10">No History Available</h3>
                    <p className="text-slate-400 text-sm max-w-sm font-medium leading-relaxed relative z-10">
                        Once production units are completed and finalized, they will appear here in the audit log.
                    </p>
                </div>
            )}
        </div>
    );
};

export default HistoryView;
