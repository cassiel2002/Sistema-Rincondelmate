import React from 'react';
import { Mesa, PedidoItem, Producto } from '../types';
import PedidoSheet from './pedido/PedidoSheet';

interface PedidoModalProps {
  mesa: Mesa;
  productos: Producto[];
  onSave: (pedido: PedidoItem[], metodoPago: 'efectivo' | 'transferencia', nombreCliente?: string) => void;
  onClose: () => void;
}

/** Nuevo pedido (o agregar al pedido) de una mesa. */
const PedidoModal: React.FC<PedidoModalProps> = ({ mesa, productos, onSave, onClose }) => {
  const esPedidoNuevo = mesa.pedido.length === 0;
  const numero = mesa.numeroMesa ?? '';

  return (
    <PedidoSheet
      titulo={`${esPedidoNuevo ? '🍽️ Nuevo pedido' : '➕ Agregar al pedido'} · Mesa ${numero}`}
      subtitulo={
        esPedidoNuevo
          ? mesa.nombreCliente
          : `Actual: $${mesa.total.toFixed(2)} · ${mesa.pedido.length} productos`
      }
      productos={productos}
      pedidoInicial={mesa.pedido}
      pedidoOriginal={esPedidoNuevo ? undefined : mesa.pedido}
      metodoPagoInicial={mesa.metodoPago ?? 'efectivo'}
      nombreClienteInicial={mesa.nombreCliente ?? ''}
      bloqueoAgregarMs={300}
      textoGuardar={esPedidoNuevo ? 'Guardar pedido' : 'Actualizar'}
      onSave={onSave}
      onClose={onClose}
    />
  );
};

export default PedidoModal;
