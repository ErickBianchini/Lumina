import { GoogleGenAI } from "@google/genai";
import { Transaction } from "../types";

// NOTE: In a production app, you'd proxy this through a backend.
// For this frontend demo, we rely on the environment variable.
// The user provided instructions say API_KEY is in process.env.API_KEY

export const analyzeFinances = async (transactions: Transaction[], monthName: string) => {
  if (!process.env.GEMINI_API_KEY) {
    console.warn("GEMINI_API_KEY not found in env.");
    return "A chave da API Gemini não está configurada.";
  }

  // Load model preference from settings
  let modelName = 'gemini-3.5-flash';
  const stored = localStorage.getItem('lumina_app_settings');
  if (stored) {
    try {
      const parsed = JSON.parse(stored);
      if (parsed.geminiModel === 'pro') {
        modelName = 'gemini-3.1-pro-preview';
      }
    } catch (e) {
      console.error("Failed to parse gemini model setting", e);
    }
  }

  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

  // Prepare data for prompt
  const simplifiedTransactions = transactions.map(t => ({
    date: t.date,
    amount: t.amount,
    category: t.category,
    type: t.type,
    description: t.description
  }));

  const prompt = `
    Você é um consultor financeiro pessoal experiente. Analise os seguintes dados financeiros para o mês de ${monthName}.
    
    Dados das transações (JSON):
    ${JSON.stringify(simplifiedTransactions)}

    Por favor, forneça:
    1. Um breve resumo da saúde financeira deste mês.
    2. Identifique os maiores gastos (categorias ou itens específicos).
    3. Dê 2-3 conselhos acionáveis para economizar dinheiro com base nesses dados específicos.
    4. Seja encorajador, mas realista. Use formatação Markdown para titulos e listas.
    Responda em Português do Brasil.
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: prompt,
    });

    return response.text;
  } catch (error) {
    console.error("Error fetching Gemini insights:", error);
    return "Desculpe, não consegui analisar suas finanças no momento. Tente novamente mais tarde.";
  }
};