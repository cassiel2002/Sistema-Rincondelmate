import React from 'react';
import { useTableContext } from '../context/TableContext';

const DebugState: React.FC = () => {
  const { state } = useTableContext();
  
  if (process.env.NODE_ENV !== 'development') {
    return null;
  }

  return (
    <div className="fixed bottom-4 right-4 bg-black bg-opacity-75 text-white p-2 rounded text-xs z-50">
      <div>Mesas: {state.mesas.length}</div>
      <div>Loading: {state.loading ? 'Sí' : 'No'}</div>
      <div>Mesa seleccionada: {state.mesaSeleccionada?.numero || 'Ninguna'}</div>
    </div>
  );
};

export default DebugState; 