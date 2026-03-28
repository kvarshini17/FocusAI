import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface AnalysisResult {
  summary: string;
  keyPoints: string[];
  actionItems: string[];
  importantInfo: {
    dates: string[];
    deadlines: string[];
    names: string[];
  };
}

export async function analyzeContent(content: string): Promise<AnalysisResult> {
  const model = "gemini-3-flash-preview";
  
  const response = await ai.models.generateContent({
    model,
    contents: content,
    config: {
      systemInstruction: `You are an AI productivity assistant. 
Analyze the provided content and extract structured insights.
Return the result in JSON format.`,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: { type: Type.STRING, description: "A concise summary (5 lines max)" },
          keyPoints: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING },
            description: "Key important points as a list"
          },
          actionItems: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING },
            description: "Actionable steps the user should take"
          },
          importantInfo: {
            type: Type.OBJECT,
            properties: {
              dates: { type: Type.ARRAY, items: { type: Type.STRING } },
              deadlines: { type: Type.ARRAY, items: { type: Type.STRING } },
              names: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["dates", "deadlines", "names"]
          }
        },
        required: ["summary", "keyPoints", "actionItems", "importantInfo"]
      }
    }
  });

  const text = response.text;
  if (!text) throw new Error("No response from AI");
  return JSON.parse(text) as AnalysisResult;
}

export async function generateToDoList(content: string): Promise<string[]> {
  const model = "gemini-3-flash-preview";
  
  const response = await ai.models.generateContent({
    model,
    contents: content,
    config: {
      systemInstruction: "Convert the following content into a clear and practical to-do list. Make tasks specific and actionable. Return as a JSON array of strings.",
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: { type: Type.STRING }
      }
    }
  });

  const text = response.text;
  if (!text) throw new Error("No response from AI");
  return JSON.parse(text) as string[];
}

export async function explainSimply(content: string): Promise<string> {
  const model = "gemini-3-flash-preview";
  
  const response = await ai.models.generateContent({
    model,
    contents: `Explain the following content in very simple terms like teaching a beginner: \n\n${content}`,
  });

  return response.text || "Could not generate explanation.";
}
