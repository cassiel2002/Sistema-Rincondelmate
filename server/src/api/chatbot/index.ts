import { Router } from 'express';
import { openAIService } from '@server_services/openAIService.js';
import { firebaseAdminService } from '@server_services/firebaseAdminService.js';
import { Producto } from '@root_src/types/index.js';

const router = Router();

router.post('/message', async (req, res) => {
  const { sessionId, message, context } = req.body;

  if (!message) {
    return res.status(400).json({ error: 'El mensaje es requerido.' });
  }

  try {
    const availableProducts: Producto[] = await firebaseAdminService.getAdminProductos();
    const openAIResponse = await openAIService.getChatbotResponse(message, context, availableProducts);
    res.json({ response: openAIResponse.content });
  } catch (error) {
    console.error('Error en el endpoint /api/chatbot/message:', error);
    res.status(500).json({ error: 'No se pudo procesar la solicitud del chatbot.' });
  }
});

export { router }; 