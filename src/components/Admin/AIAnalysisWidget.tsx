import React, { useState } from 'react';
import { BarChart3, Lightbulb } from 'lucide-react';
import AdminLayout from '../Layout/AdminLayout';
import { getAllVentas } from '../../services/firebaseService'; // Importa la nueva función
import { Venta } from '../../types'; // Importa el tipo Venta

interface AIAnalysisWidgetProps {
  onBack: () => void;
}

const AIAnalysisWidget: React.FC<AIAnalysisWidgetProps> = ({ onBack }) => {
  const [analysisResult, setAnalysisResult] = useState<string>('');
  const [promotionRecommendations, setPromotionRecommendations] = useState<string>('');
  const [isLoadingAnalysis, setIsLoadingAnalysis] = useState<boolean>(false);
  const [isLoadingPromotions, setIsLoadingPromotions] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyzeSales = async () => {
    setError(null);
    setIsLoadingAnalysis(true);
    try {
      const allVentas: Venta[] = await getAllVentas();
      console.log('Todas las ventas obtenidas:', allVentas);

      // Formatear los datos de ventas para Gemini
      // Aquí se crea un formato más plano y relevante para el análisis de IA
      const formattedSalesData = allVentas.flatMap(venta => 
        venta.items.map(item => ({
          productId: item.productoId,
          nombre: item.nombre,
          cantidad: item.cantidad,
          fecha: venta.fecha.toISOString().split('T')[0], // YYYY-MM-DD
          hora: venta.fecha.toTimeString().split(' ')[0].substring(0, 5), // HH:MM
          categoria: 'desconocida' // Si no tienes categoría en Venta/ItemPedido, podrías necesitar otra llamada o asumirla
        }))
      );
      
      console.log('Datos de ventas formateados para envío:', formattedSalesData);

      const response = await fetch('/api/admin/analysis/consumption', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          // Agrega el token de autenticación si es necesario
          // 'Authorization': `Bearer ${yourAuthToken}`
        },
        body: JSON.stringify({ data: formattedSalesData }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Error al realizar el análisis de ventas.');
      }

      const data = await response.json();
      setAnalysisResult(data.analysisResult);
    } catch (err: any) {
      console.error('Error al analizar ventas:', err);
      setError(err.message || 'No se pudieron obtener o analizar los datos de ventas.');
    } finally {
      setIsLoadingAnalysis(false);
    }
  };

  const handleGeneratePromotions = async () => {
    setError(null);
    setIsLoadingPromotions(true);
    try {
      if (!analysisResult) {
        throw new Error('Primero debes realizar un análisis de ventas para generar recomendaciones.');
      }
      const response = await fetch('/api/admin/recommendations/promotions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          // 'Authorization': `Bearer ${yourAuthToken}`
        },
        body: JSON.stringify({ analysisSummary: analysisResult }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Error al generar recomendaciones de promociones.');
      }

      const data = await response.json();
      setPromotionRecommendations(data.promotionRecommendations);
    } catch (err: any) {
      console.error('Error al generar recomendaciones de promociones:', err);
      setError(err.message || 'No se pudieron generar las recomendaciones de promociones.');
    } finally {
      setIsLoadingPromotions(false);
    }
  };

  return (
    <AdminLayout showBackButton onBack={onBack} title="Análisis de IA y Promociones">
      <div className="bg-gradient-to-br from-slate-800 via-slate-900 to-slate-800 p-6">
        <h2 className="text-2xl font-bold text-white mb-6">Análisis de Consumo y Sugerencias de Promociones</h2>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4" role="alert">
            <strong className="font-bold">Error:</strong>
            <span className="block sm:inline"> {error}</span>
          </div>
        )}

        <div className="mb-6">
          <button
            onClick={handleAnalyzeSales}
            className="mt-4 bg-purple-500 hover:bg-purple-600 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline flex items-center"
            disabled={isLoadingAnalysis}
          >
            {isLoadingAnalysis ? (
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            ) : (
              <BarChart3 className="w-5 h-5 mr-2" />
            )}
            {isLoadingAnalysis ? 'Analizando...' : 'Cargar y Analizar Ventas'}
          </button>
        </div>

        {analysisResult && (
          <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
            <h3 className="text-lg font-semibold text-blue-800 mb-2">Resultados del Análisis:</h3>
            <p className="text-gray-800 whitespace-pre-wrap">{analysisResult}</p>
            <button
              onClick={handleGeneratePromotions}
              className="mt-4 bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline flex items-center"
              disabled={isLoadingPromotions}
            >
              {isLoadingPromotions ? (
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              ) : (
                <Lightbulb className="w-5 h-5 mr-2" />
              )}
              {isLoadingPromotions ? 'Generando...' : 'Generar Recomendaciones'}
            </button>
          </div>
        )}

        {promotionRecommendations && (
          <div className="p-4 bg-green-50 rounded-lg border border-green-200">
            <h3 className="text-lg font-semibold text-green-800 mb-2">Recomendaciones de Promociones:</h3>
            <p className="text-gray-800 whitespace-pre-wrap">{promotionRecommendations}</p>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default AIAnalysisWidget; 