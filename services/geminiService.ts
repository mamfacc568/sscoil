import { GoogleGenAI, Type } from "@google/genai";
import { MachineType } from '../types';

// Use process.env.API_KEY directly in the constructor as per @google/genai coding guidelines.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

interface ParsedJobInstruction {
  machine: MachineType;
  outputLength: number | null;
  outputWidth: string | null;
  targetWeight: number | null;
  quantity: number | null;
  notes: string;
}

export const parseJobInstruction = async (
  input: string, 
  coilContext: string
): Promise<ParsedJobInstruction | null> => {
  try {
    const model = "gemini-3-flash-preview";
    const prompt = `
      You are an expert production planner for Mahesh Fabrinox (Steel Coil Jobwork).
      
      Context: The user has selected a coil: ${coilContext}.
      User Input: "${input}"
      
      Task: Extract the production parameters into a structured JSON.
      
      Rules:
      1. Determine the 'machine' based on keywords:
         - "CTL", "Cut", "Sheet", "Length", "Katna" -> CTL
         - "Slit", "Slitting", "Patti", "Faadna" -> Slitting
         - "No4", "Matt", "Polish", "Mirror", "Glossy", "Finish" -> No4_Mirror
      2. If multiple widths are mentioned for slitting, put them in 'outputWidth' as a comma-separated string (e.g., "50, 100, 50").
      3. If it's CTL, put the length in 'outputLength'.
      4. If weight is mentioned, put in 'targetWeight'.
      5. If 'sheets' or count is mentioned, put in 'quantity'.
      6. Put any remaining details in 'notes'.
    `;

    // Utilizing ai.models.generateContent with responseSchema for robust JSON extraction.
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            machine: { type: Type.STRING, enum: ['CTL', 'Slitting', 'No4_Mirror'] },
            outputLength: { type: Type.NUMBER },
            outputWidth: { type: Type.STRING },
            targetWeight: { type: Type.NUMBER },
            quantity: { type: Type.NUMBER },
            notes: { type: Type.STRING },
          },
          required: ['machine', 'notes'],
        },
      },
    });

    // Access the text property directly on the response object.
    if (response.text) {
      return JSON.parse(response.text.trim()) as ParsedJobInstruction;
    }
    return null;

  } catch (error) {
    console.error("Gemini Parsing Error:", error);
    return null;
  }
};