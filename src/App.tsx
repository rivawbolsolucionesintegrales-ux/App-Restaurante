import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShoppingBag, Utensils, PiggyBank, BarChart3, 
  Sparkles, Coffee, Store, User, LogOut, Sun, Moon, ChevronRight, X
} from 'lucide-react';

import { dbService } from './services/db';
import { Categoria, Producto, Pedido, Gasto } from './types';

// Sub views
import PedidosView from './components/PedidosView';
import MenuView from './components/MenuView';
import GastosView from './components/GastosView';
import DashboardView from './components/DashboardView';

// PWA custom components and hook
import { usePWA } from './hooks/usePWA';
import SplashScreen from './components/SplashScreen';
import InstallPrompt from './components/InstallPrompt';

type MainTab = 'pedidos' | 'menu' | 'gastos' | 'dashboard';

export default function App() {
  const [activeTab, setActiveTab] = useState<MainTab>('pedidos');

  // PWA states and Splash control
  const { canInstall, isInstalled, isIOS, triggerInstall } = usePWA();
  const [showSplash, setShowSplash] = useState(true);
  const [showManualInstallModal, setShowManualInstallModal] = useState(false);

  // Active cashier/user state
  const [cajeroNombre, setCajeroNombre] = useState<string>(() => {
    return localStorage.getItem('resto_pwa_cajero_nombre') || '';
  });

  // Active shift/turn: 'dia' (Ventas Día) or 'noche' (Ventas Noche)
  const [usuarioTurno, setUsuarioTurno] = useState<'dia' | 'noche'>(() => {
    return (localStorage.getItem('resto_pwa_usuario_turno') as 'dia' | 'noche') || 'dia';
  });

  // Temporal inputs for the login form
  const [cajeroInput, setCajeroInput] = useState('');
  const [turnoInput, setTurnoInput] = useState<'dia' | 'noche'>('dia');

  const handleUsuarioTurnoChange = (turno: 'dia' | 'noche') => {
    setUsuarioTurno(turno);
    localStorage.setItem('resto_pwa_usuario_turno', turno);
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cajeroInput.trim()) {
      alert('Por favor, ingresa tu nombre de cajero.');
      return;
    }
    const cleanNombre = cajeroInput.trim();
    setCajeroNombre(cleanNombre);
    localStorage.setItem('resto_pwa_cajero_nombre', cleanNombre);
    setUsuarioTurno(turnoInput);
    localStorage.setItem('resto_pwa_usuario_turno', turnoInput);
  };

  const handleLogout = () => {
    if (confirm('¿Estás seguro de que deseas cerrar sesión del turno actual?')) {
      setCajeroNombre('');
      localStorage.removeItem('resto_pwa_cajero_nombre');
      setCajeroInput('');
    }
  };

  // Synchronized States
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [productos, setProductos] = useState<Producto[]>([]);
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [gastos, setGastos] = useState<Gasto[]>([]);

  // Reload everything from DB Service
  const reloadData = () => {
    setCategorias(dbService.getCategorias());
    setProductos(dbService.getProductos());
    setPedidos(dbService.getPedidos());
    setGastos(dbService.getGastos());
  };

  // Initial load
  useEffect(() => {
    reloadData();
  }, []);

  // Sync callbacks passed down to children to maintain reactive integrity
  const handleMenuChanged = () => {
    reloadData();
  };

  const handleOrderSaved = () => {
    reloadData();
  };

  const handleGastosChanged = () => {
    reloadData();
  };

  // Render Splash Screen initially
  if (showSplash) {
    return <SplashScreen onComplete={() => setShowSplash(false)} />;
  }

  // 1. If not logged in, show the beautiful Cashier Setup Form module
  if (!cajeroNombre) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-linear-to-br from-orange-50 via-slate-50 to-orange-100 p-4">
        {/* Decorative elements */}
        <div className="absolute top-12 left-12 w-24 h-24 bg-orange-400/10 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute bottom-12 right-12 w-32 h-32 bg-emerald-400/10 rounded-full blur-2xl pointer-events-none" />

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden"
        >
          {/* Subtle branding accent line */}
          <div className="absolute top-0 inset-x-0 h-1.5 bg-linear-to-r from-orange-500 to-amber-500" />
          
          <div className="flex flex-col items-center text-center mb-6">
            <div className="w-20 h-20 rounded-full border-2 border-slate-100 p-0.5 bg-white shadow-md mb-3 flex items-center justify-center overflow-hidden">
              <img src="/icon-192.png" alt="El Chaquito Logo" className="w-full h-full object-cover rounded-full" referrerPolicy="no-referrer" />
            </div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight uppercase">EL CHAQUITO</h1>
            <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mt-0.5">Gestión de Turno y Comandas</p>
          </div>

          <form onSubmit={handleLoginSubmit} className="space-y-6">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                Nombre del Cajero(a) *
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400">
                  <User className="w-5 h-5" />
                </span>
                <input
                  type="text"
                  required
                  placeholder="Ej. María Delgado, Juan Pérez"
                  value={cajeroInput}
                  onChange={e => setCajeroInput(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-semibold text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 focus:bg-white transition-all shadow-2xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                Selecciona tu Turno de Trabajo *
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setTurnoInput('dia')}
                  className={`flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all cursor-pointer ${
                    turnoInput === 'dia'
                      ? 'border-orange-500 bg-orange-50/50 text-orange-800 shadow-sm'
                      : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300'
                  }`}
                >
                  <Sun className={`w-7 h-7 mb-2 transition-transform ${turnoInput === 'dia' ? 'scale-110 text-orange-500' : 'text-slate-400'}`} />
                  <span className="text-sm font-extrabold">Turno Día</span>
                  <span className="text-[10px] font-semibold text-slate-400 mt-1">Ventas de Mañana</span>
                </button>

                <button
                  type="button"
                  onClick={() => setTurnoInput('noche')}
                  className={`flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all cursor-pointer ${
                    turnoInput === 'noche'
                      ? 'border-indigo-500 bg-indigo-50/50 text-indigo-900 shadow-sm'
                      : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300'
                  }`}
                >
                  <Moon className={`w-7 h-7 mb-2 transition-transform ${turnoInput === 'noche' ? 'scale-110 text-indigo-500' : 'text-slate-400'}`} />
                  <span className="text-sm font-extrabold">Turno Noche</span>
                  <span className="text-[10px] font-semibold text-slate-400 mt-1">Ventas de Tarde/Noche</span>
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-orange-600 hover:bg-orange-700 text-white font-extrabold py-3.5 rounded-2xl text-sm shadow-lg shadow-orange-600/10 hover:shadow-orange-600/25 transition-all cursor-pointer flex items-center justify-center gap-1.5 group active:scale-98"
            >
              Ingresar al Turno
              <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
            </button>
          </form>

          {/* Inline PWA Quick Installation Prompt on First Entry */}
          {!isInstalled && (
            <div className="mt-5 pt-5 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  if (canInstall) {
                    triggerInstall();
                  } else {
                    setShowManualInstallModal(true);
                  }
                }}
                className="w-full bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-black py-3.5 rounded-2xl text-xs shadow-md transition-all cursor-pointer flex items-center justify-center gap-2 active:scale-98"
              >
                📲 INSTALAR APLICACIÓN
              </button>
              <p className="text-[10px] text-slate-400 text-center font-bold mt-2 uppercase tracking-widest animate-pulse">
                Acceso rápido desde tu pantalla de inicio
              </p>
            </div>
          )}

          {isIOS && !isInstalled && (
            <div className="mt-5 pt-4 border-t border-slate-100 bg-orange-50/40 p-3.5 rounded-2xl border border-orange-100/50">
              <p className="text-[11px] text-orange-950 font-black mb-1 flex items-center gap-1 justify-center">
                <span>💡 Tip para iPhone/iPad (iOS):</span>
              </p>
              <p className="text-[10px] text-slate-500 text-center font-medium leading-relaxed">
                Abre esta app en <span className="font-bold text-slate-800">Safari</span>, pulsa el botón de <span className="font-bold text-slate-800">Compartir</span> (↑) y selecciona <span className="font-bold text-slate-800">"Añadir a pantalla de inicio"</span> (+).
              </p>
            </div>
          )}
        </motion.div>
        
        <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest mt-8">El Chaquito PWA • v1.1.0</p>
      </div>
    );
  }

  // 2. Normal Full-Application view once logged in
  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-slate-50 text-slate-800 font-sans antialiased">
      
      {/* Top Application Bar */}
      <header className="bg-white border-b border-slate-150 px-4 py-2 sm:py-3 flex-none flex flex-col sm:flex-row items-center justify-between gap-2 shadow-xs">
        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <div className="w-9 h-9 rounded-full border border-slate-150 p-0.5 bg-white shadow-xs flex items-center justify-center overflow-hidden flex-shrink-0">
            <img src="/favicon.png" alt="El Chaquito Logo" className="w-full h-full object-cover rounded-full" referrerPolicy="no-referrer" />
          </div>
          <div>
            <h1 className="font-black text-slate-900 text-base leading-none tracking-tight uppercase">EL CHAQUITO</h1>
            <span className="text-[9px] text-orange-600 font-black uppercase tracking-widest block mt-0.5">Gestión de Restaurante</span>
          </div>
        </div>
        
        {/* User Registry & Shift Toggle */}
        <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2 w-full sm:w-auto">
          {!isInstalled && (
            <button
              onClick={() => {
                if (canInstall) {
                  triggerInstall();
                } else {
                  setShowManualInstallModal(true);
                }
              }}
              className="px-3 py-1.5 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-black text-[11px] rounded-xl transition-all shadow-xs flex items-center gap-1 cursor-pointer active:scale-95"
            >
              📲 INSTALAR APP
            </button>
          )}

          <div className="flex items-center gap-2 bg-slate-100 pl-3 pr-2 py-1 rounded-xl border border-slate-200">
            <div className="flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-slate-500" />
              <div className="text-left">
                <p className="text-[9px] text-slate-400 font-bold leading-none uppercase">Cajero(a)</p>
                <p className="text-xs font-extrabold text-slate-800 leading-tight mt-0.5 max-w-[100px] truncate">{cajeroNombre}</p>
              </div>
            </div>
            
            <button
              onClick={handleLogout}
              title="Cerrar sesión del cajero actual"
              className="ml-1 p-1 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
            <button
              onClick={() => handleUsuarioTurnoChange('dia')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer ${
                usuarioTurno === 'dia'
                  ? 'bg-white text-orange-700 shadow-xs border border-orange-100'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              ☀️ Día
            </button>
            <button
              onClick={() => handleUsuarioTurnoChange('noche')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer ${
                usuarioTurno === 'noche'
                  ? 'bg-white text-orange-700 shadow-xs border border-orange-100'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              🌙 Noche
            </button>
          </div>
        </div>
      </header>

      {/* Main Panel View Area */}
      <main className="flex-1 overflow-hidden bg-slate-50 relative">
        <AnimatePresence mode="wait">
          {activeTab === 'pedidos' && (
            <motion.div
              key="pedidos"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="h-full"
            >
              <PedidosView
                categorias={categorias}
                productos={productos}
                onOrderSaved={handleOrderSaved}
                usuarioTurno={usuarioTurno}
                cajeroNombre={cajeroNombre}
              />
            </motion.div>
          )}

          {activeTab === 'menu' && (
            <motion.div
              key="menu"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="h-full"
            >
              <MenuView
                categorias={categorias}
                productos={productos}
                onMenuChanged={handleMenuChanged}
              />
            </motion.div>
          )}

          {activeTab === 'gastos' && (
            <motion.div
              key="gastos"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="h-full"
            >
              <GastosView
                gastos={gastos}
                onGastosChanged={handleGastosChanged}
              />
            </motion.div>
          )}

          {activeTab === 'dashboard' && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="h-full"
            >
              <DashboardView
                pedidos={pedidos}
                gastos={gastos}
                productos={productos}
                categorias={categorias}
                usuarioTurno={usuarioTurno}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Sticky Bottom Navigation Bar (Optimized for single-hand use) */}
      <nav className="fixed bottom-0 inset-x-0 h-[68px] bg-white/95 backdrop-blur-md border-t border-slate-200 z-50 flex justify-around items-center px-4 shadow-xl pb-safe">
        
        {/* Tab: Pedidos */}
        <button
          type="button"
          id="nav-tab-pedidos"
          onClick={() => setActiveTab('pedidos')}
          className={`flex flex-col items-center justify-center flex-1 h-full py-1 cursor-pointer transition-all ${
            activeTab === 'pedidos' ? 'text-orange-600 scale-105' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <div className="relative">
            <ShoppingBag className="w-5.5 h-5.5 stroke-[2.2]" />
            {activeTab !== 'pedidos' && (
              <span className="absolute -top-1 -right-1 bg-orange-500 w-2 h-2 rounded-full" />
            )}
          </div>
          <span className="text-[10px] font-extrabold tracking-tight mt-1">Pedidos</span>
        </button>

         {/* Tab: Menú */}
        <button
          type="button"
          id="nav-tab-menu"
          onClick={() => setActiveTab('menu')}
          className={`flex flex-col items-center justify-center flex-1 h-full py-1 cursor-pointer transition-all ${
            activeTab === 'menu' ? 'text-orange-600 scale-105' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <Utensils className="w-5.5 h-5.5 stroke-[2.2]" />
          <span className="text-[10px] font-extrabold tracking-tight mt-1">Menú</span>
        </button>

        {/* Tab: Gastos */}
        <button
          type="button"
          id="nav-tab-gastos"
          onClick={() => setActiveTab('gastos')}
          className={`flex flex-col items-center justify-center flex-1 h-full py-1 cursor-pointer transition-all ${
            activeTab === 'gastos' ? 'text-orange-600 scale-105' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <PiggyBank className="w-5.5 h-5.5 stroke-[2.2]" />
          <span className="text-[10px] font-extrabold tracking-tight mt-1">Gastos</span>
        </button>

        {/* Tab: Dashboard */}
        <button
          type="button"
          id="nav-tab-dashboard"
          onClick={() => setActiveTab('dashboard')}
          className={`flex flex-col items-center justify-center flex-1 h-full py-1 cursor-pointer transition-all ${
            activeTab === 'dashboard' ? 'text-orange-600 scale-105' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <BarChart3 className="w-5.5 h-5.5 stroke-[2.2]" />
          <span className="text-[10px] font-extrabold tracking-tight mt-1">Dashboard</span>
        </button>

      </nav>

      {/* PWA Floating Install Prompt */}
      <InstallPrompt />

      {/* Custom Manual PWA Installation Guide Modal */}
      {showManualInstallModal && (
        <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="relative w-full max-w-sm bg-slate-900 text-white border border-slate-800 rounded-3xl p-6 shadow-2xl overflow-hidden">
            {/* Ambient orange glow gradient at the top */}
            <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-orange-500 via-amber-500 to-yellow-500" />
            
            <button
              onClick={() => setShowManualInstallModal(false)}
              className="absolute top-4 right-4 p-1 text-slate-400 hover:text-white rounded-xl hover:bg-white/10 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-xl border border-white/10 p-0.5 bg-slate-950 flex-shrink-0 flex items-center justify-center overflow-hidden">
                <img src="/favicon.png" alt="El Chaquito Logo" className="w-full h-full object-cover rounded-lg" referrerPolicy="no-referrer" />
              </div>
              <div>
                <h3 className="font-extrabold text-white text-base">Instalar El Chaquito</h3>
                <p className="text-[10px] text-orange-400 font-extrabold uppercase tracking-wider">Aplicación Web Progresiva</p>
              </div>
            </div>

            <div className="space-y-4 text-xs font-semibold">
              {isIOS ? (
                /* iOS (iPhone/iPad) Safari Guide */
                <div className="space-y-3.5">
                  <p className="text-slate-300 leading-relaxed text-[11px]">
                    Sigue estos pasos para instalar en tu <span className="font-bold text-white">iPhone</span> o <span className="font-bold text-white">iPad</span>:
                  </p>
                  <ol className="space-y-3 list-decimal list-inside text-slate-200 pl-1 text-[11px] leading-relaxed">
                    <li>Abre esta página en el navegador <span className="font-bold text-white">Safari</span>.</li>
                    <li>Toca el botón <span className="font-bold text-orange-400">Compartir</span> (icono <span className="inline-flex bg-white/10 px-1.5 py-0.5 rounded text-[10px]">↑</span> en la barra inferior).</li>
                    <li>Desliza y selecciona <span className="font-bold text-orange-400">"Añadir a pantalla de inicio"</span> (icono <span className="inline-flex bg-white/10 px-1.5 py-0.5 rounded text-[10px] font-bold">+</span>).</li>
                    <li>Toca <span className="font-bold text-emerald-400">"Añadir"</span> arriba a la derecha.</li>
                  </ol>
                </div>
              ) : (
                /* Android (Chrome, Edge, Samsung Internet, Firefox) Guide */
                <div className="space-y-3.5">
                  <p className="text-slate-300 leading-relaxed text-[11px]">
                    Sigue estos sencillos pasos para agregarlo a tu celular <span className="font-bold text-white">Android</span>:
                  </p>
                  <ol className="space-y-3 list-decimal list-inside text-slate-200 pl-1 text-[11px] leading-relaxed">
                    <li>Toca el botón de <span className="font-bold text-orange-400">Menú (3 puntos ⋮)</span> en la esquina superior derecha de tu navegador Chrome o Firefox.</li>
                    <li>Selecciona la opción <span className="font-bold text-orange-400">"Instalar aplicación"</span> o <span className="font-bold text-orange-400">"Añadir a pantalla principal"</span>.</li>
                    <li>Confirma la instalación. ¡Listo! Ya aparecerá en tu cajón de aplicaciones móviles.</li>
                  </ol>
                </div>
              )}

              <div className="pt-4 border-t border-white/5 flex flex-col gap-2">
                <button
                  onClick={() => setShowManualInstallModal(false)}
                  className="w-full py-2.5 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-bold text-xs rounded-xl shadow-md transition-all active:scale-98 cursor-pointer"
                >
                  Entendido
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
