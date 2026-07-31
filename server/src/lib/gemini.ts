import {
  GoogleGenAI
} from "@google/genai";

export const getGeminiClient = () => {
  const geminiApiKey =
    process.env.GEMINI_API_KEY;

  if (!geminiApiKey) {
    throw new Error(
      "GEMINI_API_KEY is missing from the environment variables."
    );
  }

  return new GoogleGenAI({
    apiKey: geminiApiKey
  });
};