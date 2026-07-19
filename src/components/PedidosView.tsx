import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, Plus, Minus, ShoppingBag, Trash2, CheckCircle2, User, 
  MapPin, Clock, Hash, ChevronDown, ChevronUp, RefreshCw, Layers
} from 'lucide-react';
import { Categoria, Producto, Pedido, DetallePedido } from '../types';
import { dbService } from '../services/db';
import ConfirmationModal from './ConfirmationModal';

interface PedidosViewProps {
  categorias: Categoria[];
  productos: Producto[];
  onOrderSaved: () => void;
  usuarioTurno: 'dia' | 'noche';
  cajeroNombre: string;
}

type TabType = 'nuevo' | 'historial';

export default function PedidosView({ categorias, productos, onOrderSaved, usuarioTurno, cajeroNombre }: PedidosViewProps) {
  const [activeTab, setActiveTab] = useState<TabType>('nuevo');
  
  // Search and Filter States
  const [productSearch, setProductSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  
  // Order History Search State
  const [historySearch, setHistorySearch] = useState('');
  const [historyTypeFilter, setHistoryTypeFilter] = useState<string>('all');

  // Current Order Building State
  const [tipo, setTipo] = useState<'mesa' | 'llevar' | 'delivery'>('llevar');
  const [metodoPago, setMetodoPago] = useState<string>('efectivo');
  const [cart, setCart] = useState<{[key: string]: number}>({}); // prodId -> cantidad
  const [descuentoStr, setDescuentoStr] = useState('');

  // Loaded History State
  const [historial, setHistorial] = useState<Pedido[]>([]);
  
  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [modalConfig, setModalConfig] = useState({
    title: '',
    message: '',
    onConfirm: () => {},
    isDangerous: false,
  });

  // UI state for Cart Drawer on Mobile
  const [isCartExpanded, setIsCartExpanded] = useState(false);

  // Load history
  const loadHistory = () => {
    setHistorial(dbService.getPedidos());
  };

  useEffect(() => {
    loadHistory();
  }, []);

  // Sync state if products/categories change
  const availableCategories = useMemo(() => {
    return categorias;
  }, [categorias]);

  const availableProducts = useMemo(() => {
    return productos.filter(p => p.disponible);
  }, [productos]);

  // Filter products
  const filteredProducts = useMemo(() => {
    return availableProducts.filter(prod => {
      const matchesSearch = prod.nombre.toLowerCase().includes(productSearch.toLowerCase()) || 
                            (prod.descripcion && prod.descripcion.toLowerCase().includes(productSearch.toLowerCase()));
      const matchesCategory = selectedCategory === 'all' || prod.categoriaId === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [availableProducts, productSearch, selectedCategory]);

  // Filter order history
  const filteredHistory = useMemo(() => {
    return historial.filter(order => {
      const matchSearch = (order.id && order.id.includes(historySearch)) ||
                          (order.metodoPago && order.metodoPago.toLowerCase().includes(historySearch.toLowerCase()));
      const matchType = historyTypeFilter === 'all' || order.tipo === historyTypeFilter;
      return matchSearch && matchType;
    });
  }, [historial, historySearch, historyTypeFilter]);

  // Cart operations
  const addToCart = (productId: string) => {
    setCart(prev => ({
      ...prev,
      [productId]: (prev[productId] || 0) + 1
    }));
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => {
      const updated = { ...prev };
      if (updated[productId] > 1) {
        updated[productId] -= 1;
      } else {
        delete updated[productId];
      }
      return updated;
    });
  };

  const clearCart = () => {
    setCart({});
    setMetodoPago('efectivo');
    setTipo('llevar');
    setDescuentoStr('');
    setIsCartExpanded(false);
  };

  // Cart totals
  const cartSummary = useMemo(() => {
    let subtotal = 0;
    const items: { product: Producto; cantidad: number; subtotal: number }[] = [];

    Object.keys(cart).forEach(prodId => {
      const qty = cart[prodId] || 0;
      const prod = productos.find(p => p.id === prodId);
      if (prod) {
        const itemSub = prod.precio * qty;
        subtotal += itemSub;
        items.push({
          product: prod,
          cantidad: qty,
          subtotal: itemSub
        });
      }
    });

    const descuento = parseFloat(descuentoStr) || 0;
    const total = Math.max(0, subtotal - descuento);

    return {
      items,
      subtotal,
      descuento,
      total
    };
  }, [cart, productos, descuentoStr]);

  // Finalize Order
  const handleFinalizeOrder = () => {
    if (Object.keys(cart).length === 0) {
      alert('Agrega al menos un producto al pedido.');
      return;
    }

    const { subtotal, descuento, total, items } = cartSummary;

    // Build the request structure
    const detalles: DetallePedido[] = items.map(item => ({
      pedidoId: '', // set during insertion
      productoId: item.product.id,
      nombreProducto: item.product.nombre,
      cantidad: item.cantidad,
      precio: item.product.precio,
      subtotal: item.subtotal
    }));

    const nuevoPedido: Omit<Pedido, 'id' | 'fecha'> = {
      tipo,
      metodoPago,
      subtotal,
      descuento,
      total,
      detalles,
      usuarioTurno,
      cajeroNombre
    };

    dbService.savePedido(nuevoPedido);
    clearCart();
    loadHistory();
    onOrderSaved(); // triggers dashboard reload

    // Temporary success alert
    alert('¡Pedido guardado exitosamente!');
  };

  // Confirm Delete Order from history
  const handleDeleteOrderClick = (id: string) => {
    setModalConfig({
      title: '¿Eliminar Pedido?',
      message: `¿Estás seguro de que deseas eliminar el pedido #${id}? Esta acción no se puede deshacer y afectará el dashboard de ventas.`,
      isDangerous: true,
      onConfirm: () => {
        dbService.deletePedido(id);
        loadHistory();
        onOrderSaved();
        setModalOpen(false);
      }
    });
    setModalOpen(true);
  };

  const activeCartCount = Object.keys(cart).reduce((sum, key) => sum + (cart[key] || 0), 0);

  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-hidden" id="pedidos-screen">
      {/* Header Tabs */}
      <div className="bg-white border-b border-slate-150 px-4 pt-3 pb-2 flex-none shadow-xs">
        <div className="flex gap-2 p-1 bg-slate-100 rounded-xl">
          <button
            type="button"
            id="tab-nuevo-pedido"
            onClick={() => setActiveTab('nuevo')}
            className={`flex-1 py-3 px-4 rounded-lg font-medium text-sm transition-all flex items-center justify-center gap-2 cursor-pointer ${
              activeTab === 'nuevo'
                ? 'bg-white text-emerald-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Plus className="w-4 h-4" />
            Nuevo Pedido
          </button>
          <button
            type="button"
            id="tab-historial-pedidos"
            onClick={() => setActiveTab('historial')}
            className={`flex-1 py-3 px-4 rounded-lg font-medium text-sm transition-all flex items-center justify-center gap-2 cursor-pointer ${
              activeTab === 'historial'
                ? 'bg-white text-emerald-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Clock className="w-4 h-4" />
            Historial
            {historial.length > 0 && (
              <span className="bg-slate-200 text-slate-700 text-xs px-2 py-0.5 rounded-full font-bold ml-1">
                {historial.length}
              </span>
            )}
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-hidden relative">
        <AnimatePresence mode="wait">
          {activeTab === 'nuevo' ? (
            <motion.div
              key="nuevo-tab"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              className="flex flex-col lg:flex-row h-full overflow-hidden"
            >
              {/* Left / Center Side: Menu & Products */}
              <div className="flex-1 flex flex-col h-full overflow-hidden pb-20 lg:pb-0">
                {/* Search and Categories Panel */}
                <div className="p-4 bg-white border-b border-slate-100 flex-none space-y-4">
                  {/* Categories Header and Wrapped Buttons (Shown First) */}
                  <div className="space-y-2">
                    <span className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">
                      Categorías
                    </span>
                    <div className="flex flex-wrap gap-2">
                      <button
                        key="cat-all"
                        onClick={() => setSelectedCategory('all')}
                        className={`px-4 py-2 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                          selectedCategory === 'all'
                            ? 'bg-emerald-600 text-white shadow-xs'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        Todos
                      </button>
                      {availableCategories.map(cat => (
                        <button
                          key={cat.id}
                          onClick={() => setSelectedCategory(cat.id)}
                          className={`px-4 py-2 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                            selectedCategory === cat.id
                              ? 'bg-emerald-600 text-white shadow-xs'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          {cat.nombre}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Search Bar (Shown Second) */}
                  <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                    <input
                      type="text"
                      id="search-products"
                      value={productSearch}
                      onChange={e => setProductSearch(e.target.value)}
                      placeholder="Buscar producto por nombre o descripción..."
                      className="w-full pl-11 pr-4 py-3 bg-slate-100 border-none rounded-xl text-base text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                    {productSearch && (
                      <button 
                        onClick={() => setProductSearch('')}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 font-medium text-sm"
                      >
                        Limpiar
                      </button>
                    )}
                  </div>
                </div>

                {/* Products Grid (Always 2 columns/doble fila on small screens) */}
                <div className="flex-1 overflow-y-auto p-3 sm:p-4 content-start grid grid-cols-2 md:grid-cols-3 gap-2.5 sm:gap-3">
                  {filteredProducts.length > 0 ? (
                    filteredProducts.map(prod => {
                      const cartQty = cart[prod.id] || 0;
                      return (
                        <div
                          key={prod.id}
                          onClick={() => addToCart(prod.id)}
                          className={`p-3 sm:p-4 rounded-2xl border transition-all flex flex-col justify-between cursor-pointer relative ${
                            cartQty > 0
                              ? 'bg-emerald-50/70 border-emerald-300 ring-1 ring-emerald-300'
                              : 'bg-white border-slate-150 shadow-xs hover:border-slate-300 active:bg-slate-50'
                          }`}
                        >
                          <div>
                            <div className="flex justify-between items-start gap-1.5">
                              <h4 className="font-semibold text-slate-800 text-sm sm:text-base leading-tight break-words">
                                {prod.nombre}
                              </h4>
                              {cartQty > 0 && (
                                <span className="bg-emerald-600 text-white font-bold text-xs px-2 py-0.5 rounded-full flex items-center justify-center shrink-0">
                                  {cartQty}
                                </span>
                              )}
                            </div>
                            {prod.descripcion && (
                              <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                                {prod.descripcion}
                              </p>
                            )}
                          </div>

                          <div className="flex justify-between items-center mt-3 pt-2 border-t border-dashed border-slate-100" onClick={e => e.stopPropagation()}>
                            <span className="font-extrabold text-emerald-700 text-base sm:text-lg">
                              Bs. {prod.precio.toFixed(2)}
                            </span>
                            
                            <div className="flex items-center gap-1">
                              {cartQty > 0 && (
                                <button
                                  type="button"
                                  onClick={() => removeFromCart(prod.id)}
                                  className="w-8 h-8 sm:w-10 sm:h-10 bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 rounded-xl flex items-center justify-center shadow-xs cursor-pointer active:scale-95"
                                >
                                  <Minus className="w-4 h-4" />
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => addToCart(prod.id)}
                                className="w-8 h-8 sm:w-10 sm:h-10 bg-emerald-600 text-white hover:bg-emerald-700 rounded-xl flex items-center justify-center shadow-xs cursor-pointer active:scale-95"
                              >
                                <Plus className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="col-span-full py-16 flex flex-col items-center justify-center text-slate-400">
                      <ShoppingBag className="w-12 h-12 stroke-1 mb-2" />
                      <p className="text-sm">No se encontraron productos disponibles.</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Right Side: Cart Summary Panel (Desktop Only, displays beside menu) */}
              <div className="hidden lg:flex w-96 bg-white border-l border-slate-150 flex-col h-full shadow-lg">
                <div className="p-4 border-b border-slate-150 flex justify-between items-center bg-slate-50">
                  <div className="flex items-center gap-2">
                    <ShoppingBag className="w-5 h-5 text-emerald-600" />
                    <span className="font-bold text-slate-800 text-base">Pedido Actual</span>
                  </div>
                  {activeCartCount > 0 && (
                    <button
                      onClick={clearCart}
                      className="text-xs text-rose-500 hover:text-rose-700 font-medium flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Vaciar
                    </button>
                  )}
                </div>

                {/* Order Meta Info Fields */}
                <div className="p-4 border-b border-slate-100 space-y-4 bg-white">
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                      Tipo de Pedido
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {(['llevar', 'mesa'] as const).map(t => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setTipo(t)}
                          className={`py-2 text-xs font-semibold rounded-lg capitalize border transition-colors cursor-pointer ${
                            tipo === t
                              ? 'bg-orange-600 text-white border-orange-600'
                              : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          {t === 'llevar' ? 'Para llevar' : 'Para mesa'}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                      Método de Pago
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { id: 'efectivo', label: 'Efectivo' },
                        { id: 'qr', label: 'QR' },
                        { id: 'pedidos ya', label: 'Pedidos Ya' },
                        { id: 'tarjetero', label: 'Tarjetero' }
                      ].map(m => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setMetodoPago(m.id)}
                          className={`py-2 px-1 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                            metodoPago === m.id
                              ? 'bg-orange-600 text-white border-orange-600 shadow-sm'
                              : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Items List */}
                <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/50">
                  {cartSummary.items.length > 0 ? (
                    cartSummary.items.map(item => (
                      <div key={item.product.id} className="flex justify-between items-center bg-white p-3 rounded-xl border border-slate-100 shadow-2xs">
                        <div className="flex-1 pr-2">
                          <h5 className="font-semibold text-slate-800 text-sm leading-snug">{item.product.nombre}</h5>
                          <span className="text-xs text-slate-500 font-mono">Bs. {item.product.precio.toFixed(2)} c/u</span>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => removeFromCart(item.product.id)}
                            className="p-1.5 bg-slate-100 text-slate-600 hover:bg-slate-200 rounded-lg cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="font-bold text-slate-800 text-sm min-w-6 text-center">{item.cantidad}</span>
                          <button
                            onClick={() => addToCart(item.product.id)}
                            className="p-1.5 bg-slate-100 text-slate-600 hover:bg-slate-200 rounded-lg cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        
                        <div className="w-16 text-right font-extrabold text-slate-800 text-sm pl-2">
                          Bs. {item.subtotal.toFixed(2)}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center text-slate-400 py-12">
                      <ShoppingBag className="w-10 h-10 mb-2 stroke-1" />
                      <p className="text-xs">El pedido está vacío</p>
                    </div>
                  )}
                </div>

                {/* Totals & Submit */}
                <div className="p-4 border-t border-slate-150 bg-white space-y-3 flex-none">
                  <div className="flex justify-between text-sm text-slate-600">
                    <span>Subtotal</span>
                    <span className="font-mono">Bs. {cartSummary.subtotal.toFixed(2)}</span>
                  </div>

                  <div className="flex justify-between items-center text-sm text-slate-600">
                    <span>Descuento (Bs.)</span>
                    <input
                      type="number"
                      step="0.5"
                      placeholder="0.00"
                      value={descuentoStr}
                      onChange={e => setDescuentoStr(e.target.value)}
                      className="w-20 text-right px-2 py-1 border border-slate-200 rounded-lg text-sm font-mono focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    />
                  </div>

                  <div className="flex justify-between text-base font-extrabold text-slate-900 border-t border-dashed border-slate-200 pt-2.5">
                    <span>TOTAL</span>
                    <span className="font-mono text-xl text-emerald-700">Bs. {cartSummary.total.toFixed(2)}</span>
                  </div>

                  <button
                    onClick={handleFinalizeOrder}
                    disabled={cartSummary.items.length === 0}
                    className="w-full bg-emerald-600 text-white font-semibold py-4 rounded-xl text-base shadow-md cursor-pointer hover:bg-emerald-700 active:scale-99 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Finalizar Pedido
                  </button>
                </div>
              </div>

              {/* Mobile Sticky Floating Cart Bottom Sheet */}
              <div className="lg:hidden fixed bottom-[68px] inset-x-0 z-40">
                <AnimatePresence>
                  {isCartExpanded && (
                    <>
                      {/* Backdrop */}
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 0.4 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setIsCartExpanded(false)}
                        className="fixed inset-0 bg-black z-10"
                      />

                      {/* Expanded Drawer */}
                      <motion.div
                        initial={{ y: '100%' }}
                        animate={{ y: 0 }}
                        exit={{ y: '100%' }}
                        className="relative bg-white rounded-t-3xl shadow-2xl z-20 max-h-[80vh] flex flex-col"
                      >
                        {/* Pull Bar */}
                        <div 
                          onClick={() => setIsCartExpanded(false)}
                          className="py-3 bg-slate-50 border-b border-slate-100 flex justify-center items-center rounded-t-3xl cursor-pointer"
                        >
                          <div className="w-12 h-1 bg-slate-300 rounded-full" />
                        </div>

                        {/* Order Header */}
                        <div className="px-4 py-2 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                          <span className="font-bold text-slate-800 text-base flex items-center gap-1.5">
                            <ShoppingBag className="w-4 h-4 text-emerald-600" />
                            Detalle del Pedido
                          </span>
                          <button
                            onClick={clearCart}
                            className="text-xs text-rose-500 font-semibold py-1 px-2.5 bg-rose-50 rounded-lg cursor-pointer"
                          >
                            Vaciar Todo
                          </button>
                        </div>

                        {/* Customer & Type Selection */}
                        <div className="p-4 border-b border-slate-100 space-y-4">
                          <div>
                            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                              Tipo de Pedido
                            </label>
                            <div className="grid grid-cols-2 gap-2">
                              {(['llevar', 'mesa'] as const).map(t => (
                                <button
                                  key={t}
                                  type="button"
                                  onClick={() => setTipo(t)}
                                  className={`py-2.5 text-xs font-semibold rounded-lg capitalize border transition-colors cursor-pointer ${
                                    tipo === t
                                      ? 'bg-orange-600 text-white border-orange-600'
                                      : 'bg-white text-slate-600 border-slate-200'
                                  }`}
                                >
                                  {t === 'llevar' ? 'Para llevar' : 'Para mesa'}
                                </button>
                              ))}
                            </div>
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                              Método de Pago
                            </label>
                            <div className="grid grid-cols-2 gap-2">
                              {[
                                { id: 'efectivo', label: 'Efectivo' },
                                { id: 'qr', label: 'QR' },
                                { id: 'pedidos ya', label: 'Pedidos Ya' },
                                { id: 'tarjetero', label: 'Tarjetero' }
                              ].map(m => (
                                <button
                                  key={m.id}
                                  type="button"
                                  onClick={() => setMetodoPago(m.id)}
                                  className={`py-2 px-1 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                                    metodoPago === m.id
                                      ? 'bg-orange-600 text-white border-orange-600 shadow-sm'
                                      : 'bg-white text-slate-600 border-slate-200'
                                  }`}
                                >
                                  {m.label}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* Cart Items */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50 max-h-[30vh]">
                          {cartSummary.items.length > 0 ? (
                            cartSummary.items.map(item => (
                              <div key={item.product.id} className="flex justify-between items-center bg-white p-3 rounded-xl border border-slate-100 shadow-2xs">
                                <div className="flex-1 pr-2">
                                  <h5 className="font-semibold text-slate-800 text-sm">{item.product.nombre}</h5>
                                  <span className="text-xs text-slate-500 font-mono">Bs. {item.product.precio.toFixed(2)}</span>
                                </div>
                                
                                <div className="flex items-center gap-1.5">
                                  <button
                                    onClick={() => removeFromCart(item.product.id)}
                                    className="p-1.5 bg-slate-100 text-slate-600 rounded-lg"
                                  >
                                    <Minus className="w-3 h-3" />
                                  </button>
                                  <span className="font-bold text-slate-800 text-xs min-w-5 text-center">{item.cantidad}</span>
                                  <button
                                    onClick={() => addToCart(item.product.id)}
                                    className="p-1.5 bg-slate-100 text-slate-600 rounded-lg"
                                  >
                                    <Plus className="w-3 h-3" />
                                  </button>
                                </div>
                                
                                <div className="w-14 text-right font-extrabold text-slate-800 text-xs pl-1">
                                  Bs. {item.subtotal.toFixed(2)}
                               </div>
                              </div>
                            ))
                          ) : (
                            <div className="py-8 text-center text-slate-400 text-xs">Aún no hay productos</div>
                          )}
                        </div>

                        {/* Totals & Submit inside Expanded Sheet */}
                        <div className="p-4 border-t border-slate-150 bg-white space-y-3">
                          <div className="flex justify-between text-xs text-slate-600">
                            <span>Subtotal</span>
                            <span className="font-mono">Bs. {cartSummary.subtotal.toFixed(2)}</span>
                          </div>

                          <div className="flex justify-between items-center text-xs text-slate-600">
                            <span>Descuento (Bs.)</span>
                            <input
                              type="number"
                              placeholder="0.00"
                              value={descuentoStr}
                              onChange={e => setDescuentoStr(e.target.value)}
                              className="w-20 text-right px-2 py-1 border border-slate-200 rounded-lg text-xs font-mono focus:outline-none"
                            />
                          </div>

                          <div className="flex justify-between text-sm font-extrabold text-slate-900 border-t border-dashed border-slate-200 pt-2">
                            <span>TOTAL DEL PEDIDO</span>
                            <span className="font-mono text-emerald-700">Bs. {cartSummary.total.toFixed(2)}</span>
                          </div>

                          <button
                            onClick={handleFinalizeOrder}
                            className="w-full bg-emerald-600 text-white font-bold py-3 rounded-xl text-base shadow-md cursor-pointer active:scale-98"
                          >
                            Guardar Pedido (Bs. {cartSummary.total.toFixed(2)})
                          </button>
                        </div>
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>

                {/* Collapsed Sticky Bar */}
                {activeCartCount > 0 && !isCartExpanded && (
                  <motion.div
                    initial={{ y: 50, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    className="mx-3 bg-slate-900 text-white rounded-2xl p-3 flex items-center justify-between shadow-lg border border-slate-800"
                    onClick={() => setIsCartExpanded(true)}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="bg-emerald-500 text-white font-extrabold text-xs px-2.5 py-1.5 rounded-lg flex items-center justify-center animate-bounce">
                        {activeCartCount}
                      </span>
                      <div>
                        <p className="text-xs text-slate-400 font-semibold">Ver pedido actual</p>
                        <p className="font-bold text-sm tracking-tight">
                          {tipo === 'mesa' ? 'Para mesa' : 'Para llevar'}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold font-mono text-emerald-400 text-base">Bs. {cartSummary.total.toFixed(2)}</span>
                      <div className="bg-slate-800 p-1.5 rounded-lg text-slate-400">
                        <ChevronUp className="w-4 h-4" />
                      </div>
                    </div>
                  </motion.div>
                )}
              </div>
            </motion.div>
          ) : (
            /* Tab Historial: View & Search orders */
            <motion.div
              key="historial-tab"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="flex flex-col h-full p-4 overflow-hidden"
            >
              {/* History Search Panel */}
              <div className="bg-white p-4 rounded-2xl border border-slate-150 mb-4 flex-none space-y-3">
                <div className="flex flex-col sm:flex-row gap-2">
                  <div className="relative flex-1">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4.5 h-4.5" />
                    <input
                      type="text"
                      value={historySearch}
                      onChange={e => setHistorySearch(e.target.value)}
                      placeholder="Buscar por Nº Pedido o Método de Pago..."
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-1 focus:ring-orange-500"
                    />
                  </div>
                  
                  <select
                    value={historyTypeFilter}
                    onChange={e => setHistoryTypeFilter(e.target.value)}
                    className="px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:outline-none cursor-pointer"
                  >
                    <option value="all">Todos los Tipos</option>
                    <option value="llevar">Para Llevar</option>
                    <option value="mesa">Para Mesa</option>
                  </select>
                </div>
              </div>

              {/* History List */}
              <div className="flex-1 overflow-y-auto space-y-3 pr-1 pb-16">
                {filteredHistory.length > 0 ? (
                  filteredHistory.map(order => {
                    const orderDate = new Date(order.fecha);
                    const formattedDate = orderDate.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
                    const formattedTime = orderDate.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });

                    return (
                      <div key={order.id} className="bg-white border border-slate-250 rounded-2xl p-4 shadow-2xs hover:border-slate-350 transition-all">
                        {/* Title bar */}
                        <div className="flex justify-between items-start pb-3 border-b border-slate-100">
                          <div>
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="font-extrabold text-slate-900 text-base">Pedido #{order.id}</span>
                              <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase ${
                                order.tipo === 'llevar'
                                  ? 'bg-orange-50 text-orange-700 border border-orange-200'
                                  : 'bg-purple-50 text-purple-700 border border-purple-200'
                              }`}>
                                {order.tipo === 'llevar' ? 'Llevar' : 'Mesa'}
                              </span>
                              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase bg-slate-100 text-slate-700 border border-slate-250">
                                {order.metodoPago || 'efectivo'}
                              </span>
                              {order.usuarioTurno && (
                                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                  order.usuarioTurno === 'dia'
                                    ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                    : 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                                }`}>
                                  {order.usuarioTurno === 'dia' ? '☀️ Día' : '🌙 Noche'}
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-1 flex-wrap">
                              <span className="font-medium">{formattedDate}</span>
                              <span>•</span>
                              <span className="font-medium">{formattedTime}</span>
                              {order.cajeroNombre && (
                                <>
                                  <span>•</span>
                                  <span className="font-semibold text-slate-600 bg-slate-100/50 px-1.5 py-0.5 rounded-sm flex items-center gap-0.5">
                                    <User className="w-2.5 h-2.5 text-slate-400" />
                                    {order.cajeroNombre}
                                  </span>
                                </>
                              )}
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => handleDeleteOrderClick(order.id)}
                              className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-4.5 h-4.5" />
                            </button>
                          </div>
                        </div>

                        {/* Product list */}
                        <div className="py-3 space-y-1">
                          {order.detalles.map((det, idx) => (
                            <div key={idx} className="flex justify-between text-xs text-slate-600">
                              <span>
                                <span className="font-bold text-slate-800 pr-1">{det.cantidad}x</span> 
                                {det.nombreProducto}
                              </span>
                              <span className="font-mono text-slate-500">Bs. {det.subtotal.toFixed(2)}</span>
                            </div>
                          ))}
                        </div>

                        {/* Totals bar */}
                        <div className="pt-2 border-t border-dashed border-slate-100 flex justify-between items-center bg-slate-50 -mx-4 -mb-4 p-4 rounded-b-2xl">
                          <div className="text-xs text-slate-500">
                            {order.descuento > 0 && (
                              <span>Desc: <span className="font-mono">Bs. {order.descuento.toFixed(2)}</span></span>
                            )}
                          </div>
                          <div className="flex items-center gap-1">
                            <span className="text-xs text-slate-600 font-bold">Cobrado:</span>
                            <span className="font-extrabold font-mono text-orange-700 text-lg">
                              Bs. {order.total.toFixed(2)}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="py-20 flex flex-col items-center justify-center text-slate-400">
                    <CheckCircle2 className="w-12 h-12 stroke-1 mb-2" />
                    <p className="text-sm">No se encontraron pedidos en el historial.</p>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={modalOpen}
        title={modalConfig.title}
        message={modalConfig.message}
        onConfirm={modalConfig.onConfirm}
        onCancel={() => setModalOpen(false)}
        isDangerous={modalConfig.isDangerous}
      />
    </div>
  );
}
