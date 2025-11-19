import { GoogleGenAI, Type, Schema } from "@google/genai";
import { AIAnalysisResult } from "../types";

// Helper to convert blob to base64
const fileToGenerativePart = async (file: File): Promise<{ inlineData: { data: string; mimeType: string } }> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = (reader.result as string).split(',')[1];
      resolve({
        inlineData: {
          data: base64String,
          mimeType: file.type,
        },
      });
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

export const generateSmartMetadata = async (files: File[]): Promise<AIAnalysisResult> => {
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing. Please configure the API key.");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  // Analyze up to the first 3 images to save tokens and get context
  const imagesToAnalyze = files.slice(0, 3);
  const imageParts = await Promise.all(imagesToAnalyze.map(fileToGenerativePart));

  const responseSchema: Schema = {
    type: Type.OBJECT,
    properties: {
      title: {
        type: Type.STRING,
        description: "A professional, concise title for the document based on the image content.",
      },
      subject: {
        type: Type.STRING,
        description: "A 1-sentence description of what the images contain.",
      },
      filename: {
        type: Type.STRING,
        description: "A short, kebab-case filename ending in .pdf (e.g., financial-report-2024.pdf).",
      },
    },
    required: ["title", "subject", "filename"],
  };

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash', // Using 2.5 Flash for multimodal efficiency
      contents: {
        parts: [
            ...imageParts,
            { text: "Analyze these images and suggest metadata for a PDF compilation. If they are documents, suggest a relevant title. If they are photos, describe the album." }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
      },
    });

    const text = response.text;
    if (!text) {
        throw new Error("No response from AI");
    }

    return JSON.parse(text) as AIAnalysisResult;
  } catch (error) {
    console.error("Gemini API Error:", error);
    // Fallback in case of error
    return {
      title: "Compiled Images",
      subject: "PDF generated from images",
      filename: "images.pdf"
    };
  }
};