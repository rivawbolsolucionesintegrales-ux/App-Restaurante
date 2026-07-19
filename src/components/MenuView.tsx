import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, Edit2, Trash2, ChevronUp, ChevronDown, Check, X,
  FolderOpen, Settings2, Package, Tag, ArrowRight, Save, Eye, EyeOff
} from 'lucide-react';
import { Categoria, Producto } from '../types';
import { dbService } from '../services/db';
import ConfirmationModal from './ConfirmationModal';

interface MenuViewProps {
  categorias: Categoria[];
  productos: Producto[];
  onMenuChanged: () => void;
}

type MenuSubTab = 'productos' | 'categorias';

export default function MenuView({ categorias, productos, onMenuChanged }: MenuViewProps) {
  const [activeSubTab, setActiveSubTab] = useState<MenuSubTab>('productos');
  
  // Product Edit Form state
  const [editingProduct, setEditingProduct] = useState<Partial<Producto> | null>(null);
  
  // Category Edit state
  const [editingCategory, setEditingCategory] = useState<Partial<Categoria> | null>(null);
  const [newCatName, setNewCatName] = useState('');

  // Modals confirmation
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [confirmModalConfig, setConfirmModalConfig] = useState({
    title: '',
    message: '',
    onConfirm: () => {},
    isDangerous: false,
  });

  // Category reordering
  const handleMoveCategory = (index: number, direction: 'up' | 'down') => {
    const updated = [...categorias];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex >= 0 && targetIndex < updated.length) {
      // Swap
      const temp = updated[index];
      updated[index] = updated[targetIndex];
      updated[targetIndex] = temp;
      
      dbService.reorderCategorias(updated);
      onMenuChanged();
    }
  };

  // Add or Edit Category
  const handleSaveCategory = (e: React.FormEvent) => {
    e.preventDefault();
    const name = editingCategory?.id ? editingCategory.nombre : newCatName;
    if (!name?.trim()) return;

    dbService.saveCategoria({
      id: editingCategory?.id,
      nombre: name.trim()
    });

    setEditingCategory(null);
    setNewCatName('');
    onMenuChanged();
  };

  const handleDeleteCategoryClick = (id: string, nombre: string) => {
    // Check if category has products
    const productsInCat = productos.filter(p => p.categoriaId === id);
    const hasProductsMsg = productsInCat.length > 0 
      ? ` Al eliminarla, también se eliminarán de forma permanente los ${productsInCat.length} productos que contiene.` 
      : '';

    setConfirmModalConfig({
      title: '¿Eliminar Categoría?',
      message: `¿Estás seguro de que deseas eliminar la categoría "${nombre}"?${hasProductsMsg}`,
      isDangerous: true,
      onConfirm: () => {
        dbService.deleteCategoria(id);
        onMenuChanged();
        setConfirmModalOpen(false);
      }
    });
    setConfirmModalOpen(true);
  };

  // Product Save
  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct?.nombre?.trim() || !editingProduct?.categoriaId || editingProduct.precio === undefined) {
      alert('Por favor complete todos los campos obligatorios.');
      return;
    }

    dbService.saveProducto({
      id: editingProduct.id,
      categoriaId: editingProduct.categoriaId,
      nombre: editingProduct.nombre.trim(),
      descripcion: editingProduct.descripcion?.trim() || '',
      precio: parseFloat(editingProduct.precio as any) || 0,
      disponible: editingProduct.disponible ?? true,
      imagen: editingProduct.imagen?.trim() || undefined
    });

    setEditingProduct(null);
    onMenuChanged();
  };

  // Toggle availability with one single click (highly optimized!)
  const handleToggleProductAvailability = (prod: Producto, e: React.MouseEvent) => {
    e.stopPropagation();
    dbService.saveProducto({
      ...prod,
      disponible: !prod.disponible
    });
    onMenuChanged();
  };

  // Delete Product
  const handleDeleteProductClick = (id: string, nombre: string) => {
    setConfirmModalConfig({
      title: '¿Eliminar Producto?',
      message: `¿Estás seguro de que deseas eliminar el producto "${nombre}"? Esta acción es permanente.`,
      isDangerous: true,
      onConfirm: () => {
        dbService.deleteProducto(id);
        onMenuChanged();
        setConfirmModalOpen(false);
      }
    });
    setConfirmModalOpen(true);
  };

  // Grouped products
  const groupedProducts = useMemo(() => {
    const map: { [key: string]: Producto[] } = {};
    categorias.forEach(cat => {
      map[cat.id] = productos.filter(p => p.categoriaId === cat.id);
    });
    return map;
  }, [categorias, productos]);

  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-hidden" id="menu-screen">
      {/* Header Tabs */}
      <div className="bg-white border-b border-slate-150 px-4 pt-3 pb-2 flex-none shadow-xs">
        <div className="flex gap-2 p-1 bg-slate-100 rounded-xl">
          <button
            type="button"
            id="tab-submenu-productos"
            onClick={() => setActiveSubTab('productos')}
            className={`flex-1 py-3 px-4 rounded-lg font-medium text-sm transition-all flex items-center justify-center gap-2 cursor-pointer ${
              activeSubTab === 'productos'
                ? 'bg-white text-orange-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Package className="w-4 h-4" />
            Productos ({productos.length})
          </button>
          <button
            type="button"
            id="tab-submenu-categorias"
            onClick={() => setActiveSubTab('categorias')}
            className={`flex-1 py-3 px-4 rounded-lg font-medium text-sm transition-all flex items-center justify-center gap-2 cursor-pointer ${
              activeSubTab === 'categorias'
                ? 'bg-white text-orange-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Settings2 className="w-4 h-4" />
            Categorías ({categorias.length})
          </button>
        </div>
      </div>

      {/* Main Panel */}
      <div className="flex-1 overflow-y-auto pb-24">
        <AnimatePresence mode="wait">
          {activeSubTab === 'productos' ? (
            /* Products Management */
            <motion.div
              key="prod-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="p-4 space-y-6"
            >
              {categorias.length === 0 ? (
                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 text-center text-amber-800">
                  <FolderOpen className="w-12 h-12 text-amber-600 mx-auto mb-2" />
                  <h4 className="font-bold text-base mb-1">No hay categorías</h4>
                  <p className="text-sm text-amber-700 mb-4">
                    Para poder agregar productos, primero debes crear al menos una categoría.
                  </p>
                  <button
                    onClick={() => setActiveSubTab('categorias')}
                    className="px-5 py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-semibold text-sm rounded-xl cursor-pointer shadow-sm transition-all flex items-center gap-2 mx-auto"
                  >
                    Crear Categoría <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                categorias.map(cat => {
                  const catProds = groupedProducts[cat.id] || [];
                  return (
                    <div key={cat.id} className="space-y-3">
                      <div className="flex justify-between items-center border-b border-slate-200 pb-1">
                        <h3 className="font-extrabold text-slate-900 text-lg flex items-center gap-2">
                          <Tag className="w-4.5 h-4.5 text-orange-600" />
                          {cat.nombre}
                          <span className="text-xs bg-slate-200 text-slate-700 px-2 py-0.5 rounded-full font-bold font-mono">
                            {catProds.length}
                          </span>
                        </h3>
                      </div>

                      {catProds.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {catProds.map(prod => (
                            <div
                              key={prod.id}
                              onClick={() => setEditingProduct(prod)}
                              className={`p-4 rounded-2xl border bg-white border-slate-200 hover:border-slate-350 transition-all shadow-2xs flex flex-col justify-between relative cursor-pointer ${
                                !prod.disponible && 'opacity-70 bg-slate-50/50'
                              }`}
                            >
                              <div className="flex justify-between items-start gap-4">
                                <div className="space-y-1">
                                  <h4 className="font-semibold text-slate-900 text-base leading-tight">
                                    {prod.nombre}
                                  </h4>
                                  {prod.descripcion && (
                                    <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                                      {prod.descripcion}
                                    </p>
                                  )}
                                </div>
                                <span className="font-extrabold text-slate-800 text-lg font-mono">
                                  Bs. {prod.precio.toFixed(2)}
                                </span>
                              </div>

                              <div className="flex justify-between items-center mt-4 pt-3 border-t border-slate-100" onClick={e => e.stopPropagation()}>
                                <button
                                  type="button"
                                  onClick={(e) => handleToggleProductAvailability(prod, e)}
                                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer transition-all ${
                                    prod.disponible
                                      ? 'bg-orange-50 text-orange-700 border border-orange-200'
                                      : 'bg-rose-50 text-rose-700 border border-rose-200'
                                  }`}
                                >
                                  {prod.disponible ? (
                                    <>
                                      <Eye className="w-3.5 h-3.5" />
                                      Disponible
                                    </>
                                  ) : (
                                    <>
                                      <EyeOff className="w-3.5 h-3.5" />
                                      No Disp.
                                    </>
                                  )}
                                </button>

                                <div className="flex gap-1.5">
                                  <button
                                    onClick={() => setEditingProduct(prod)}
                                    className="p-2 text-slate-500 hover:text-orange-700 hover:bg-orange-50 border border-slate-100 hover:border-orange-200 rounded-xl transition-all cursor-pointer"
                                  >
                                    <Edit2 className="w-4 h-4" />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteProductClick(prod.id, prod.nombre)}
                                    className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 border border-slate-100 hover:border-rose-200 rounded-xl transition-all cursor-pointer"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs text-slate-400 italic py-2 pl-2">
                          No hay productos creados en esta categoría.
                        </p>
                      )}
                    </div>
                  );
                })
              )}
            </motion.div>
          ) : (
            /* Categories Management */
            <motion.div
              key="cat-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="p-4 max-w-xl mx-auto space-y-6"
            >
              {/* Add New Category Form */}
              <form onSubmit={handleSaveCategory} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
                <h4 className="font-bold text-slate-800 text-sm uppercase tracking-wider mb-2">
                  Nueva Categoría
                </h4>
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={newCatName}
                    onChange={e => setNewCatName(e.target.value)}
                    placeholder="Ej. Hamburguesas, Ensaladas, Bebidas..."
                    className="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-base focus:outline-none focus:ring-1 focus:ring-orange-500"
                  />
                  <button
                    type="submit"
                    className="px-5 bg-orange-600 text-white hover:bg-orange-700 font-semibold rounded-xl text-base flex items-center justify-center cursor-pointer shadow-xs"
                  >
                    Agregar
                  </button>
                </div>
              </form>

              {/* Category List */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-150 bg-slate-50/75">
                  <h4 className="font-bold text-slate-800 text-sm uppercase tracking-wider">
                    Orden y Categorías de Menú
                  </h4>
                </div>

                <div className="divide-y divide-slate-150">
                  {categorias.length > 0 ? (
                    categorias.map((cat, index) => (
                      <div key={cat.id} className="p-4 flex items-center justify-between hover:bg-slate-50/50">
                        {editingCategory?.id === cat.id ? (
                          <form onSubmit={handleSaveCategory} className="flex-1 flex gap-2 mr-4">
                            <input
                              type="text"
                              required
                              value={editingCategory.nombre || ''}
                              onChange={e => setEditingCategory({ ...editingCategory, nombre: e.target.value })}
                              className="flex-1 px-3 py-1.5 border border-orange-400 rounded-lg text-sm focus:outline-none"
                            />
                            <button
                              type="submit"
                              className="p-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700"
                            >
                              <Check className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingCategory(null)}
                              className="p-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </form>
                        ) : (
                          <>
                            <span className="font-bold text-slate-800 text-base flex items-center gap-3">
                              <span className="text-xs bg-slate-200 text-slate-600 w-5 h-5 flex items-center justify-center rounded-full font-mono font-bold">
                                {index + 1}
                              </span>
                              {cat.nombre}
                            </span>

                            <div className="flex items-center gap-1.5">
                              {/* Reordering Buttons */}
                              <div className="flex flex-col">
                                <button
                                  type="button"
                                  onClick={() => handleMoveCategory(index, 'up')}
                                  disabled={index === 0}
                                  className="p-1 hover:bg-slate-100 rounded text-slate-500 disabled:opacity-30 cursor-pointer"
                                >
                                  <ChevronUp className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleMoveCategory(index, 'down')}
                                  disabled={index === categorias.length - 1}
                                  className="p-1 hover:bg-slate-100 rounded text-slate-500 disabled:opacity-30 cursor-pointer"
                                >
                                  <ChevronDown className="w-4 h-4" />
                                </button>
                              </div>

                              <div className="h-6 w-[1px] bg-slate-200 mx-1" />

                              <button
                                onClick={() => setEditingCategory(cat)}
                                className="p-2.5 text-slate-400 hover:text-orange-700 hover:bg-orange-50 rounded-xl cursor-pointer"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteCategoryClick(cat.id, cat.nombre)}
                                className="p-2.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    ))
                  ) : (
                    <div className="py-8 text-center text-slate-400 text-sm">
                      No hay categorías registradas.
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Floating Action Button (FAB) for adding new product */}
      {activeSubTab === 'productos' && categorias.length > 0 && (
        <button
          onClick={() => setEditingProduct({ disponible: true, categoriaId: categorias[0]?.id })}
          className="fixed right-6 bottom-24 bg-orange-600 text-white p-4.5 rounded-full shadow-lg hover:bg-orange-700 hover:scale-105 active:scale-95 transition-all cursor-pointer z-40 flex items-center justify-center border border-orange-500"
          id="fab-add-product"
        >
          <Plus className="w-6 h-6 stroke-[2.5]" />
        </button>
      )}

      {/* Product Add/Edit Modal Sheet */}
      <AnimatePresence>
        {editingProduct && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setEditingProduct(null)}
              className="fixed inset-0 bg-black"
            />

            {/* Bottom Sheet Form */}
            <motion.div
              initial={{ y: '100%', opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: '100%', opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 280 }}
              className="relative w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl p-6 shadow-2xl z-10 border border-slate-100 max-h-[92vh] overflow-y-auto pb-10 sm:pb-6"
            >
              <div className="w-12 h-1 bg-slate-200 rounded-full mx-auto mb-5 sm:hidden" />

              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold text-slate-900">
                  {editingProduct.id ? 'Editar Producto' : 'Nuevo Producto'}
                </h3>
                <button
                  onClick={() => setEditingProduct(null)}
                  className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-500 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveProduct} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                    Nombre del Producto *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingProduct.nombre || ''}
                    onChange={e => setEditingProduct({ ...editingProduct, nombre: e.target.value })}
                    placeholder="Ej. Hamburguesa con Queso"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-orange-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                      Precio (Bs.) *
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={editingProduct.precio !== undefined ? editingProduct.precio : ''}
                      onChange={e => setEditingProduct({ ...editingProduct, precio: parseFloat(e.target.value) || 0 })}
                      placeholder="0.00"
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold focus:outline-none focus:ring-1 focus:ring-orange-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                      Categoría *
                    </label>
                    <select
                      value={editingProduct.categoriaId || ''}
                      onChange={e => setEditingProduct({ ...editingProduct, categoriaId: e.target.value })}
                      className="w-full px-3 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 focus:outline-none focus:ring-1 focus:ring-orange-500 cursor-pointer"
                    >
                      {categorias.map(cat => (
                        <option key={cat.id} value={cat.id}>
                          {cat.nombre}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                    Descripción
                  </label>
                  <textarea
                    value={editingProduct.descripcion || ''}
                    onChange={e => setEditingProduct({ ...editingProduct, descripcion: e.target.value })}
                    placeholder="Describe los ingredientes, tamaño, etc..."
                    rows={2}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-orange-500 resize-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                    URL de Imagen (Opcional)
                  </label>
                  <input
                    type="text"
                    value={editingProduct.imagen || ''}
                    onChange={e => setEditingProduct({ ...editingProduct, imagen: e.target.value })}
                    placeholder="https://ejemplo.com/imagen.jpg"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none"
                  />
                </div>

                <div className="flex items-center justify-between py-2 px-4 bg-slate-50 rounded-xl border border-slate-150">
                  <span className="text-sm font-bold text-slate-700">Disponible para Pedidos</span>
                  <button
                    type="button"
                    onClick={() => setEditingProduct({ ...editingProduct, disponible: !editingProduct.disponible })}
                    className={`px-4 py-2 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                      editingProduct.disponible ?? true
                        ? 'bg-orange-600 text-white shadow-xs'
                        : 'bg-rose-600 text-white shadow-xs'
                    }`}
                  >
                    {editingProduct.disponible ?? true ? 'SÍ' : 'NO'}
                  </button>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditingProduct(null)}
                    className="flex-1 py-3.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl text-sm cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-3.5 px-4 bg-orange-600 hover:bg-orange-700 text-white font-semibold rounded-xl text-sm shadow-md cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Save className="w-4 h-4" />
                    Guardar
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={confirmModalOpen}
        title={confirmModalConfig.title}
        message={confirmModalConfig.message}
        onConfirm={confirmModalConfig.onConfirm}
        onCancel={() => setConfirmModalOpen(false)}
        isDangerous={confirmModalConfig.isDangerous}
      />
    </div>
  );
}
