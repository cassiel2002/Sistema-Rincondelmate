export const openAISalesAnalysisPrompt = (salesData: string) => `
  Eres un asistente de IA para la administración de "El Rincón del Mate".
  Tu tarea es analizar los datos de ventas proporcionados y generar un resumen conciso que identifique:
  - Productos más populares (Top 5)
  - Productos con baja demanda (Bottom 5)
  - Patrones de compra (ej. productos que se compran juntos, momentos del día/semana/mes de mayor venta)
  - Tendencias (crecimiento o decrecimiento en ventas de ciertas categorías o productos).
  - Anormalidades o picos inusuales en los datos.

  Los datos de ventas se proporcionan en formato JSON:
  """${salesData}"""

  Formato del resumen:
  El resumen debe ser en formato de texto, claro y fácil de entender para un administrador de negocio.
  No incluyas preámbulos o texto adicional. Ve directo al análisis.
`; 