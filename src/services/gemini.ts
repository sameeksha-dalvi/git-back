import "server-only";
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

export async function generateResponse(
  prompt: string,
  model: string
): Promise<string> {
  const response = await ai.interactions.create({
    model,
    input: prompt,
    store: false,
  });

  return response.output_text ?? "";
}