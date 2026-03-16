import { GoogleGenerativeAI, GenerativeModel } from '@google/generative-ai';

function getGenAI(): GoogleGenerativeAI {
  const key = process.env.GOOGLE_API_KEY;
  if (!key) {
    throw new Error('GOOGLE_API_KEY environment variable is not set. Copy .env.local.example to .env.local and add your key.');
  }
  return new GoogleGenerativeAI(key);
}

// Text model for grammar, lessons, evaluation
export function getTextModel(): GenerativeModel {
  return getGenAI().getGenerativeModel({
    model: 'gemini-3.1-flash-lite-preview',
    generationConfig: {
      temperature: 0.7,
      topK: 40,
      topP: 0.95,
      maxOutputTokens: 4096,
    },
  });
}

// Audio-capable model for pronunciation feedback
export function getAudioModel(): GenerativeModel {
  return getGenAI().getGenerativeModel({
    model: 'gemini-3.1-flash-lite-preview',
    generationConfig: {
      temperature: 0.4,
      maxOutputTokens: 2048,
    },
  });
}

// Strict model for exercise generation (lower temperature for accuracy)
export function getExerciseModel(): GenerativeModel {
  return getGenAI().getGenerativeModel({
    model: 'gemini-3.1-flash-lite-preview',
    generationConfig: {
      temperature: 0.3,
      maxOutputTokens: 4096,
    },
  });
}
