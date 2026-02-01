import { StockData, MachineType } from './types';

// Mock data matching the Google Sheet screenshot
export const MOCK_STOCK_DATA: StockData[] = [
  {
    Coil_No: "OLD H-818",
    Arrival_Date: "16/03/2023",
    Client: "JVL STEEL",
    Grade: "304",
    Finish: "",
    Thickness: 0.5,
    Width: 1250,
    Net_Weight: 2992,
    Balance: 2992
  },
  {
    Coil_No: "OLD H-819",
    Arrival_Date: "16/03/2023",
    Client: "JVL STEEL",
    Grade: "304",
    Finish: "",
    Thickness: 0.5,
    Width: 1250,
    Net_Weight: 2600,
    Balance: 2600
  },
  {
    Coil_No: "L-114",
    Arrival_Date: "16/03/2023",
    Client: "UNIQUE ALLOYS PVT LTD",
    Grade: "",
    Finish: "",
    Thickness: 1.95,
    Width: 1240,
    Net_Weight: 10385,
    Balance: 1285
  },
  {
    Coil_No: "B-326 A",
    Arrival_Date: "16/03/2023",
    Client: "UNIQUE ALLOYS PVT LTD",
    Grade: "",
    Finish: "",
    Thickness: 2.0,
    Width: 1250,
    Net_Weight: 10479,
    Balance: 3664
  },
  {
    Coil_No: "C-179 A",
    Arrival_Date: "16/03/2023",
    Client: "ENRICH UDHYOG",
    Grade: "JT",
    Finish: "N4P",
    Thickness: 0.9,
    Width: 1250,
    Net_Weight: 2675,
    Balance: 2675
  },
  {
    Coil_No: "C-447 A",
    Arrival_Date: "16/03/2023",
    Client: "IKON STAINLESS",
    Grade: "",
    Finish: "",
    Thickness: 0.3,
    Width: 1250,
    Net_Weight: 5000,
    Balance: 0
  },
  {
    Coil_No: "E-563 A",
    Arrival_Date: "16/03/2023",
    Client: "KRYSTEEL INDIA LLP",
    Grade: "304",
    Finish: "",
    Thickness: 0.5,
    Width: 1232,
    Net_Weight: 3200,
    Balance: 2070
  },
  {
    Coil_No: "F-494",
    Arrival_Date: "29/03/2023",
    Client: "KESHORAM",
    Grade: "304",
    Finish: "",
    Thickness: 1.2,
    Width: 1250,
    Net_Weight: 10110,
    Balance: 150
  }
];

export const MACHINE_CONFIGS: Record<MachineType, { color: string, label: string }> = {
  CTL: { color: 'bg-blue-600', label: 'Cut to Length (CTL)' },
  Slitting: { color: 'bg-orange-600', label: 'Slitting' },
  No4_Mirror: { color: 'bg-purple-600', label: 'No.4 / PVC' },
};

export const OPERATORS = [
  "Ramesh Kumar",
  "Suresh Singh",
  "Dinesh Patel",
  "Vijay Yadav"
];