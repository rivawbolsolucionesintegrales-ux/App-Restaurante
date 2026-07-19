import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Check, Share, ArrowRight, Smartphone, Sparkles } from "lucide-react";
import { usePWA } from "../hooks/usePWA";

export default function InstallPrompt() {
  const { canInstall, isInstalled, isIOS, triggerInstall } = usePWA();
  const [showPrompt, setShowPrompt] = useState(false);

  useEffect(() => {
    // If the application is already running as installed (standalone), do not show the banner
    if (isInstalled) {
      setShowPrompt(false);
      return;
    }

    // Check if the user has already dismissed the banner in this or previous session
    const isDismissed = localStorage.getItem("resto_pwa_dismissed_install_banner") === "true";
    if (isDismissed) {
      setShowPrompt(false);
      return;
    }

    // Show the prompt for eligible users (Android/Chrome or iOS devices)
    // We target mobile devices (width < 1024) to avoid unnecessary prompts on desktop layout
    const isMobile = window.innerWidth < 1024;
    if ((canInstall || isIOS) && isMobile) {
      setShowPrompt(true);
    }
  }, [canInstall, isInstalled, isIOS]);

  const handleInstallClick = async () => {
    if (canInstall) {
      const success = await triggerInstall();
      if (success) {
        setShowPrompt(false);
      }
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
        className="fixed bottom-[80px] sm:bottom-4 inset-x-4 md:left-auto md:right-4 md:max-w-md z-50 bg-white border border-slate-200 rounded-3xl p-5 shadow-2xl relative overflow-hidden"
      >
        {/* Subtle orange glow accent line */}
        <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-orange-500 to-amber-500" />

        {/* Header section */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="bg-orange-600 text-white p-2.5 rounded-2xl shadow-md flex-shrink-0 flex items-center justify-center">
              <img 
                src="/favicon.png" 
                alt="El Chaquito Logo" 
                referrerPolicy="no-referrer"
                className="w-6 h-6 object-cover rounded-md" 
              />
            </div>
            <div>
              <h4 className="font-extrabold text-slate-900 text-base flex items-center gap-1">
                📲 EL CHAQUITO
                <Sparkles className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
              </h4>
              <p className="text-xs text-slate-500 mt-0.5 font-semibold">Instala la aplicación para acceder más rápido.</p>
            </div>
          </div>
          
          <button
            onClick={handleDismiss}
            aria-label="Cerrar"
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Value Proposition List */}
        <div className="mt-4 space-y-2.5 bg-slate-50/80 p-4 rounded-2xl border border-slate-100">
          <div className="flex items-start gap-2.5 text-xs text-slate-600">
            <Check className="w-4 h-4 text-emerald-600 stroke-[3.5] mt-0.5 flex-shrink-0" />
            <span className="font-bold">Acceso rápido desde tu pantalla de inicio</span>
          </div>
          <div className="flex items-start gap-2.5 text-xs text-slate-600">
            <Check className="w-4 h-4 text-emerald-600 stroke-[3.5] mt-0.5 flex-shrink-0" />
            <span className="font-bold">Funciona como una aplicación independiente (Full Screen)</span>
          </div>
          <div className="flex items-start gap-2.5 text-xs text-slate-600">
            <Check className="w-4 h-4 text-emerald-600 stroke-[3.5] mt-0.5 flex-shrink-0" />
            <span className="font-bold">Acceso continuo, incluso sin conexión a internet</span>
          </div>
        </div>

        {/* Action Panel */}
        <div className="mt-5">
          {canInstall ? (
            /* Android / Google Chrome native prompt */
            <div className="flex items-center gap-3">
              <button
                onClick={handleDismiss}
                className="flex-1 py-3 border border-slate-200 hover:bg-slate-50 text-slate-600 font-extrabold text-xs rounded-2xl transition-all cursor-pointer text-center active:scale-98"
              >
                Ahora no
              </button>
              
              <button
                onClick={handleInstallClick}
                className="flex-2 py-3 bg-orange-600 hover:bg-orange-700 text-white font-extrabold text-xs rounded-2xl transition-all shadow-lg shadow-orange-600/10 hover:shadow-orange-600/25 cursor-pointer text-center flex items-center justify-center gap-1.5 active:scale-98"
              >
                INSTALAR APLICACIÓN
              </button>
            </div>
          ) : isIOS ? (
            /* iOS Apple Safari instructions */
            <div className="bg-orange-50/60 border border-orange-100/80 rounded-2xl p-4 text-xs text-slate-700">
              <p className="font-extrabold text-orange-900 mb-2.5 flex items-center gap-1.5">
                <Share className="w-4 h-4 text-orange-600" />
                Para instalar en tu iPhone o iPad:
              </p>
              <ol className="space-y-2 font-semibold text-slate-600 list-decimal list-inside">
                <li>
                  Abre esta app en el navegador <span className="text-slate-900 font-bold">Safari</span>
                </li>
                <li>
                  Pulsa el botón <span className="text-slate-900 font-bold">Compartir</span> (icono <span className="inline-flex items-center border border-slate-300 p-0.5 rounded px-1.5 bg-white text-[10px]">↑</span> en la barra inferior)
                </li>
                <li>
                  Selecciona la opción <span className="text-slate-900 font-bold">"Añadir a pantalla de inicio"</span> (icono <span className="inline-flex items-center border border-slate-300 p-0.5 rounded px-1.5 bg-white text-[10px] font-bold">+</span>)
                </li>
                <li>
                  Confirma pulsando <span className="text-slate-900 font-bold text-orange-600">"Añadir"</span> arriba a la derecha.
                </li>
              </ol>
            </div>
          ) : null}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
