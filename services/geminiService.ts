
import { GoogleGenAI, Type } from "@google/genai";
import { GeminiInsights } from '../types';

if (!process.env.API_KEY) {
  console.error("API_KEY environment variable not set.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

const responseSchema = {
  type: Type.OBJECT,
  properties: {
    srednieWynagrodzenie: {
      type: Type.NUMBER,
      description: "Średnie miesięczne wynagrodzenie brutto dla danego stanowiska w podanej branży w Polsce, w PLN.",
    },
    kosztRekrutacjiProcent: {
      type: Type.NUMBER,
      description: "Szacowany średni koszt rekrutacji jako procent rocznego wynagrodzenia dla tego stanowiska.",
    },
    sredniWskaznikRotacji: {
      type: Type.NUMBER,
      description: "Średni roczny wskaźnik rotacji w procentach dla podanej branży w Polsce.",
    },
    czynnikiWplywajaceNaRotacje: {
      type: Type.ARRAY,
      description: "Lista 3-5 kluczowych czynników (jako stringi) wpływających na rotację pracowników na tym stanowisku w tej branży.",
      items: { type: Type.STRING },
    },
  },
  required: ["srednieWynagrodzenie", "kosztRekrutacjiProcent", "sredniWskaznikRotacji", "czynnikiWplywajaceNaRotacje"]
};

export const getIndustryInsights = async (industry: string, position: string): Promise<GeminiInsights | null> => {
  try {
    const prompt = `
      Biorąc pod uwagę branżę '${industry}' i stanowisko '${position}' w Polsce, podaj następujące dane.
      Zwróć odpowiedź wyłącznie w formacie JSON, zgodnie z podanym schematem.
      Nie dodawaj żadnych dodatkowych wyjaśnień ani formatowania markdown.
    `;
    
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
      },
    });

    const jsonText = response.text.trim();
    const insights = JSON.parse(jsonText);
    return insights as GeminiInsights;

  } catch (error) {
    console.error("Błąd podczas komunikacji z Gemini API:", error);
    return null;
  }
};
