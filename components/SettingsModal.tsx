import React, { useState } from 'react';
import { X, Link, CheckCircle2, AlertCircle, Database, Lock } from 'lucide-react';

interface SettingsModalProps {
    isOpen: boolean;
    onClose: () => void;
    appScriptUrl: string;
    onSave: (url: string) => { success: boolean; message?: string };
}

const SettingsModal: React.FC<SettingsModalProps> = ({
    isOpen,
    onClose,
    appScriptUrl,
    onSave
}) => {
    const [tempUrl, setTempUrl] = useState(appScriptUrl);
    const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
    const [errorMessage, setErrorMessage] = useState('');

    if (!isOpen) return null;

    const handleSave = () => {
        const result = onSave(tempUrl);
        if (result.success) {
            setStatus('success');
            setTimeout(() => {
                setStatus('idle');
                onClose();
            }, 1500);
        } else {
            setStatus('error');
            setErrorMessage(result.message || 'Verification failed');
            setTimeout(() => setStatus('idle'), 3000);
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-300">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-300 border border-slate-200/50">
                <div className="p-8 border-b border-slate-50 flex justify-between items-center bg-[#fcfcfd]">
                    <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-white border border-slate-200 rounded-xl flex items-center justify-center shadow-sm">
                            <Database className="w-5 h-5 text-slate-400" />
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-slate-900">Data Integration</h3>
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">External synchronization settings</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-slate-50 text-slate-300 hover:text-slate-600 rounded-xl transition-colors">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                <div className="p-8 space-y-8">
                    <div className="space-y-4">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                            <Link className="w-3.5 h-3.5" />
                            Source Endpoint URL
                        </label>
                        <div className="relative group">
                            <input
                                type="text"
                                value={tempUrl}
                                onChange={e => setTempUrl(e.target.value)}
                                className={`w-full p-4 bg-slate-50 border-2 rounded-xl font-mono text-xs outline-none transition-all ${status === 'error' ? 'border-rose-100 ring-4 ring-rose-50' : 'focus:border-slate-900 focus:bg-white border-[#f2f2f4]'
                                    }`}
                                placeholder="https://script.google.com/..."
                            />
                        </div>
                        {status === 'error' && (
                            <div className="flex items-center gap-2 text-rose-500 text-[11px] font-bold uppercase tracking-tight">
                                <AlertCircle className="w-3.5 h-3.5" />
                                {errorMessage}
                            </div>
                        )}
                    </div>

                    <div className="bg-slate-50 border border-slate-100 p-6 rounded-2xl flex items-start gap-4">
                        <div className="p-2 bg-white rounded-lg shadow-sm">
                            <Lock className="w-4 h-4 text-slate-400" />
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed font-medium">
                            Ensure your Google Apps Script is deployed as a Web App with access set to "Anyone". This link bridges your master sheet with this planner.
                        </p>
                    </div>

                    <button
                        onClick={handleSave}
                        disabled={status === 'success'}
                        className={`w-full py-4 font-bold text-xs uppercase tracking-[0.2em] rounded-xl transition-all shadow-xl flex items-center justify-center gap-3 ${status === 'success'
                                ? 'bg-emerald-500 text-white shadow-emerald-200'
                                : 'bg-slate-950 text-white hover:bg-slate-800 shadow-slate-900/20 active:scale-[0.98]'
                            }`}
                    >
                        {status === 'success' ? (
                            <><CheckCircle2 className="w-4.5 h-4.5" /> Handshake Verified</>
                        ) : 'Deploy & Synchronize Node'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default SettingsModal;
