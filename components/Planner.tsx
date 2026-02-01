import React, { useState, useMemo } from 'react';
import {
  Scissors,
  Layers,
  Sparkles,
  Building2,
  Flag,
  AlertTriangle,
  Info,
  Search,
  Package,
  Check,
  ClipboardList,
  ArrowRight,
  Hash,
  ChevronRight,
  Plus
} from 'lucide-react';
import { StockData, MachineType, Priority, BatchJobInput, ProductionPlan } from '../types';
import { MACHINE_CONFIGS } from '../constants';

interface PlannerProps {
  inventory: StockData[];
  onAddPlan: (plan: ProductionPlan) => void;
}

const Planner: React.FC<PlannerProps> = ({ inventory, onAddPlan }) => {
  const [selectedMachine, setSelectedMachine] = useState<MachineType>('CTL');
  const [selectedParty, setSelectedParty] = useState<string>('');
  const [selectedCoilIds, setSelectedCoilIds] = useState<string[]>([]);
  const [coilSearch, setCoilSearch] = useState('');
  const [selectedPriority, setSelectedPriority] = useState<Priority>('Medium');
  const [showSuccess, setShowSuccess] = useState(false);
  const [jobInputs, setJobInputs] = useState<Record<string, BatchJobInput>>({});

  const parties = useMemo(() => Array.from(new Set(inventory.map(c => c.Client))).sort(), [inventory]);

  const availableCoils = useMemo(() => {
    if (!selectedParty) return [];
    let coils = inventory.filter(c => c.Client === selectedParty && c.Balance > 0);
    if (coilSearch.trim()) {
      const query = coilSearch.toLowerCase();
      coils = coils.filter(c => c.Coil_No.toLowerCase().includes(query));
    }
    return coils;
  }, [inventory, selectedParty, coilSearch]);

  const toggleCoil = (coil: StockData) => {
    const isSelected = selectedCoilIds.includes(coil.Coil_No);
    if (isSelected) {
      setSelectedCoilIds(prev => prev.filter(id => id !== coil.Coil_No));
      const newInputs = { ...jobInputs };
      delete newInputs[coil.Coil_No];
      setJobInputs(newInputs);
    } else {
      setSelectedCoilIds(prev => [...prev, coil.Coil_No]);
      setJobInputs(prev => ({
        ...prev,
        [coil.Coil_No]: { outputLength: '', outputWidth: '', quantity: '', targetWeight: '', notes: '' }
      }));
    }
  };

  const calculateWeights = (id: string) => {
    const coil = inventory.find(c => c.Coil_No === id);
    const input = jobInputs[id];
    if (!coil || !input) return { perUnit: 0, total: 0 };

    if (selectedMachine === 'CTL') {
      const length = parseFloat(input.outputLength) || 0;
      const qty = parseFloat(input.quantity) || 0;
      const wtPerSheet = (coil.Thickness * coil.Width * length * 7.85) / 1000000;
      return {
        perUnit: wtPerSheet,
        total: wtPerSheet * qty
      };
    } else if (selectedMachine === 'Slitting') {
      const widths = input.outputWidth.split(/[, ]+/).map(w => parseFloat(w)).filter(w => !isNaN(w));
      const totalWidthUsed = widths.reduce((a, b) => a + b, 0);
      const numSlits = parseFloat(input.quantity) || widths.length || 1;
      const totalWt = (totalWidthUsed / coil.Width) * coil.Balance;
      return {
        perUnit: totalWt / numSlits,
        total: totalWt
      };
    }
    return { perUnit: 0, total: 0 };
  };

  const updateJobInput = (coilNo: string, field: keyof BatchJobInput, value: string) => {
    setJobInputs(prev => ({
      ...prev,
      [coilNo]: { ...prev[coilNo], [field]: value }
    }));
  };

  const handleCommitBatch = () => {
    if (selectedCoilIds.length === 0) return;
    const batchId = `BATCH-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
    selectedCoilIds.forEach(coilId => {
      const coil = inventory.find(c => c.Coil_No === coilId);
      const inputs = jobInputs[coilId];
      if (!coil || !inputs) return;

      const weights = calculateWeights(coilId);
      let details = "";
      if (selectedMachine === 'CTL') details += `Length: ${inputs.outputLength}mm`;
      if (selectedMachine === 'Slitting') details += `Slit Sizes: ${inputs.outputWidth}mm`;
      if (inputs.quantity) details += `${details ? ', ' : ''}Qty: ${inputs.quantity}`;
      details += `${details ? ', ' : ''}Weight: ${weights.total.toFixed(0)}kg`;
      if (inputs.notes) details += `${details ? '. ' : ''}Note: ${inputs.notes}`;

      onAddPlan({
        Plan_ID: `PLAN-${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
        Batch_ID: batchId,
        Date: new Date().toISOString().split('T')[0],
        Party_Selector: coil.Client,
        Coil_Selector: coil.Coil_No,
        Machine_Type: selectedMachine,
        Operator_Name: 'Unassigned',
        Status: 'Pending',
        Priority: selectedPriority,
        createdAt: new Date().toISOString(),
        Cut_Size_Details: details,
        meta: {
          outputLength: inputs.outputLength ? parseFloat(inputs.outputLength) : undefined,
          outputWidth: inputs.outputWidth ? inputs.outputWidth : undefined,
          outputQuantity: inputs.quantity ? parseFloat(inputs.quantity) : undefined,
          targetWeight: weights.total,
          wtPerUnit: weights.perUnit
        }
      });
    });
    setSelectedCoilIds([]);
    setJobInputs({});
    setCoilSearch('');
    setSelectedParty('');
    setSelectedPriority('Medium');
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  return (
    <div className="space-y-8 pb-20">
      {/* Toast Notification */}
      {showSuccess && (
        <div className="fixed top-8 left-1/2 -translate-x-1/2 z-[100] animate-in slide-in-from-top-4 duration-300">
          <div className="bg-slate-950 text-white px-6 py-3 rounded-full flex items-center gap-3 shadow-2xl">
            <div className="w-5 h-5 bg-emerald-500 rounded-full flex items-center justify-center">
              <Check className="w-3 h-3 text-white" />
            </div>
            <span className="text-sm font-semibold">Batch scheduled successfully</span>
          </div>
        </div>
      )}

      {/* Config Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Machine Toggle */}
        <div className="bg-white p-6 rounded-2xl border border-[#f2f2f4] shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">Unit Identification</p>
          <div className="flex bg-slate-50 p-1.5 rounded-xl border border-slate-100">
            {(Object.keys(MACHINE_CONFIGS) as MachineType[]).map((m) => (
              <button
                key={m}
                onClick={() => setSelectedMachine(m)}
                className={`flex-1 py-2.5 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-2 ${selectedMachine === m
                  ? 'bg-white text-slate-900 shadow-sm border border-slate-200'
                  : 'text-slate-400 hover:text-slate-600'
                  }`}
              >
                {m === 'CTL' && <Scissors className="w-3.5 h-3.5" />}
                {m === 'Slitting' && <Layers className="w-3.5 h-3.5" />}
                {m === 'No4_Mirror' && <Sparkles className="w-3.5 h-3.5" />}
                {MACHINE_CONFIGS[m].label}
              </button>
            ))}
          </div>
        </div>

        {/* Customer Select */}
        <div className="bg-white p-6 rounded-2xl border border-[#f2f2f4] shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">Source Material Owner</p>
          <div className="relative">
            <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
            <select
              className="w-full pl-11 pr-10 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 outline-none focus:border-slate-400 appearance-none"
              value={selectedParty}
              onChange={(e) => { setSelectedParty(e.target.value); setSelectedCoilIds([]); }}
            >
              <option value="">Choose Customer</option>
              {parties.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
        </div>

        {/* Priority Toggle */}
        <div className="bg-white p-6 rounded-2xl border border-[#f2f2f4] shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">Scheduling Tier</p>
          <div className="flex gap-2">
            {[
              { id: 'Very High', icon: Flag, color: 'text-rose-500' },
              { id: 'High', icon: AlertTriangle, color: 'text-amber-500' },
              { id: 'Medium', icon: Info, color: 'text-blue-500' }
            ].map(p => (
              <button
                key={p.id}
                onClick={() => setSelectedPriority(p.id as Priority)}
                className={`flex-1 p-3 rounded-xl border transition-all flex flex-col items-center gap-1 ${selectedPriority === p.id
                  ? 'bg-slate-50 border-slate-200 shadow-sm'
                  : 'border-transparent text-slate-400 hover:bg-slate-50'
                  }`}
              >
                <p.icon className={`w-4 h-4 ${selectedPriority === p.id ? p.color : ''}`} />
                <span className="text-[10px] font-bold uppercase">{p.id.split(' ')[0]}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Workspace */}
      {selectedParty ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

          {/* Inventory Sidebar (4/10) */}
          <div className="lg:col-span-3 space-y-4">
            <div className="bg-white p-6 rounded-2xl border border-[#f2f2f4] shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-slate-900">Source Coils</h3>
                <span className="text-[10px] font-bold text-slate-400 uppercase">{availableCoils.length} Ready</span>
              </div>
              <div className="relative mb-6">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-300" />
                <input
                  type="text"
                  placeholder="Find Coil ID..."
                  className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-100 rounded-lg text-xs font-semibold outline-none focus:border-slate-300"
                  value={coilSearch}
                  onChange={e => setCoilSearch(e.target.value)}
                />
              </div>
              <div className="space-y-2 max-h-[480px] overflow-y-auto pr-2 custom-scrollbar">
                {availableCoils.map(c => {
                  const isSelected = selectedCoilIds.includes(c.Coil_No);
                  return (
                    <div
                      key={c.Coil_No}
                      onClick={() => toggleCoil(c)}
                      className={`p-4 rounded-xl border transition-all cursor-pointer group flex items-center justify-between ${isSelected ? 'bg-slate-900 border-slate-900 ring-4 ring-slate-100' : 'bg-white border-slate-100 hover:border-slate-200'
                        }`}
                    >
                      <div>
                        <p className={`text-sm font-bold tracking-tight ${isSelected ? 'text-white' : 'text-slate-900'}`}>{c.Coil_No}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className={`text-[10px] font-semibold uppercase ${isSelected ? 'text-slate-400' : 'text-slate-300'}`}>{c.Thickness}mm × {c.Width}mm</span>
                          <div className={`w-1 h-1 rounded-full ${isSelected ? 'bg-slate-700' : 'bg-slate-100'}`}></div>
                          <span className={`text-[10px] font-bold ${isSelected ? 'text-emerald-400' : 'text-emerald-600'}`}>{c.Balance.toLocaleString()} KG</span>
                        </div>
                      </div>
                      <div className={`w-5 h-5 rounded-lg border transition-all flex items-center justify-center ${isSelected ? 'bg-white border-white' : 'border-slate-200 group-hover:border-slate-400'
                        }`}>
                        {isSelected && <Plus className="w-3 h-3 text-slate-900" />}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Worksheet (9/12) */}
          <div className="lg:col-span-9 bg-white p-8 rounded-2xl border border-[#f2f2f4] shadow-sm min-h-[500px] flex flex-col">
            <div className="flex justify-between items-center mb-8">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-center">
                  <ClipboardList className="w-5 h-5 text-slate-400" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-slate-900">Production Specification</h3>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">Define output parameters</p>
                </div>
              </div>
              {selectedCoilIds.length > 0 && (
                <div className="px-3 py-1 bg-slate-950 text-white rounded-lg text-[10px] font-bold uppercase tracking-wider">
                  {selectedCoilIds.length} Work Units
                </div>
              )}
            </div>

            {selectedCoilIds.length > 0 ? (
              <div className="flex-1 flex flex-col">
                <div className="flex-1 overflow-x-auto">
                  <table className="w-full text-left text-sm whitespace-nowrap">
                    <thead>
                      <tr className="border-b border-slate-100">
                        <th className="py-4 pr-6 font-bold text-slate-300 text-[10px] uppercase tracking-widest">Coil Identity</th>
                        {(selectedMachine === 'CTL' || selectedMachine === 'No4_Mirror') && selectedMachine !== 'No4_Mirror' && <th className="py-4 px-6 font-bold text-slate-300 text-[10px] uppercase tracking-widest text-center">Length (MM)</th>}
                        {selectedMachine === 'Slitting' && <th className="py-4 px-6 font-bold text-slate-300 text-[10px] uppercase tracking-widest text-center">Slit Widths</th>}
                        <th className="py-4 px-6 font-bold text-slate-300 text-[10px] uppercase tracking-widest text-center">{selectedMachine === 'Slitting' ? 'No Of Slits' : 'Sheets'}</th>
                        <th className="py-4 px-6 font-bold text-slate-300 text-[10px] uppercase tracking-widest text-center">{selectedMachine === 'Slitting' ? 'Wt Per Slit' : 'Wt Per Sheet'}</th>
                        <th className="py-4 px-6 font-bold text-slate-300 text-[10px] uppercase tracking-widest text-center">Total Weight</th>
                        <th className="py-4 pl-6 font-bold text-slate-300 text-[10px] uppercase tracking-widest">Instruction</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#f8f8f9]">
                      {selectedCoilIds.map(id => {
                        const coil = inventory.find(c => c.Coil_No === id);
                        const input = jobInputs[id];
                        return (
                          <tr key={id}>
                            <td className="py-5 pr-6">
                              <span className="font-bold text-slate-900">{id}</span>
                              <p className="text-[10px] text-slate-400 font-medium">{coil?.Thickness}mm × {coil?.Width}mm</p>
                            </td>
                            {selectedMachine === 'CTL' && selectedMachine !== 'No4_Mirror' && (
                              <td className="py-5 px-6 text-center">
                                <input type="number" placeholder="Length" className="w-24 p-2.5 bg-slate-50 border-2 border-transparent focus:border-slate-900 focus:bg-white rounded-xl outline-none text-slate-900 font-bold text-center transition-all" value={input?.outputLength} onChange={e => updateJobInput(id, 'outputLength', e.target.value)} />
                              </td>
                            )}
                            {selectedMachine === 'Slitting' && (
                              <td className="py-5 px-6 text-center">
                                <input type="text" placeholder="20, 30..." className="w-full min-w-[140px] p-2.5 bg-slate-50 border-2 border-transparent focus:border-slate-900 focus:bg-white rounded-xl outline-none text-slate-900 font-bold text-center transition-all" value={input?.outputWidth} onChange={e => updateJobInput(id, 'outputWidth', e.target.value)} />
                              </td>
                            )}
                            <td className="py-5 px-6 text-center">
                              <input type="number" placeholder="00" className="w-16 p-2.5 bg-slate-50 border-2 border-transparent focus:border-slate-900 focus:bg-white rounded-xl outline-none text-slate-900 font-bold text-center transition-all mx-auto" value={input?.quantity} onChange={e => updateJobInput(id, 'quantity', e.target.value)} />
                            </td>
                            <td className="py-5 px-6 text-center">
                              <div className="w-20 p-2.5 bg-slate-50 border-2 border-transparent rounded-xl text-slate-900 font-bold text-center mx-auto">
                                {calculateWeights(id).perUnit.toFixed(2)}
                              </div>
                            </td>
                            <td className="py-5 px-6 text-center">
                              <div className="w-20 p-2.5 bg-slate-50 border-2 border-transparent rounded-xl text-slate-900 font-bold text-center mx-auto">
                                {calculateWeights(id).total.toFixed(0)}
                              </div>
                            </td>
                            <td className="py-5 pl-6">
                              <input type="text" placeholder="Add specific notes..." className="w-full min-w-[160px] p-2.5 bg-slate-50 border-2 border-transparent focus:border-slate-900 focus:bg-white rounded-xl outline-none text-slate-700 font-medium transition-all" value={input?.notes} onChange={e => updateJobInput(id, 'notes', e.target.value)} />
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="pt-8 mt-8 border-t border-slate-100 flex items-center justify-end gap-4">
                  <button onClick={() => { setSelectedCoilIds([]); setJobInputs({}); }} className="px-6 py-3 text-xs font-bold text-slate-400 uppercase tracking-widest hover:text-rose-500 transition-colors">Discard</button>
                  <button
                    onClick={handleCommitBatch}
                    className="px-10 py-4 bg-slate-950 text-white rounded-xl font-bold text-xs uppercase tracking-widest shadow-xl shadow-slate-950/20 flex items-center gap-3 group hover:bg-slate-800 transition-all active:scale-95"
                  >
                    Publish Production Batch
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center py-20 opacity-30">
                <div className="p-10 bg-slate-50 rounded-[2rem] mb-6">
                  <Package className="w-12 h-12 text-slate-400" />
                </div>
                <h4 className="text-xl font-semibold text-slate-900">Worksheet Inactive</h4>
                <p className="text-sm font-medium text-slate-500 max-w-xs mt-2">
                  Start by selecting coils from the inventory panel to the left.
                </p>
              </div>
            )}
          </div>

        </div>
      ) : (
        <div className="bg-white border border-[#f2f2f4] rounded-[2rem] p-32 flex flex-col items-center justify-center text-center shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-slate-50/50 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-slate-50/50 rounded-full blur-[100px] translate-y-1/2 -translate-x-1/2"></div>

          <div className="w-20 h-20 bg-slate-50 border border-slate-100 rounded-[2rem] flex items-center justify-center mb-8 relative z-10 shadow-sm">
            <Building2 className="w-10 h-10 text-slate-300" />
          </div>

          <h3 className="text-2xl font-semibold text-slate-900 tracking-tight mb-2 relative z-10">Select Material Source</h3>
          <p className="text-slate-400 text-sm max-w-sm font-medium leading-relaxed relative z-10">
            Choose a machine type and customer from the top menu to initiate your production workspace.
          </p>
        </div>
      )}
    </div>
  );
};

export default Planner;
