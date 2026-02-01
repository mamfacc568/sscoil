export type MachineType = 'CTL' | 'Slitting' | 'No4_Mirror';
export type Priority = 'Very High' | 'High' | 'Medium';

export interface StockData {
  Coil_No: string;      // Matches 'Coil No'
  Arrival_Date: string; // Matches 'Arrival Date'
  Client: string;       // Matches 'Client'
  Grade: string;        // Matches 'Grade'
  Finish: string;       // Matches 'Finish'
  Thickness: number;    // Matches 'Thickness'
  Width: number;        // Matches 'Width'
  Net_Weight: number;   // Matches 'Coil weight Net'
  Balance: number;      // Matches 'Balance'
}

export interface ProductionPlan {
  Plan_ID: string;
  Batch_ID: string;
  Date: string;
  Party_Selector: string;
  Coil_Selector: string;
  Machine_Type: MachineType;
  Cut_Size_Details: string;
  Operator_Name: string;
  Status: 'Pending' | 'In Progress' | 'Completed';
  Priority: Priority;

  createdAt: string;    // Punch time
  startedAt?: string;   // Operator take time
  completedAt?: string; // Finish time

  meta?: {
    outputLength?: number;
    outputWidth?: string;
    outputQuantity?: number;
    targetWeight?: number;
    wtPerUnit?: number;
  };
}

export interface PlanDraft {
  coilId: string;
  machine: MachineType;
  operatorName: string;
  outputLength: string;
  outputWidth: string;
  targetWeight: string;
  quantity: string;
  notes: string;
}

export interface BatchJobInput {
  outputLength: string;
  outputWidth: string;
  quantity: string;
  targetWeight: string;
  notes: string;
}