import React, { useMemo, useState } from 'react';
import { ProductionPlan, Priority, StockData } from '../types';
import {
  Printer,
  Trash2,
  CheckCircle,
  Undo2,
  ChevronDown,
  Flag,
  MapPin,
  Ruler,
  Box,
  ClipboardList,
  AlertCircle,
  Hash,
  ChevronRight,
  Monitor,
  PrinterIcon
} from 'lucide-react';

interface JobQueueProps {
  jobs: ProductionPlan[];
  inventory: StockData[];
  isOperatorView?: boolean;
  onDeleteJob: (id: string) => void;
  onUpdateStatus: (id: string, status: ProductionPlan['Status']) => void;
}

interface GroupedJob {
  batchId: string;
  party: string;
  machine: string;
  date: string;
  items: ProductionPlan[];
  status: ProductionPlan['Status'];
  priority: Priority;
}

const JobQueue: React.FC<JobQueueProps> = ({ jobs, inventory, isOperatorView = false, onDeleteJob, onUpdateStatus }) => {
  const [expandedBatchId, setExpandedBatchId] = useState<string | null>(null);
  const [printingBatchId, setPrintingBatchId] = useState<string | null>(null);

  const groupedJobs = useMemo(() => {
    const groups: Record<string, GroupedJob> = {};
    jobs.forEach(job => {
      const bid = job.Batch_ID || job.Plan_ID;
      if (!groups[bid]) {
        groups[bid] = { batchId: bid, party: job.Party_Selector, machine: job.Machine_Type, date: job.Date, items: [], status: 'Pending', priority: job.Priority || 'Medium' };
      }
      groups[bid].items.push(job);
    });
    Object.values(groups).forEach(g => {
      g.status = g.items.every(i => i.Status === 'Completed')
        ? 'Completed'
        : g.items.some(i => i.Status === 'In Progress')
          ? 'In Progress'
          : 'Pending';
    });
    const priorityScore = { 'Very High': 3, 'High': 2, 'Medium': 1 };
    return Object.values(groups).sort((a, b) => {
      const sA = priorityScore[a.priority] || 0;
      const sB = priorityScore[b.priority] || 0;
      if (sB !== sA) return sB - sA;
      return new Date(b.date).getTime() - new Date(a.date).getTime();
    }).filter(g => isOperatorView ? g.status === 'Pending' : true);
  }, [jobs, isOperatorView]);

  const handlePrint = (batchId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setPrintingBatchId(batchId);
    setTimeout(() => {
      window.print();
      setPrintingBatchId(null);
    }, 150);
  };

  const getPriorityColor = (p: Priority) => {
    switch (p) {
      case 'Very High': return 'bg-rose-500';
      case 'High': return 'bg-amber-500';
      default: return 'bg-blue-500';
    }
  };

  return (
    <div className="space-y-6">
      {/* Print Overlay CSS */}
      <style>{`
        @media print {
          body * { visibility: hidden; background: white !important; }
          #print-area, #print-area * { visibility: visible; }
          #print-area { position: absolute; left: 0; top: 0; width: 100%; border: none !important; box-shadow: none !important; padding: 0 !important; }
          .no-print { display: none !important; }
          .print-header { border-bottom: 2px solid #000; margin-bottom: 24px; padding-bottom: 12px; }
          .print-card { border: 1px solid #e2e8f0 !important; margin-bottom: 20px; border-radius: 8px !important; }
        }
      `}</style>

      {/* Queue Header */}
      <div className="flex justify-between items-center mb-10 no-print">
        <div>
          <h2 className="text-2xl font-semibold text-slate-900 tracking-tight">Active Pipeline</h2>
          <p className="text-slate-500 text-sm mt-1">Status of scheduled manufacturing batches.</p>
        </div>
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 bg-white px-4 py-2 rounded-xl border border-slate-100 shadow-sm">
          <Monitor className="w-3.5 h-3.5" />
          {groupedJobs.length} ACTIVE BATCHES
        </div>
      </div>

      <div className="space-y-4">
        {groupedJobs.map(group => {
          const isExpanded = expandedBatchId === group.batchId;
          const isPrinting = printingBatchId === group.batchId;
          const priorityColor = getPriorityColor(group.priority);

          return (
            <div
              key={group.batchId}
              id={isPrinting || (isExpanded && !printingBatchId) ? "print-area" : ""}
              className={`bg-white rounded-2xl border transition-all duration-300 relative group overflow-hidden ${isExpanded
                ? 'border-slate-900 shadow-xl shadow-slate-900/5'
                : 'border-[#f2f2f4] hover:border-slate-300 shadow-sm'
                } ${group.status === 'Completed' ? 'opacity-50 grayscale border-dashed border-slate-200' : ''}`}
            >
              {/* Status Accent Bar */}
              <div className={`absolute top-0 left-0 bottom-0 w-1 ${priorityColor}`}></div>

              {/* Main Info Row */}
              <div className={`p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 ${isExpanded ? 'bg-slate-50/50 border-b border-slate-100' : ''}`}>
                <div className="flex items-center gap-6">
                  <div className="w-12 h-12 bg-white border border-slate-100 rounded-xl flex items-center justify-center shadow-sm relative">
                    <Box className="w-5 h-5 text-slate-400" />
                    <div className={`absolute -top-1 -right-1 w-3 h-3 border-2 border-white rounded-full ${priorityColor}`}></div>
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-white border border-slate-100 px-2 py-0.5 rounded-lg">{group.batchId}</span>
                      <span className="text-[10px] font-bold text-indigo-500 uppercase flex items-center gap-1.5"><MapPin className="w-3 h-3" /> {group.machine} UNIT</span>
                    </div>
                    <h3 className="text-xl font-bold text-slate-950 tracking-tight">{group.party}</h3>
                  </div>
                </div>

                <div className="flex items-center gap-3 no-print w-full md:w-auto justify-end">
                  <button
                    onClick={(e) => handlePrint(group.batchId, e)}
                    className="p-3 bg-white border border-slate-100 rounded-xl text-slate-400 hover:text-slate-900 hover:border-slate-300 transition-all shadow-sm"
                    title="Print Production Sheet"
                  >
                    <PrinterIcon className="w-4.5 h-4.5" />
                  </button>
                  {!isOperatorView && (
                    <button
                      onClick={(e) => { e.stopPropagation(); if (confirm('Cancel and delete this batch?')) group.items.forEach(i => onDeleteJob(i.Plan_ID)); }}
                      className="p-3 bg-white border border-slate-100 rounded-xl text-slate-400 hover:text-rose-600 hover:border-rose-100 transition-all shadow-sm"
                      title="Delete Batch"
                    >
                      <Trash2 className="w-4.5 h-4.5" />
                    </button>
                  )}
                  <button
                    onClick={(e) => { e.stopPropagation(); setExpandedBatchId(isExpanded ? null : group.batchId); }}
                    className={`w-10 h-10 flex items-center justify-center rounded-xl bg-slate-50 border border-slate-100 text-slate-400 transition-transform duration-500 ${isExpanded ? 'rotate-180 bg-slate-900 text-white border-slate-900' : ''}`}
                  >
                    <ChevronDown className="w-4.5 h-4.5" />
                  </button>
                </div>
              </div>

              {/* Collapsed/Print Details */}
              {(isExpanded || isPrinting) && (
                <div className="p-8 space-y-8 animate-in slide-in-from-top-1 duration-300">
                  {/* Print Branding */}
                  <div className="hidden print:flex justify-between items-end border-b-2 border-slate-950 pb-6 mb-8">
                    <div>
                      <h1 className="text-2xl font-black tracking-tight">MAHESH <span className="text-slate-500">FABRINOX</span></h1>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Manufacturing Control Terminal</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-bold uppercase">Batch Ref: {group.batchId}</p>
                      <p className="text-[10px] font-black text-slate-400 uppercase mt-0.5">{group.date}</p>
                    </div>
                  </div>

                  {/* Modules List */}
                  <div className="space-y-6">
                    {group.items.map((item, idx) => {
                      const coil = inventory.find(c => c.Coil_No === item.Coil_Selector);
                      return (
                        <div key={idx} className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm flex flex-col md:flex-row print:border-slate-300 print:rounded-lg">
                          {/* Item ID Shield */}
                          <div className="bg-slate-50 md:w-[180px] p-6 flex flex-col justify-center items-center text-center border-b md:border-b-0 md:border-r border-slate-100 print:bg-white print:border-slate-300">
                            <span className="text-slate-300 text-[9px] font-black uppercase tracking-widest mb-1">Source Ref</span>
                            <span className="text-slate-900 font-bold text-3xl font-mono tracking-tighter">{item.Coil_Selector}</span>
                            <div className="mt-4 w-full h-[1px] bg-slate-100 print:bg-slate-300"></div>
                            <div className="mt-3">
                              <p className="text-[8px] font-black text-slate-400 uppercase mb-0.5">Specifications</p>
                              <p className="text-xs font-bold text-slate-700">{coil?.Thickness} <span className="text-slate-300 font-normal">×</span> {coil?.Width}</p>
                            </div>
                          </div>

                          <div className="flex-1">
                            {/* Spec Header */}
                            <div className="px-6 py-2.5 bg-slate-50/50 border-b border-slate-50 flex justify-between items-center print:border-slate-300 print:bg-white">
                              <div className="flex items-center gap-2">
                                <Hash className="w-3 h-3 text-slate-300" />
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Process Parameters</span>
                              </div>
                              <span className="text-[9px] font-bold text-slate-900 bg-white border border-slate-100 px-2 py-0.5 rounded shadow-sm">{group.machine}</span>
                            </div>

                            {/* Spec Grid */}
                            <div className="grid grid-cols-2 md:grid-cols-5 divide-x divide-slate-100 h-full print:divide-slate-300">
                              <div className="p-5">
                                <span className="text-[9px] font-black text-slate-400 uppercase block mb-1">THK</span>
                                <span className="text-lg font-bold text-slate-900">{coil?.Thickness || '-'} <span className="text-[10px] font-normal text-slate-300 ml-1">MM</span></span>
                              </div>
                              {item.Machine_Type !== 'No4_Mirror' && (
                                <div className="p-5">
                                  <span className="text-[9px] font-black text-slate-400 uppercase block mb-1">OUTPUT L</span>
                                  <span className="text-lg font-bold text-slate-900">{item.meta?.outputLength || '-'} <span className="text-[10px] font-normal text-slate-300 ml-1">MM</span></span>
                                </div>
                              )}
                              <div className="p-5">
                                <span className="text-[9px] font-black text-slate-400 uppercase block mb-1">OUTPUT W</span>
                                <span className="text-lg font-bold text-slate-900">{item.meta?.outputWidth || coil?.Width} <span className="text-[10px] font-normal text-slate-300 ml-1">MM</span></span>
                              </div>
                              <div className="p-5 bg-slate-50/20 print:bg-white min-w-[140px]">
                                <span className="text-[9px] font-black text-emerald-600 uppercase block mb-1">MODULES</span>
                                <div className="font-bold text-emerald-700 text-lg leading-tight">
                                  {item.meta?.outputQuantity || '-'} <span className="text-[10px] opacity-60 ml-1">PCS</span>
                                  <div className="mt-1 space-y-0.5">
                                    {item.meta?.wtPerUnit && (
                                      <p className="text-[10px] font-bold text-slate-500 block">
                                        {item.meta.wtPerUnit.toFixed(2)} <span className="text-[8px] opacity-70">KG/UNIT</span>
                                      </p>
                                    )}
                                    {item.meta?.targetWeight && (
                                      <p className="text-[11px] font-black text-slate-900 block">
                                        {item.meta.targetWeight.toFixed(2)} <span className="text-[9px] opacity-70">TOTAL KG</span>
                                      </p>
                                    )}
                                  </div>
                                </div>
                              </div>
                              <div className="p-5 bg-amber-50/10 print:bg-white">
                                <span className="text-[9px] font-black text-amber-600/60 uppercase block mb-1">OPERATOR NOTES</span>
                                <p className="text-[11px] font-semibold text-slate-600 leading-tight italic">
                                  {item.Cut_Size_Details.split('Note:')[1] || 'No special instructions provided'}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Actions & Meta */}
                  <div className="no-print pt-8 border-t border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-4">
                    <div className="flex items-center gap-6">
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${group.status === 'Completed' ? 'bg-emerald-500' : group.status === 'In Progress' ? 'bg-indigo-500 animate-pulse' : 'bg-amber-500'}`} />
                        <span className="text-[11px] font-bold text-slate-700 uppercase tracking-widest">{group.status}</span>
                      </div>
                      <div className="h-3 w-[1px] bg-slate-200"></div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{group.date}</span>
                    </div>

                    <div className="flex items-center gap-3 w-full sm:w-auto">
                      {group.status === 'Pending' && (
                        <button
                          onClick={(e) => { e.stopPropagation(); group.items.forEach(i => onUpdateStatus(i.Plan_ID, 'In Progress')); }}
                          className="flex-1 sm:flex-none bg-indigo-600 text-white px-10 py-3.5 rounded-xl font-bold uppercase text-[11px] tracking-widest shadow-xl shadow-indigo-600/10 hover:bg-indigo-700 active:scale-95 transition-all flex items-center justify-center gap-2"
                        >
                          <Monitor className="w-4.5 h-4.5" />
                          Start Processing
                        </button>
                      )}
                      {group.status === 'In Progress' && (
                        <button
                          onClick={(e) => { e.stopPropagation(); group.items.forEach(i => onUpdateStatus(i.Plan_ID, 'Completed')); }}
                          className="flex-1 sm:flex-none bg-slate-900 text-white px-10 py-3.5 rounded-xl font-bold uppercase text-[11px] tracking-widest shadow-xl shadow-slate-900/10 hover:bg-slate-800 active:scale-95 transition-all flex items-center justify-center gap-2"
                        >
                          <CheckCircle className="w-4.5 h-4.5 text-emerald-400" />
                          Mark as Completed
                        </button>
                      )}
                      {group.status === 'Completed' && (
                        <button
                          onClick={(e) => { e.stopPropagation(); group.items.forEach(i => onUpdateStatus(i.Plan_ID, 'Pending')); }}
                          className="flex-1 sm:flex-none text-slate-400 font-bold uppercase text-[10px] hover:text-slate-900 hover:bg-slate-100 px-6 py-2.5 rounded-xl flex items-center justify-center gap-2 transition-all"
                        >
                          <Undo2 className="w-4 h-4" />
                          Re-open Workflow
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Informal Branding Footer (Print Only) */}
                  <div className="hidden print:grid grid-cols-2 gap-16 mt-20 px-4">
                    <div className="border-t border-slate-950 pt-3 text-center">
                      <p className="text-[10px] font-black uppercase tracking-widest">Supervisor Sign-off</p>
                    </div>
                    <div className="border-t border-slate-950 pt-3 text-center">
                      <p className="text-[10px] font-black uppercase tracking-widest">Quality Assurance</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Empty State */}
      {!groupedJobs.length && (
        <div className="py-24 flex flex-col items-center justify-center text-center">
          <div className="w-20 h-20 bg-white border border-slate-100 rounded-3xl flex items-center justify-center mb-6 shadow-sm">
            <ClipboardList className="w-8 h-8 text-slate-200" />
          </div>
          <h3 className="text-xl font-semibold text-slate-900">Pipeline is currently empty</h3>
          <p className="text-sm text-slate-500 font-medium mt-1 max-w-xs">New jobs from the planner will appear here for manufacturing oversight.</p>
        </div>
      )}
    </div>
  );
};

export default JobQueue;
