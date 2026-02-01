import { useState, useEffect, useCallback, useMemo } from 'react';
import { ProductionPlan, StockData, MachineType, Priority } from '../types';
import { MOCK_STOCK_DATA } from '../constants';

export const useProductionData = () => {
  const [plans, setPlans] = useState<ProductionPlan[]>(() => {
    const saved = localStorage.getItem('mf_plans');
    return saved ? JSON.parse(saved) : [];
  });

  const [inventory, setInventory] = useState<StockData[]>(() => {
    const saved = localStorage.getItem('mf_inventory');
    return saved ? JSON.parse(saved) : MOCK_STOCK_DATA;
  });

  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string>(localStorage.getItem('mf_last_sync') || 'Never');
  const [appScriptUrl, setAppScriptUrl] = useState(localStorage.getItem('mf_app_script_url') || '');

  useEffect(() => {
    localStorage.setItem('mf_plans', JSON.stringify(plans));
  }, [plans]);

  const addPlan = (plan: ProductionPlan) => {
    setPlans(prev => [plan, ...prev]);
  };

  const deletePlan = (id: string) => {
    setPlans(prev => prev.filter(p => p.Plan_ID !== id));
  };

  const updatePlanStatus = (id: string, status: ProductionPlan['Status']) => {
    setPlans(prev => prev.map(p => {
      if (p.Plan_ID === id) {
        const updates: Partial<ProductionPlan> = { Status: status };
        if (status === 'In Progress' && !p.startedAt) {
          updates.startedAt = new Date().toISOString();
        } else if (status === 'Completed' && !p.completedAt) {
          updates.completedAt = new Date().toISOString();
          // If it was never 'started' explicitly, set it now to have a valid duration (0)
          if (!p.startedAt) updates.startedAt = updates.completedAt;
        }
        return { ...p, ...updates };
      }
      return p;
    }));
  };

  const syncInventory = useCallback(async (targetUrl: string, isManual: boolean = false) => {
    if (!targetUrl) return;
    setIsSyncing(true);
    try {
      const response = await fetch(targetUrl);
      if (!response.ok) throw new Error("Connection failed");
      const rows = await response.json();

      const headers = rows[0].map((h: any) => h.toString().trim().toLowerCase());
      const findIdx = (name: string) => headers.indexOf(name);

      const colMap = {
        coilNo: findIdx('coil no'),
        client: findIdx('client'),
        grade: findIdx('grade'),
        finish: findIdx('finish'),
        thickness: findIdx('thickness'),
        width: findIdx('width'),
        netWeight: findIdx('coil weight net'),
        balance: findIdx('balance')
      };

      const newInventory: StockData[] = rows.slice(1).map((row: any[]) => ({
        Coil_No: row[colMap.coilNo]?.toString() || '',
        Client: row[colMap.client]?.toString() || '',
        Grade: row[colMap.grade]?.toString() || '',
        Finish: row[colMap.finish]?.toString() || '',
        Thickness: parseFloat(row[colMap.thickness]) || 0,
        Width: parseFloat(row[colMap.width]) || 0,
        Net_Weight: parseFloat(row[colMap.netWeight]) || 0,
        Balance: parseFloat(row[colMap.balance]) || 0,
        Arrival_Date: ''
      })).filter((c: StockData) => c.Coil_No && c.Balance > 0);

      setInventory(newInventory);
      localStorage.setItem('mf_inventory', JSON.stringify(newInventory));
      const timeStr = new Date().toLocaleTimeString();
      setLastSyncedAt(timeStr);
      localStorage.setItem('mf_last_sync', timeStr);

      if (isManual) {
        // We can handle success feedback here or return it
      }
      return true;
    } catch (err) {
      console.error("Sync error:", err);
      if (isManual) alert("Google Sheet Sync Error: Link check karein.");
      return false;
    } finally {
      setIsSyncing(false);
    }
  }, []);

  const saveSettings = (url: string) => {
    if (!url.startsWith('https://script.google.com')) {
      return { success: false, message: "Sahi Apps Script URL dalein." };
    }
    localStorage.setItem('mf_app_script_url', url);
    setAppScriptUrl(url);
    return { success: true };
  };

  return {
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
  };
};
