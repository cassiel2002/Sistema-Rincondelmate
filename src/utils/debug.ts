// Utilidades de debug para verificar el estado de la aplicación

export const debugAppState = () => {
  console.log('🔍 === DEBUG APP STATE ===');
  console.log('localStorage:', {
    currentView: localStorage.getItem('currentView'),
    clientView: localStorage.getItem('clientView'),
    adminView: localStorage.getItem('adminView'),
    tableMesas: localStorage.getItem('tableMesas') ? 'Presente' : 'Ausente',
    tableMesaSeleccionada: localStorage.getItem('tableMesaSeleccionada') ? 'Presente' : 'Ausente'
  });
  
  try {
    const tableMesas = localStorage.getItem('tableMesas');
    if (tableMesas) {
      const mesas = JSON.parse(tableMesas);
      console.log('Mesas en localStorage:', mesas.length);
    }
  } catch (error) {
    console.error('Error al parsear mesas:', error);
  }
  
  console.log('URL actual:', window.location.pathname);
  console.log('=== FIN DEBUG ===');
};

export const clearAllCache = () => {
  console.log('🧹 Limpiando todo el cache...');
  localStorage.removeItem('tableMesas');
  localStorage.removeItem('tableMesaSeleccionada');
  localStorage.removeItem('clientView');
  localStorage.removeItem('adminView');
  localStorage.removeItem('currentView');
  console.log('✅ Cache limpiado');
};

export const testLocalStorage = () => {
  console.log('🧪 === TEST LOCALSTORAGE ===');
  
  // Test 1: Guardar y leer clientView
  localStorage.setItem('clientView', 'products');
  const savedClientView = localStorage.getItem('clientView');
  console.log('Test 1 - clientView guardado y leído:', savedClientView);
  
  // Test 2: Simular navegación
  localStorage.setItem('currentView', 'admin');
  localStorage.setItem('adminView', 'login');
  
  // Test 3: Simular regreso al cliente
  const previousClientView = localStorage.getItem('clientView') || 'tables';
  console.log('Test 3 - Vista anterior preservada:', previousClientView);
  
  // Limpiar test
  localStorage.removeItem('clientView');
  localStorage.removeItem('currentView');
  localStorage.removeItem('adminView');
  
  console.log('✅ Test completado');
}; 