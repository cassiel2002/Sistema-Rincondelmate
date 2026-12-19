import React from 'react';
import { Mesa, PedidoItem, Producto } from '../types';
import PedidoSheet from './pedido/PedidoSheet';

interface EditarPedidoModalProps {
  mesa: Mesa;
  productos: Producto[];
  onSave: (pedido: PedidoItem[], metodoPago: 'efectivo' | 'transferencia', nombreCliente?: string) => void;
  onClose: () => void;
}

/** Editar el pedido de una mesa: cantidades, precios, quitar o agregar productos. */
const EditarPedidoModal: React.FC<EditarPedidoModalProps> = ({ mesa, productos, onSave, onClose }) => (
  <PedidoSheet
    titulo={`✏️ Editar pedido · Mesa ${mesa.numeroMesa ?? ''}`}
    subtitulo="Cambiá cantidades o precios, quitá o agregá productos"
    productos={productos}
    pedidoInicial={mesa.pedido}
    metodoPagoInicial={mesa.metodoPago ?? 'efectivo'}
    nombreClienteInicial={mesa.nombreCliente ?? ''}
    permitirEditarPrecio
    permitirVacio
    textoGuardar="Guardar cambios"
    onSave={onSave}
    onClose={onClose}
  />
);

export default EditarPedidoModal;
