import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { X, Plus, Minus, Save, Trash2, Search } from 'lucide-react';
import { Mesa, PedidoItem, Producto } from '../types';

interface EditarPedidoModalProps {
    mesa: Mesa;
    productos: Producto[];
    onSave: (pedido: PedidoItem[], metodoPago: 'efectivo' | 'transferencia', nombreCliente?: string) => void;
    onClose: () => void;
}

const EditarPedidoModal: React.FC<EditarPedidoModalProps> = ({ mesa, productos, onSave, onClose }) => {
    console.log('🎯 EditarPedidoModal: Componente renderizado');
    console.log('📋 Props recibidas:', { mesa: mesa.numeroMesa, productos: productos.length, onSave: typeof onSave });

    const [pedido, setPedido] = useState<PedidoItem[]>([]);
    const [metodoPago, setMetodoPago] = useState<'efectivo' | 'transferencia'>('efectivo');
    const [nombreCliente, setNombreCliente] = useState('');
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        console.log('🔄 EditarPedidoModal: useEffect ejecutado');
        console.log('📋 Mesa recibida:', mesa);
        console.log('🛒 Pedido de la mesa:', mesa.pedido);

        if (mesa.pedido && mesa.pedido.length > 0) {
            console.log('✅ Inicializando pedido con productos existentes');
            setPedido([...mesa.pedido]);
            if (mesa.metodoPago) {
                setMetodoPago(mesa.metodoPago);
            }
        } else {
            console.log('⚠️ Mesa sin pedido, inicializando pedido vacío');
            setPedido([]);
        }

        if (mesa.nombreCliente) {
            setNombreCliente(mesa.nombreCliente);
        }
    }, [mesa]);

    const cambiarCantidad = (productoId: string, nuevaCantidad: number) => {
        if (nuevaCantidad <= 0) {
            setPedido(pedido.filter(item => item.productoId !== productoId));
        } else {
            setPedido(pedido.map(item =>
                item.productoId === productoId
                    ? { ...item, cantidad: nuevaCantidad, total: nuevaCantidad * item.precioUnitario }
                    : item
            ));
        }
    };

    const cambiarPrecio = (productoId: string, nuevoPrecio: number) => {
        if (nuevoPrecio > 0) {
            setPedido(pedido.map(item =>
                item.productoId === productoId
                    ? { ...item, precioUnitario: nuevoPrecio, total: item.cantidad * nuevoPrecio }
                    : item
            ));
        }
    };

    const agregarProducto = (producto: Producto) => {
        console.log('➕ Agregando producto:', producto.nombre);
        const itemExistente = pedido.find(item => item.productoId === producto.id);

        if (itemExistente) {
            console.log('📈 Producto existe, aumentando cantidad');
            // Si ya existe, aumentar cantidad
            cambiarCantidad(producto.id, itemExistente.cantidad + 1);
        } else {
            console.log('🆕 Producto nuevo, agregando al pedido');
            // Si no existe, agregarlo
            const nuevoPedido = [...pedido, {
                productoId: producto.id,
                nombre: producto.nombre,
                precioUnitario: producto.precio,
                cantidad: 1,
                total: producto.precio
            }];
            console.log('🛒 Nuevo pedido:', nuevoPedido);
            setPedido(nuevoPedido);
        }
    };

    const eliminarProducto = (productoId: string) => {
        if (confirm('¿Estás seguro de que quieres eliminar este producto del pedido?')) {
            setPedido(pedido.filter(item => item.productoId !== productoId));
        }
    };

    const total = pedido.reduce((sum, item) => sum + item.total, 0);

    // Filtrar productos por término de búsqueda
    const productosFiltrados = useMemo(() => {
        if (!searchTerm.trim()) return productos;

        return productos.filter(producto =>
            producto.nombre.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [productos, searchTerm]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        console.log('🔄 EditarPedidoModal: handleSubmit ejecutado');
        console.log('📋 Pedido actual:', pedido);
        console.log('💳 Método de pago:', metodoPago);

        if (pedido.length === 0) {
            console.log('⚠️ Pedido vacío, pero continuando para prueba...');
            // Temporalmente comentado para debugging
            // alert('El pedido debe tener al menos un producto');
            // return;
        }

        console.log('✅ EditarPedidoModal: Llamando onSave...');
        onSave(pedido, metodoPago, nombreCliente.trim() || undefined);
    };

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-2 sm:p-4 z-50"
        >
            <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="card max-w-4xl w-full max-h-[95vh] overflow-y-auto"
            >
                {/* Header */}
                <div className="flex items-center justify-between mb-4 sm:mb-6">
                    <div className="flex-1 min-w-0">
                        <h2 className="text-lg sm:text-2xl font-bold text-slate-100 truncate">
                            ✏️ Editar Pedido - Mesa {mesa.numeroMesa}
                        </h2>
                        <p className="text-slate-300 text-xs sm:text-sm mt-1">
                            Modifica cantidades, elimina productos o agrega nuevos productos al pedido
                        </p>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-slate-700 rounded-lg transition-colors text-slate-400 hover:text-slate-200 ml-2 flex-shrink-0"
                    >
                        <X className="h-5 w-5 sm:h-6 sm:w-6" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                        {/* Panel de Productos Disponibles */}
                        <div>
                            <h3 className="text-base sm:text-lg font-semibold text-slate-200 mb-3 sm:mb-4">
                                📦 Agregar Productos
                            </h3>

                            {/* Barra de Búsqueda */}
                            <div className="relative mb-3 sm:mb-4">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                                <input
                                    type="text"
                                    placeholder="🔍 Buscar productos..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="input-field w-full pl-10 pr-4 text-sm sm:text-base"
                                />
                            </div>

                            <div className="space-y-2 max-h-48 sm:max-h-64 overflow-y-auto pr-2">
                                {productosFiltrados.length === 0 ? (
                                    <div className="text-center py-6 sm:py-8 text-slate-400">
                                        {searchTerm ? '🔍 No se encontraron productos' : '📦 No hay productos disponibles'}
                                    </div>
                                ) : (
                                    productosFiltrados.map((producto) => {
                                        const itemExistente = pedido.find(item => item.productoId === producto.id);
                                        const cantidadActual = itemExistente ? itemExistente.cantidad : 0;

                                        return (
                                            <motion.button
                                                key={producto.id}
                                                type="button"
                                                whileHover={{ scale: 1.02, x: 4 }}
                                                whileTap={{ scale: 0.98 }}
                                                onClick={() => agregarProducto(producto)}
                                                className="w-full p-2 sm:p-3 bg-slate-700 hover:bg-slate-600 rounded-lg border border-slate-600 hover:border-slate-500 transition-all duration-200 text-left group"
                                            >
                                                <div className="flex items-center justify-between">
                                                    <div className="flex-1 min-w-0">
                                                        <h4 className="font-medium text-slate-100 group-hover:text-white transition-colors text-sm sm:text-base truncate">
                                                            {producto.nombre}
                                                        </h4>
                                                        <div className="flex items-center justify-between mt-1">
                                                            <span className="text-slate-300 text-xs sm:text-sm">
                                                                💰 ${producto.precio.toFixed(2)}
                                                            </span>
                                                            {producto.stock !== undefined && (
                                                                <span className="text-emerald-400 text-xs">
                                                                    📦 {producto.stock}
                                                                </span>
                                                            )}
                                                        </div>
                                                        {cantidadActual > 0 && (
                                                            <div className="mt-1">
                                                                <span className="text-blue-400 text-xs">
                                                                    ➕ En pedido: {cantidadActual}
                                                                </span>
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div className="ml-2 sm:ml-3 p-1.5 sm:p-2 bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors flex-shrink-0">
                                                        <Plus className="h-3 w-3 sm:h-4 sm:w-4 text-white" />
                                                    </div>
                                                </div>
                                            </motion.button>
                                        );
                                    })
                                )}
                            </div>
                        </div>

                        {/* Panel del Pedido */}
                        <div>
                            <h3 className="text-base sm:text-lg font-semibold text-slate-200 mb-3 sm:mb-4">
                                🛒 Productos en el Pedido
                            </h3>
                            <div className="mb-3 p-2 bg-blue-800 bg-opacity-20 border border-blue-600 rounded-lg">
                                <p className="text-blue-200 text-xs sm:text-sm">
                                    💡 <strong>Tip:</strong> Haz clic en el precio para modificarlo. Usa números enteros (ej: 1500, 2000).
                                    Al tocar el campo se selecciona todo el texto para editar fácilmente.
                                </p>
                            </div>

                            {pedido.length === 0 ? (
                                <div className="text-center py-6 sm:py-8 text-slate-400">
                                    <div className="text-3xl sm:text-4xl mb-2">🛒</div>
                                    <p className="text-sm sm:text-base">No hay productos en el pedido</p>
                                </div>
                            ) : (
                                <div className="space-y-2 sm:space-y-3 max-h-48 sm:max-h-64 overflow-y-auto pr-2">
                                    {pedido.map((item) => {
                                        return (
                                            <motion.div
                                                key={item.productoId}
                                                initial={{ opacity: 0, x: -20 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-3 p-2 sm:p-3 bg-slate-700 rounded-lg border border-slate-600"
                                            >
                                                <div className="flex-1 min-w-0 w-full sm:w-auto">
                                                    <h4 className="font-medium text-slate-100 text-sm sm:text-base truncate">{item.nombre}</h4>
                                                    <div className="flex items-center gap-2 mt-1">
                                                        <span className="text-slate-300 text-xs sm:text-sm">💰 $</span>
                                                        <input
                                                            type="number"
                                                            step="1"
                                                            min="1"
                                                            value={Math.round(item.precioUnitario)}
                                                            onChange={(e) => {
                                                                const nuevoPrecio = parseInt(e.target.value);
                                                                if (!isNaN(nuevoPrecio) && nuevoPrecio > 0) {
                                                                    cambiarPrecio(item.productoId, nuevoPrecio);
                                                                }
                                                            }}
                                                            onFocus={(e) => e.target.select()}
                                                            className="bg-slate-600 border border-slate-500 rounded px-2 py-1 text-xs sm:text-sm text-slate-100 w-16 focus:border-blue-500 focus:outline-none text-center"
                                                            title="Modificar precio (números enteros)"
                                                        />
                                                        <span className="text-slate-300 text-xs sm:text-sm">c/u</span>
                                                    </div>
                                                </div>

                                                <div className="flex items-center justify-between sm:justify-end gap-2 sm:gap-3 w-full sm:w-auto">
                                                    <span className="text-emerald-400 font-bold text-base sm:text-lg">
                                                        ${item.total.toFixed(2)}
                                                    </span>

                                                    <div className="flex items-center space-x-1 sm:space-x-2">
                                                        <button
                                                            type="button"
                                                            onClick={() => cambiarCantidad(item.productoId, item.cantidad - 1)}
                                                            className="p-1 bg-red-600 hover:bg-red-500 rounded-lg transition-colors"
                                                        >
                                                            <Minus className="h-3 w-3 sm:h-4 sm:w-4 text-white" />
                                                        </button>

                                                        <span className="text-slate-100 font-medium min-w-[1.5rem] sm:min-w-[2rem] text-center text-sm sm:text-base">
                                                            {item.cantidad}
                                                        </span>

                                                        <button
                                                            type="button"
                                                            onClick={() => cambiarCantidad(item.productoId, item.cantidad + 1)}
                                                            className="p-1 bg-green-600 hover:bg-green-500 rounded-lg transition-colors"
                                                        >
                                                            <Plus className="h-3 w-3 sm:h-4 sm:w-4 text-white" />
                                                        </button>
                                                    </div>

                                                    <button
                                                        type="button"
                                                        onClick={() => eliminarProducto(item.productoId)}
                                                        className="p-1.5 sm:p-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
                                                        title="Eliminar producto"
                                                    >
                                                        <Trash2 className="h-3 w-3 sm:h-4 sm:w-4" />
                                                    </button>
                                                </div>
                                            </motion.div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Total y método de pago */}
                    {pedido.length > 0 && (
                        <div className="border-t border-slate-600 pt-3 sm:pt-4">
                            <div className="flex items-center justify-between mb-3 sm:mb-4">
                                <span className="text-base sm:text-lg font-semibold text-slate-200">Total:</span>
                                <span className="text-xl sm:text-2xl font-bold text-emerald-400">
                                    ${total.toFixed(2)}
                                </span>
                            </div>

                            <div className="mb-3 sm:mb-4">
                                <label className="block text-slate-300 text-xs sm:text-sm font-medium mb-2">
                                    � Nombre  del Cliente (Opcional)
                                </label>
                                <input
                                    type="text"
                                    value={nombreCliente}
                                    onChange={(e) => setNombreCliente(e.target.value)}
                                    placeholder="Ej: Juan Pérez"
                                    className="input-field w-full text-sm sm:text-base"
                                    maxLength={50}
                                />
                            </div>

                            <div className="mb-3 sm:mb-4">
                                <label className="block text-slate-300 text-xs sm:text-sm font-medium mb-2">
                                    💳 Método de Pago
                                </label>
                                <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4">
                                    <label className="flex items-center space-x-2 cursor-pointer">
                                        <input
                                            type="radio"
                                            value="efectivo"
                                            checked={metodoPago === 'efectivo'}
                                            onChange={(e) => setMetodoPago(e.target.value as 'efectivo' | 'transferencia')}
                                            className="text-blue-600"
                                        />
                                        <span className="text-slate-200 text-sm sm:text-base">💵 Efectivo</span>
                                    </label>
                                    <label className="flex items-center space-x-2 cursor-pointer">
                                        <input
                                            type="radio"
                                            value="transferencia"
                                            checked={metodoPago === 'transferencia'}
                                            onChange={(e) => setMetodoPago(e.target.value as 'efectivo' | 'transferencia')}
                                            className="text-blue-600"
                                        />
                                        <span className="text-slate-200 text-sm sm:text-base">🏦 Transferencia</span>
                                    </label>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Botones */}
                    <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="btn-secondary flex-1 text-sm sm:text-base py-2 sm:py-3"
                        >
                            ❌ Cancelar
                        </button>
                        <button
                            type="submit"
                            className="btn-primary flex-1 flex items-center justify-center space-x-2 text-sm sm:text-base py-2 sm:py-3"
                            disabled={false}
                        >
                            <Save className="h-3 w-3 sm:h-4 sm:w-4" />
                            <span>💾 Guardar Cambios</span>
                        </button>
                    </div>
                </form>
            </motion.div>
        </motion.div>
    );
};

export default EditarPedidoModal;