import { GeminiInsights } from '../types';

export const getIndustryInsights = async (industry: string, position: string): Promise<GeminiInsights | null> => {
  try {
    const response = await fetch('/api/gemini', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ industry, position }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Błąd serwera proxy Gemini');
    }

    const insights: GeminiInsights = await response.json();
    return insights;

  } catch (error) {
    console.error("Błąd podczas komunikacji z serwerem proxy Gemini:", error);
    return null;
  }
};
