import OpenAI from 'openai';
import { hasOpenAIEnv } from './env';

let openaiClient = null;

export function getOpenAIClient() {
  if (!hasOpenAIEnv()) return null;
  if (!openaiClient) {
    openaiClient = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }

  return openaiClient;
}
