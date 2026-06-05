import { ChatGroq } from '@langchain/groq';

export const getGroqLLM = (): ChatGroq => {
  const apiKey = process.env.GROQ_API_KEY;

  if (!apiKey) {
    throw new Error('[Groq] GROQ_API_KEY is not defined in environment variables.');
  }

  return new ChatGroq({
    model: 'llama-3.3-70b-versatile',
    temperature: 0.4,
    apiKey,
  });
};
