import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../.env') });

import express from 'express';
import cors from 'cors';
import { apiLimiter, chatbotLimiter } from './utils/rateLimiter.js';
import { router as apiRouter } from './api/index.js';

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(express.json());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000' // Ajusta esto para producción
}));

// Aplica limitadores de tasa a rutas específicas
app.use('/api', apiLimiter); // Límite general para la API
app.use('/api/chatbot', chatbotLimiter); // Límite específico para el chatbot

// Rutas de la API
app.use('/api', apiRouter);

// Verificación de la clave de API de OpenAI
if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'default_key_o_error') {
  console.error('ERROR: La clave de API de OpenAI no está configurada. Asegúrate de tener una variable de entorno OPENAI_API_KEY.');
  process.exit(1);
}

// Ruta de prueba
app.get('/', (req, res) => {
  res.send('El Rincón del Mate Backend is running!');
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
}); 