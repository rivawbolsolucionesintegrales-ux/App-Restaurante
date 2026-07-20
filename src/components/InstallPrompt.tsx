import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Check, Share, Sparkles, AlertCircle, HelpCircle, Smartphone, MoreVertical, Plus } from "lucide-react";
import { usePWA } from "../hooks/usePWA";

export default function InstallPrompt() {
  const { canInstall, isInstalled, isIOS, triggerInstall } = usePWA();
  const [showPrompt, setShowPrompt] = useState(false);
  const [showAndroidHelp, setShowAndroidHelp] = useState(false);

  useEffect(() => {
    // If the application is already running as installed (standalone), do not show the banner
    if (isInstalled) {
      setShowPrompt(false);
      return;
    }

    // Check if the user has already dismissed the banner in this session
    const isDismissed = localStorage.getItem("resto_pwa_dismissed_install_banner") === "true";
    if (isDismissed) {
      // Still allow showing if triggered manually, but don't auto-show
      setShowPrompt(false);
      return;
    }

    // ALWAYS show the prompt on mobile/tablet devices if not installed
    const isMobile = window.innerWidth < 1024;
    if (isMobile) {
      setShowPrompt(true);
    }
  }, [isInstalled]);

  const handleInstallClick = async () => {
    if (canInstall) {
      const success = await triggerInstall();
      if (success) {
        setShowPrompt(false);
      }
    } else if (isIOS) {
      // On iOS, the prompt is informational, Safari manages it
    } else {
      // Fallback for Android/other mobile when native prompt isn't ready
      setShowAndroidHelp(true);
    }
  };

  const handleDismiss = () => {
    setShowPrompt(false);
    // Save to localStorage so we do not prompt again automatically
    localStorage.setItem("resto_pwa_dismissed_install_banner", "true");
  };

  if (!showPrompt) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 80, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 80, scale: 0.95 }}
        transition={{ type: "spring", damping: 25, stiffness: 350 }}
        className="fixed bottom-[74px] sm:bottom-4 inset-x-4 md:left-auto md:right-4 md:max-w-md z-50 bg-slate-900 text-white rounded-3xl p-5 shadow-2xl relative overflow-hidden border border-slate-800"
      >
        {/* Colorful glowing gradient top border */}
        <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-orange-500 via-amber-500 to-yellow-500" />

        {/* Header section */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl border border-white/10 p-0.5 bg-slate-950 flex-shrink-0 flex items-center justify-center overflow-hidden">
              <img 
                src="/favicon.png" 
                alt="El Chaquito Logo" 
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover rounded-xl" 
              />
            </div>
            <div>
              <h4 className="font-extrabold text-white text-base flex items-center gap-1.5">
                📲 EL CHAQUITO
                <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
              </h4>
              <p className="text-xs text-slate-400 mt-0.5 font-semibold">Instala la aplicación móvil oficial.</p>
            </div>
          </div>
          
          <button
            onClick={handleDismiss}
            aria-label="Cerrar"
            className="p-1.5 text-slate-400 hover:text-white rounded-xl hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Value Proposition List */}
        {!showAndroidHelp && (
          <div className="mt-4 space-y-2.5 bg-slate-950/55 p-3.5 rounded-2xl border border-white/5">
            <div className="flex items-start gap-2.5 text-xs text-slate-300">
              <Check className="w-4 h-4 text-emerald-400 stroke-[3.5] mt-0.5 flex-shrink-0" />
              <span className="font-bold">Acceso directo desde tu pantalla de inicio</span>
            </div>
            <div className="flex items-start gap-2.5 text-xs text-slate-300">
              <Check className="w-4 h-4 text-emerald-400 stroke-[3.5] mt-0.5 flex-shrink-0" />
              <span className="font-bold">Funciona a pantalla completa, como app nativa</span>
            </div>
            <div className="flex items-start gap-2.5 text-xs text-slate-300">
              <Check className="w-4 h-4 text-emerald-400 stroke-[3.5] mt-0.5 flex-shrink-0" />
              <span className="font-bold">Mayor rapidez y funcionamiento sin conexión</span>
            </div>
          </div>
        )}

        {/* Action Panel */}
        <div className="mt-4">
          {showAndroidHelp ? (
            /* Visual steps for Android manual install when beforeinstallprompt has not fired */
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-4 text-xs text-slate-300 space-y-3"
            >
              <div className="flex items-center gap-2 text-amber-400 font-extrabold text-sm pb-1.5 border-b border-white/5">
                <Smartphone className="w-4 h-4" />
                <span>Instalar en 2 simples pasos:</span>
              </div>
              <ol className="space-y-2.5 font-bold list-decimal list-inside text-[11px] leading-relaxed">
                <li className="text-slate-200">
                  Pulsa el menú de <span className="text-amber-400 font-extrabold">3 puntos</span> (<span className="inline-flex items-center bg-white/10 px-1 py-0.5 rounded text-[10px]"><MoreVertical className="w-3 h-3 inline" /></span>) en la esquina superior derecha del navegador.
                </li>
                <li className="text-slate-200">
                  Selecciona la opción <span className="text-amber-400 font-extrabold">"Instalar aplicación"</span> o <span className="text-amber-400 font-extrabold">"Añadir a pantalla de inicio"</span>.
                </li>
              </ol>
              <div className="pt-2 flex justify-end">
                <button
                  onClick={() => setShowAndroidHelp(false)}
                  className="px-3 py-1.5 bg-white/10 hover:bg-white/15 text-white text-[10px] font-black rounded-lg transition-all cursor-pointer"
                >
                  Entendido
                </button>
              </div>
            </motion.div>
          ) : isIOS ? (
            /* iOS Apple Safari instructions */
            <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-4 text-xs text-slate-300">
              <p className="font-extrabold text-amber-400 mb-2.5 flex items-center gap-1.5">
                <Share className="w-4 h-4 text-amber-400 animate-pulse" />
                Instalar en iPhone o iPad (Safari):
              </p>
              <ol className="space-y-2 font-bold text-slate-200 list-decimal list-inside text-[11px] leading-relaxed">
                <li>
                  Abre la app en <span className="text-amber-400 font-extrabold">Safari</span>
                </li>
                <li>
                  Pulsa el botón <span className="text-amber-400 font-extrabold">Compartir</span> (icono <span className="inline-flex items-center bg-white/10 px-1.5 py-0.5 rounded text-[10px] font-bold">↑</span> en la barra inferior)
                </li>
                <li>
                  Selecciona <span className="text-amber-400 font-extrabold">"Añadir a pantalla de inicio"</span> (icono <span className="inline-flex items-center bg-white/10 px-1.5 py-0.5 rounded text-[10px] font-bold"><Plus className="w-3 h-3 inline" /></span>)
                </li>
                <li>
                  Confirma pulsando <span className="text-amber-400 font-extrabold">"Añadir"</span> arriba a la derecha.
                </li>
              </ol>
            </div>
          ) : (
            /* Android compatible prompt / Fallback button */
            <div className="flex items-center gap-3">
              <button
                onClick={handleDismiss}
                className="flex-1 py-3 bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 font-black text-xs rounded-2xl transition-all cursor-pointer text-center active:scale-98"
              >
                Ahora no
              </button>
              
              <button
                onClick={handleInstallClick}
                className="flex-2 py-3 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-black text-xs rounded-2xl transition-all shadow-lg shadow-orange-600/10 hover:shadow-orange-600/25 cursor-pointer text-center flex items-center justify-center gap-1.5 active:scale-98"
              >
                📲 INSTALAR APLICACIÓN
              </button>
            </div>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
