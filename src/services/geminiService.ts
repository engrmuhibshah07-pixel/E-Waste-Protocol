import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface WasteAnalysis {
  materialType: string;
  isRecyclable: boolean;
  disposalInstructions: string;
  confidenceScore: number;
  segregationBin: string;
  hazardWarnings?: string;
}

export interface UpcyclingIdea {
  title: string;
  description: string;
  materialsNeeded: string[];
  difficulty: "Easy" | "Medium" | "Hard";
  timeEstimate: string;
  steps: string[];
}

export interface ImpactMetrics {
  co2Saved: number; // in kg
  waterSaved: number; // in liters
  landfillReduction: number; // in kg
  energySaved: number; // in kWh
}

export const geminiService = {
  async identifyWaste(base64Image: string): Promise<WasteAnalysis> {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Image,
              mimeType: "image/jpeg",
            },
          },
          {
            text: `Analyze this waste object. Provide identification in JSON format:
            {
              "materialType": "Plastic/Paper/etc",
              "isRecyclable": true/false,
              "disposalInstructions": "how to dispose",
              "confidenceScore": 0.95,
              "segregationBin": "Blue/Green/Yellow/etc",
              "hazardWarnings": "any danger?"
            }`,
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            materialType: { type: Type.STRING },
            isRecyclable: { type: Type.BOOLEAN },
            disposalInstructions: { type: Type.STRING },
            confidenceScore: { type: Type.NUMBER },
            segregationBin: { type: Type.STRING },
            hazardWarnings: { type: Type.STRING },
          },
          required: ["materialType", "isRecyclable", "disposalInstructions", "confidenceScore", "segregationBin"],
        },
      },
    });

    return JSON.parse(response.text || "{}");
  },

  async getUpcyclingIdeas(material: string): Promise<UpcyclingIdea[]> {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Generate 3 innovative upcycling ideas for ${material}. Provide in JSON array format with fields: title, description, materialsNeeded (array), difficulty (Easy/Medium/Hard), timeEstimate, steps (array).`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              description: { type: Type.STRING },
              materialsNeeded: { type: Type.ARRAY, items: { type: Type.STRING } },
              difficulty: { type: Type.STRING, enum: ["Easy", "Medium", "Hard"] },
              timeEstimate: { type: Type.STRING },
              steps: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ["title", "description", "materialsNeeded", "difficulty", "timeEstimate", "steps"],
          },
        },
      },
    });

    return JSON.parse(response.text || "[]");
  },

  async chatAssistant(message: string, history: { role: 'user' | 'model', content: string }[]): Promise<string> {
    const chat = ai.chats.create({
      model: "gemini-3-flash-preview",
      config: {
        systemInstruction: "You are the Waste-to-Value AI Assistant. You help users identify waste, recycle correctly, find upcycling ideas, and learn about sustainability. Be encouraging and practical.",
      },
      history: history.map(h => ({ role: h.role, parts: [{ text: h.content }] })),
    });

    const result = await chat.sendMessage({
      message: message,
    });
    return result.text || "I'm sorry, I couldn't process that.";
  },

  async getStartupIdea(material: string): Promise<string> {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `The user has access to a lot of ${material}. Suggest one unique, detailed circular economy startup idea that turns this waste into a high-value product or business. Include market potential and initial steps.`,
    });
    return response.text || "";
  },

  async estimateValue(material: string): Promise<{ scrapValue: string; resaleValue: string; justification: string }> {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Estimate the current market scrap and resale value for ${material} (per kg or per item). Return in JSON format:
      {
        "scrapValue": "$X.XX",
        "resaleValue": "$X.XX",
        "justification": "why these values?"
      }`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            scrapValue: { type: Type.STRING },
            resaleValue: { type: Type.STRING },
            justification: { type: Type.STRING },
          },
          required: ["scrapValue", "resaleValue", "justification"],
        },
      },
    });
    return JSON.parse(response.text || "{}");
  }
};
