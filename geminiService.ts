import { GoogleGenAI, Type } from '@google/genai';
import { AIFeedback } from '../types';

export const generateReviewFeedback = async (
  reflection: string,
  stats: { totalTasks: number; completedTasks: number; totalReading: number; completedReading: number }
): Promise<AIFeedback | null> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
    
    const prompt = `
      You are an encouraging, insightful personal coach. Analyze the user's daily reflection and their task completion stats to provide a brief, uplifting summary.
      
      User Stats Today:
      - Daily Tasks: ${stats.completedTasks}/${stats.totalTasks} completed.
      - Reading Tasks: ${stats.completedReading}/${stats.totalReading} completed.
      
      User's Reflection:
      "${reflection}"
      
      Provide your response strictly matching the requested JSON schema.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            moodEmoji: {
              type: Type.STRING,
              description: 'A single emoji that best represents the overall mood or achievement level of the day.',
            },
            summary: {
              type: Type.STRING,
              description: 'A 1-2 sentence encouraging summary of their day based on reflection and stats.',
            },
            actionableTip: {
              type: Type.STRING,
              description: 'One short, highly actionable tip for tomorrow to maintain momentum or improve.',
            }
          },
          required: ['moodEmoji', 'summary', 'actionableTip']
        }
      }
    });

    if (response.text) {
      try {
        const parsed = JSON.parse(response.text) as AIFeedback;
        return parsed;
      } catch (e) {
        console.error("Failed to parse JSON response from Gemini", e);
        return null;
      }
    }
    return null;
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    return null;
  }
};