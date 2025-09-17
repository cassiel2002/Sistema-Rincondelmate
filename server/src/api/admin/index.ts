import { Router } from 'express';
import { openAIService } from '../../services/openAIService.js';
import { firebaseAdminService } from '../../services/firebaseAdminService.js';
// Aquí podrías importar un middleware de autenticación/autorización si tuvieras uno.
// import { authenticateAdmin } from '../../utils/auth';

const router = Router();

// Endpoint para análisis de consumo
router.post('/analysis/consumption', /* authenticateAdmin, */ async (req, res) => {
  const { startDate, endDate, categoryFilter, data } = req.body;

  console.log('[backend] Recibido cuerpo de la solicitud:', req.body);
  console.log('[backend] Datos de ventas (data):', data);
  console.log('[backend] data es un array:', Array.isArray(data));

  if (!data || !Array.isArray(data) || data.length === 0) {
    return res.status(400).json({ error: 'Se requieren datos de ventas para el análisis.' });
  }

  try {
    // Convertir los datos a una cadena JSON para OpenAI
    const salesDataString = JSON.stringify(data);
    const openAIResponse = await openAIService.getSalesAnalysis(salesDataString);
    res.json({ analysisResult: openAIResponse.text });
  } catch (error) {
    console.error('Error en el endpoint /api/admin/analysis/consumption:', error);
    res.status(500).json({ error: 'No se pudo realizar el análisis de consumo.' });
  }
});

// Endpoint para recomendaciones de promociones
router.post('/recommendations/promotions', /* authenticateAdmin, */ async (req, res) => {
  const { analysisSummary } = req.body;

  if (!analysisSummary) {
    return res.status(400).json({ error: 'Se requiere un resumen de análisis para generar recomendaciones.' });
  }

  try {
    const openAIResponse = await openAIService.getPromotionRecommendations(analysisSummary);
    res.json({ promotionRecommendations: openAIResponse.text });
  } catch (error) {
    console.error('Error en el endpoint /api/admin/recommendations/promotions:', error);
    res.status(500).json({ error: 'No se pudieron generar las recomendaciones de promociones.' });
  }
});

// Endpoint para eliminar credenciales de mesas
router.post('/clear-credentials', /* authenticateAdmin, */ async (req, res) => {
  try {
    console.log('[backend] Iniciando eliminación de credenciales de mesas...');
    
    const result = await firebaseAdminService.clearMesaCredentials();
    
    if (result.success) {
      console.log('[backend] Credenciales eliminadas exitosamente');
      res.json({
        success: true,
        message: result.message || 'Credenciales eliminadas exitosamente'
      });
    } else {
      console.error('[backend] Error al eliminar credenciales:', result.message);
      res.status(500).json({
        success: false,
        message: result.message || 'Error al eliminar credenciales'
      });
    }
  } catch (error) {
    console.error('[backend] Error en el endpoint /api/admin/clear-credentials:', error);
    res.status(500).json({
      success: false,
      message: `Error interno del servidor: ${error instanceof Error ? error.message : 'Error desconocido'}`
    });
  }
});

// Endpoint para regenerar credenciales de mesas
router.post('/regenerate-credentials', /* authenticateAdmin, */ async (req, res) => {
  try {
    console.log('[backend] Iniciando regeneración de credenciales de mesas...');
    
    const result = await firebaseAdminService.regenerateMesaCredentials();
    
    if (result.success) {
      console.log('[backend] Credenciales regeneradas exitosamente');
      res.json({
        success: true,
        message: result.message || 'Credenciales regeneradas exitosamente',
        credenciales: result.credenciales
      });
    } else {
      console.error('[backend] Error al regenerar credenciales:', result.message);
      res.status(500).json({
        success: false,
        message: result.message || 'Error al regenerar credenciales'
      });
    }
  } catch (error) {
    console.error('[backend] Error en el endpoint /api/admin/regenerate-credentials:', error);
    res.status(500).json({
      success: false,
      message: `Error interno del servidor: ${error instanceof Error ? error.message : 'Error desconocido'}`
    });
  }
});

export { router }; 