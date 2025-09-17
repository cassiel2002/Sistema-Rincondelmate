import OpenAI from 'openai';
import * as path from 'path';
import * as dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { createRequire } from 'node:module';

// Definir __filename y __dirname para el contexto ES Module
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Cargar .env desde la raíz del proyecto (relativo a server/src/services/)
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

import { openAIChatbotPrompt } from '../prompts/openAIChatbotPrompt.js';
import { openAISalesAnalysisPrompt } from '../prompts/openAISalesAnalysisPrompt.js';
import { openAIPromotionRecommendationsPrompt } from '../prompts/openAIPromotionRecommendationsPrompt.js';
import { Producto } from '../../../src/types/index.js';

class OpenAIService {
  private openai: OpenAI;

  constructor() {
    const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
    console.log('OPENAI_API_KEY:', OPENAI_API_KEY);

    if (!OPENAI_API_KEY) {
      throw new Error('OPENAI_API_KEY no está definida en el archivo .env. Por favor, asegúrate de que esté configurada.');
    }
    this.openai = new OpenAI({
      apiKey: OPENAI_API_KEY,
    });
  }

  async getChatbotResponse(message: string, context: string, availableProducts: Producto[]): Promise<any> {
    try {
      const prompt = openAIChatbotPrompt(availableProducts);
      const completion = await this.openai.chat.completions.create({
        model: "gpt-3.5-turbo", // Puedes cambiar a "gpt-4" si tienes acceso
        messages: [
          { role: "system", content: prompt },
          { role: "user", content: `Contexto: ${context}\nMensaje: ${message}` }
        ],
      });
      return completion.choices[0].message;
    } catch (error) {
      console.error('Error al obtener respuesta del chatbot de OpenAI:', error);
      throw error;
    }
  }

  async getSalesAnalysis(salesData: string): Promise<any> {
    try {
      const prompt = openAISalesAnalysisPrompt(salesData);
      const completion = await this.openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [
          { role: "system", content: prompt }
        ],
      });
      return completion.choices[0].message;
    } catch (error) {
      console.error('Error al obtener análisis de ventas de OpenAI:', error);
      throw error;
    }
  }

  async getPromotionRecommendations(analysisSummary: string): Promise<any> {
    try {
      const prompt = openAIPromotionRecommendationsPrompt(analysisSummary);
      const completion = await this.openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [
          { role: "system", content: prompt }
        ],
      });
      return completion.choices[0].message;
    } catch (error) {
      console.error('Error al obtener recomendaciones de promociones de OpenAI:', error);
      throw error;
    }
  }
}

export const openAIService = new OpenAIService(); 