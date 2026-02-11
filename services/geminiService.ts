
import { GoogleGenAI } from "@google/genai";
import { Snapshot, RuleMatch, ChatMessage, EquipmentData } from "../types";

const API_KEY = process.env.API_KEY || ''; 

const getClient = () => {
  if (!API_KEY) return null;
  return new GoogleGenAI({ apiKey: API_KEY });
};

export const getDiagnosis = async (snapshot: Snapshot, rules: RuleMatch[]): Promise<string> => {
  const ai = getClient();
  if (!ai) {
    await new Promise(resolve => setTimeout(resolve, 1500));
    return "### ⚠️ CONNECTIVITY ALERT\nNo API Key detected. Please ensure `process.env.API_KEY` is configured for high-fidelity diagnostic analysis.";
  }

  const systemInstruction = `You are a Senior Principal Reliability Engineer specializing in Industrial Asset Management.
  Your task is to provide high-precision root cause analysis (RCA) based on telemetry and standard industrial protocols (IEEE, IEC, ISO).
  
  CORE KNOWLEDGE DOMAINS:
  - Transformers: IEEE C57.104 (DGA Analysis), IEC 60076.
  - Induction Motors: ISO 10816 (Vibration Standards), NEMA MG-1, IEC 60034.
  - Switchgear (PCC/MCC): IEEE 1584 (Arc Flash), IEC 61439.

  ANALYSIS REQUIREMENTS:
  1. Analyze the correlation between thermal, electrical, and mechanical data.
  2. Format your response in clean Markdown. Use bold headers.
  3. Structure: 
     - **PRIMARY DIAGNOSIS**: Concise summary.
     - **TECHNICAL RCA**: Correlate at least 2 parameters (e.g., 'High H2 + Increased Oil Temp suggests incipient arcing').
     - **CRITICAL ACTIONS**: Numbered list of maintenance steps.
     - **SAFETY PROTOCOL**: Specific PPE and LOTO (Lock-Out Tag-Out) requirements.
  
  TONE: Professional, authoritative, and safety-first.`;

  const prompt = `
    EQUIPMENT: ${snapshot.equipmentType}
    CURRENT TELEMETRY: ${JSON.stringify(snapshot.data)}
    DETERMINISTIC ALARMS: ${JSON.stringify(rules.map(r => ({ code: r.ruleCode, detail: r.message })))}
    
    Perform a Deep-Dive Diagnostic Analysis.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview', // High quality model for STEM/Reasoning
      contents: prompt,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.1, 
        thinkingConfig: { thinkingBudget: 4000 }
      }
    });

    return response.text || "Analysis engine returned empty result.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "### ❌ SYSTEM ERROR\nThe diagnostic engine encountered a processing fault. Verify telemetry packet integrity.";
  }
};

export const sendChatResponse = async (
  currentData: EquipmentData,
  history: ChatMessage[], 
  userMessage: string,
  equipmentType: string
): Promise<string> => {
  const ai = getClient();
  if (!ai) return "AI services offline. Verify API configuration.";

  const historyContent = history
    .filter(h => h.role !== 'system')
    .map(h => ({
      role: h.role,
      parts: [{ text: h.content }]
    }));

  const systemInstruction = `You are the Lead Maintenance Consultant for an industrial facility.
  Current Asset: ${equipmentType}
  Current Telemetry: ${JSON.stringify(currentData)}
  
  OBJECTIVE: Provide actionable advice on testing, repair, or procurement.
  - Reference specific tests: Megger (Insulation Resistance), Tan-Delta, SFRA, Thermal Imaging.
  - Suggest specific PPE: Cat 2 or Cat 4 Arc Flash suits where appropriate.
  - Maintain a sophisticated, helpful engineering tone.`;

  try {
    const chat = ai.chats.create({
      model: 'gemini-3-pro-preview',
      history: historyContent,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.3,
      }
    });

    const result = await chat.sendMessage({ message: userMessage });
    return result.text || "Consultant unavailable.";
  } catch (error) {
    return "Signal lost. Re-synchronizing...";
  }
};
