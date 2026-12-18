import { createGoogle } from '@ai-sdk/google';

export const google = createGoogle({
  apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY,
});

export const GOOGLE_MODELS = {
  geminiFlash: 'gemini-3.7-flash',
  geminiPro: 'gemini-3.1-pro-preview',
  geminiEmbedding: 'gemini-embedding-001',
} as const;

export type GoogleModel = (typeof GOOGLE_MODELS)[keyof typeof GOOGLE_MODELS];
