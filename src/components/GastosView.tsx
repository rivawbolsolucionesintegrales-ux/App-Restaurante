import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, Search, Trash2, Edit2, Filter, Calendar, Tag, CreditCard, 
  Settings, Check, X, FileText, Landmark, CircleDollarSign
} from 'lucide-react';
import { Gasto } from '../types';
import { dbService } from '../services/db';
import ConfirmationModal from './ConfirmationModal';

interface GastosViewProps {
  gastos: Gasto[];
  onGastosChanged: () => void;
}

export default function GastosView({ gastos, onGastosChanged }: GastosViewProps) {
  // Expense forms states
  const [editingGasto, setEditingGasto] = useState<Partial<Gasto> | null>(null);
  
  // Expense categories state
  const [gastoCategorias, setGastoCategorias] = useState<string[]>(dbService.getGastoCategorias());
  const [isEditingCats, setIsEditingCats] = useState(false);
  const [newCatInput, setNewCatInput] = useState('');

  // Filters State
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterProveedor, setFilterProveedor] = useState('');
  const [filterFechaInicio, setFilterFechaInicio] = useState('');
  const [filterFechaFin, setFilterFechaFin] = useState('');

  // Confirmation Modal
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmConfig, setConfirmConfig] = useState({
    title: '',
    message: '',
    onConfirm: () => {},
  });

  // Filtered expense list
  const filteredGastos = useMemo(() => {
    return gastos.filter(g => {
      const matchCat = filterCategory === 'all' || g.categoria === filterCategory;
      const matchProv = !filterProveedor.trim() || g.proveedor.toLowerCase().includes(filterProveedor.toLowerCase()) || g.descripcion.toLowerCase().includes(filterProveedor.toLowerCase());
      
      let matchDate = true;
      if (filterFechaInicio) {
        matchDate = matchDate && g.fecha >= filterFechaInicio;
      }
      if (filterFechaFin) {
        matchDate = matchDate && g.fecha <= filterFechaFin;
      }

      return matchCat && matchProv && matchDate;
    });
  }, [gastos, filterCategory, filterProveedor, filterFechaInicio, filterFechaFin]);

  // Totals of filtered expenses
  const filteredTotal = useMemo(() => {
    return filteredGastos.reduce((sum, g) => sum + g.monto, 0);
  }, [filteredGastos]);

  // Save Expense Category List
  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatInput.trim()) return;
    if (gastoCategorias.includes(newCatInput.trim())) {
      alert('Esta categoría ya existe.');
      return;
    }
    const updated = [...gastoCategorias, newCatInput.trim()];
    setGastoCategorias(updated);
    dbService.saveGastoCategorias(updated);
    setNewCatInput('');
  };

  const handleDeleteCategory = (catName: string) => {
    setConfirmConfig({
      title: '¿Eliminar Categoría de Gasto?',
      message: `¿Estás seguro de que deseas eliminar la categoría de gasto "${catName}"? Esto no eliminará los gastos ya registrados bajo esta categoría, pero no podrás seleccionar esta categoría para futuros gastos.`,
      onConfirm: () => {
        const updated = gastoCategorias.filter(c => c !== catName);
        setGastoCategorias(updated);
        dbService.saveGastoCategorias(updated);
        setConfirmOpen(false);
      }
    });
    setConfirmOpen(true);
  };

  // Save/Create Gasto
  const handleSaveGasto = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingGasto?.fecha || !editingGasto?.categoria || !editingGasto?.proveedor || !editingGasto?.descripcion || editingGasto.monto === undefined) {
      alert('Por favor complete todos los campos obligatorios.');
      return;
    }

    dbService.saveGasto({
      id: editingGasto.id,
      fecha: editingGasto.fecha,
      categoria: editingGasto.categoria,
      proveedor: editingGasto.proveedor.trim(),
      descripcion: editingGasto.descripcion.trim(),
      monto: parseFloat(editingGasto.monto as any) || 0,
      metodoPago: editingGasto.metodoPago || 'Efectivo',
      observaciones: editingGasto.observaciones?.trim() || undefined,
    });

    setEditingGasto(null);
    onGastosChanged();
  };

  // Delete Gasto click
  const handleDeleteGastoClick = (id: string, prov: string, monto: number) => {
    setConfirmConfig({
      title: '¿Eliminar Gasto?',
      message: `¿Estás seguro de que deseas eliminar el registro de gasto para "${prov}" de Bs. {monto.toFixed(2)}? Esta acción es irreversible.`,
      onConfirm: () => {
        dbService.deleteGasto(id);
        onGastosChanged();
        setConfirmOpen(false);
      }
    });
    setConfirmOpen(true);
  };

  const clearFilters = () => {
    setFilterCategory('all');
    setFilterProveedor('');
    setFilterFechaInicio('');
    setFilterFechaFin('');
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-hidden" id="gastos-screen">
      {/* Filters Summary Panel */}
      <div className="bg-white border-b border-slate-150 p-4 flex-none space-y-3 shadow-xs">
        <div className="flex items-center justify-between">
          <h2 className="font-extrabold text-slate-900 text-lg flex items-center gap-2">
            <CircleDollarSign className="w-5.5 h-5.5 text-rose-600" />
            Gastos Operativos
          </h2>
          
          <button
            onClick={() => setIsEditingCats(true)}
            className="text-xs text-slate-600 hover:text-orange-700 font-bold flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200/80 rounded-lg cursor-pointer"
          >
            <Settings className="w-3.5 h-3.5" />
            Categorías
          </button>
        </div>

        {/* Filter Form Controls */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {/* Supplier Search */}
          <div className="relative col-span-2 md:col-span-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input
              type="text"
              value={filterProveedor}
              onChange={e => setFilterProveedor(e.target.value)}
              placeholder="Proveedor o detalle..."
              className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-orange-500"
            />
          </div>

          {/* Category Dropdown */}
          <div>
            <select
              value={filterCategory}
              onChange={e => setFilterCategory(e.target.value)}
              className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none cursor-pointer"
            >
              <option value="all">Todas las Categorías</option>
              {gastoCategorias.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* Date range filters */}
          <div className="flex gap-1">
            <input
              type="date"
              value={filterFechaInicio}
              onChange={e => setFilterFechaInicio(e.target.value)}
              className="w-full px-2 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-600 focus:outline-none"
              title="Fecha Inicio"
            />
            <input
              type="date"
              value={filterFechaFin}
              onChange={e => setFilterFechaFin(e.target.value)}
              className="w-full px-2 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-600 focus:outline-none"
              title="Fecha Fin"
            />
          </div>
        </div>

        {/* Filters Active indicator */}
        {(filterCategory !== 'all' || filterProveedor || filterFechaInicio || filterFechaFin) && (
          <div className="flex items-center justify-between bg-slate-50 p-2.5 rounded-lg text-xs">
            <span className="text-slate-600">
              Mostrando <span className="font-bold text-slate-800">{filteredGastos.length}</span> gastos filtrados
            </span>
            <button
              onClick={clearFilters}
              className="text-orange-700 font-extrabold hover:underline"
            >
              Limpiar Filtros
            </button>
          </div>
        )}
      </div>

      {/* Main Expense History Content */}
      <div className="flex-1 overflow-y-auto p-4 pb-24 space-y-3">
        {/* Total sum card */}
        <div className="bg-slate-950 text-white rounded-2xl p-5 shadow-md flex justify-between items-center relative overflow-hidden">
          <div className="absolute right-0 bottom-0 opacity-5 -mr-4 -mb-4">
            <CircleDollarSign className="w-40 h-40" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Total de Gastos Seleccionados</p>
            <h3 className="text-3xl font-extrabold tracking-tight mt-1 font-mono text-rose-400">
              Bs. {filteredTotal.toFixed(2)}
            </h3>
          </div>
          <span className="bg-slate-800 text-slate-300 text-xs px-3 py-1 rounded-full font-semibold border border-slate-700">
            {filteredGastos.length} registros
          </span>
        </div>

        {/* Expense list */}
        <div className="space-y-3">
          {filteredGastos.length > 0 ? (
            filteredGastos.map(g => {
              const formattedDate = new Date(g.fecha + 'T00:00:00').toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' });
              return (
                <div 
                  key={g.id} 
                  onClick={() => setEditingGasto(g)}
                  className="bg-white border border-slate-200 hover:border-slate-350 rounded-2xl p-4 shadow-2xs transition-all flex justify-between items-start cursor-pointer"
                >
                  <div className="space-y-1.5 flex-1 pr-4">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="bg-rose-50 text-rose-700 border border-rose-100 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase">
                        {g.categoria}
                      </span>
                      <span className="text-xs text-slate-500 font-medium flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-slate-400" />
                        {formattedDate}
                      </span>
                      <span className="text-xs text-slate-500 font-medium flex items-center gap-1">
                        <CreditCard className="w-3 h-3 text-slate-400" />
                        {g.metodoPago}
                      </span>
                    </div>

                    <div>
                      <h4 className="font-extrabold text-slate-800 text-base leading-snug">{g.proveedor}</h4>
                      <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{g.descripcion}</p>
                      {g.observaciones && (
                        <p className="text-[11px] text-slate-400 italic bg-slate-50 p-2 rounded-lg mt-1.5 border border-dashed border-slate-150">
                          {g.observaciones}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-3" onClick={e => e.stopPropagation()}>
                    <span className="font-mono font-extrabold text-lg text-rose-600">
                      -Bs. {g.monto.toFixed(2)}
                    </span>
                    
                    <div className="flex gap-1">
                      <button
                        onClick={() => setEditingGasto(g)}
                        className="p-2 text-slate-400 hover:text-orange-700 hover:bg-orange-50 rounded-xl transition-colors cursor-pointer"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteGastoClick(g.id, g.proveedor, g.monto)}
                        className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="py-16 text-center text-slate-400">
              <FileText className="w-12 h-12 stroke-1 mx-auto mb-2" />
              <p className="text-sm">No se encontraron gastos con los filtros aplicados.</p>
            </div>
          )}
        </div>
      </div>

      {/* Floating Action Button (FAB) to record new Expense */}
      <button
        onClick={() => setEditingGasto({ fecha: new Date().toISOString().split('T')[0], metodoPago: 'Efectivo', categoria: gastoCategorias[0] })}
        className="fixed right-6 bottom-24 bg-rose-600 text-white p-4.5 rounded-full shadow-lg hover:bg-rose-700 hover:scale-105 active:scale-95 transition-all cursor-pointer z-40 border border-rose-500"
        id="fab-add-gasto"
      >
        <Plus className="w-6 h-6 stroke-[2.5]" />
      </button>

      {/* Expense Add/Edit Modal Bottom Sheet */}
      <AnimatePresence>
        {editingGasto && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setEditingGasto(null)}
              className="fixed inset-0 bg-black"
            />

            {/* Content Form Sheet */}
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
                  {editingGasto.id ? 'Editar Registro de Gasto' : 'Registrar Nuevo Gasto'}
                </h3>
                <button
                  onClick={() => setEditingGasto(null)}
                  className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-500 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveGasto} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                      Fecha *
                    </label>
                    <input
                      type="date"
                      required
                      value={editingGasto.fecha || ''}
                      onChange={e => setEditingGasto({ ...editingGasto, fecha: e.target.value })}
                      className="w-full px-3 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-orange-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                      Categoría Gasto *
                    </label>
                    <select
                      value={editingGasto.categoria || ''}
                      onChange={e => setEditingGasto({ ...editingGasto, categoria: e.target.value })}
                      className="w-full px-3 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 focus:outline-none cursor-pointer"
                    >
                      {gastoCategorias.map(cat => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                    Proveedor *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingGasto.proveedor || ''}
                    onChange={e => setEditingGasto({ ...editingGasto, proveedor: e.target.value })}
                    placeholder="Ej. Carnicería Don Julio, Compañía Eléctrica..."
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-orange-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                      Monto (Bs.) *
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={editingGasto.monto !== undefined ? editingGasto.monto : ''}
                      onChange={e => setEditingGasto({ ...editingGasto, monto: parseFloat(e.target.value) || 0 })}
                      placeholder="0.00"
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold focus:outline-none focus:ring-1 focus:ring-orange-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                      Método de Pago *
                    </label>
                    <select
                      value={editingGasto.metodoPago || 'Efectivo'}
                      onChange={e => setEditingGasto({ ...editingGasto, metodoPago: e.target.value })}
                      className="w-full px-3 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 focus:outline-none cursor-pointer"
                    >
                      <option value="Efectivo">Efectivo</option>
                      <option value="QR">QR</option>
                      <option value="Tarjeta">Tarjeta</option>
                      <option value="Prestamo">Préstamo</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                    Detalle / Descripción *
                  </label>
                  <textarea
                    required
                    value={editingGasto.descripcion || ''}
                    onChange={e => setEditingGasto({ ...editingGasto, descripcion: e.target.value })}
                    placeholder="Describe lo comprado o contratado..."
                    rows={2}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-orange-500 resize-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                    Observaciones adicionales
                  </label>
                  <input
                    type="text"
                    value={editingGasto.observaciones || ''}
                    onChange={e => setEditingGasto({ ...editingGasto, observaciones: e.target.value })}
                    placeholder="Ej. Factura Nº A-4521, pendiente de reembolso..."
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none"
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditingGasto(null)}
                    className="flex-1 py-3.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl text-sm cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-3.5 px-4 bg-rose-600 hover:bg-rose-700 text-white font-semibold rounded-xl text-sm shadow-md cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    Guardar Gasto
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Editable Expense Categories Modal Panel */}
      <AnimatePresence>
        {isEditingCats && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsEditingCats(false)}
              className="fixed inset-0 bg-black"
            />

            {/* Category Dialog */}
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-sm bg-white rounded-2xl p-6 shadow-xl z-10 border border-slate-100 max-h-[85vh] flex flex-col"
            >
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-slate-900 text-base">Editar Categorías de Gasto</h3>
                <button
                  onClick={() => setIsEditingCats(false)}
                  className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Add category row */}
              <form onSubmit={handleAddCategory} className="flex gap-1.5 mb-4">
                <input
                  type="text"
                  required
                  value={newCatInput}
                  onChange={e => setNewCatInput(e.target.value)}
                  placeholder="Nueva Categoría"
                  className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-orange-500"
                />
                <button
                  type="submit"
                  className="p-2 bg-slate-950 text-white hover:bg-slate-800 rounded-xl cursor-pointer"
                >
                  <Plus className="w-5 h-5" />
                </button>
              </form>

              {/* Categories scrollable list */}
              <div className="flex-1 overflow-y-auto divide-y divide-slate-150 border border-slate-200 rounded-xl bg-slate-50/50">
                {gastoCategorias.map(cat => (
                  <div key={cat} className="p-3.5 flex justify-between items-center text-sm font-semibold text-slate-700 bg-white">
                    <span>{cat}</span>
                    {gastoCategorias.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleDeleteCategory(cat)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <button
                onClick={() => setIsEditingCats(false)}
                className="mt-4 w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl text-sm cursor-pointer"
              >
                Cerrar
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Confirmation Dialog */}
      <ConfirmationModal
        isOpen={confirmOpen}
        title={confirmConfig.title}
        message={confirmConfig.message}
        onConfirm={confirmConfig.onConfirm}
        onCancel={() => setConfirmOpen(false)}
        isDangerous={true}
      />
    </div>
  );
}
