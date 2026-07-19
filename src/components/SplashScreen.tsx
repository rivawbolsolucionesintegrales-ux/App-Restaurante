import { motion } from "motion/react";
import React, { useEffect, useState } from "react";

interface SplashScreenProps {
  onComplete: () => void;
}

export default function SplashScreen({ onComplete }: SplashScreenProps) {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
      // Give buffer for fade-out animation before marking as completed
      const completeTimer = setTimeout(() => {
        onComplete();
      }, 400);
      return () => clearTimeout(completeTimer);
    }, 1800); // 1.8 seconds is fast and professional

    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      animate={{ opacity: isVisible ? 1 : 0 }}
      transition={{ duration: 0.4, ease: "easeInOut" }}
      className="fixed inset-0 bg-radial from-[#1e1e1e] to-[#121212] z-[9999] flex flex-col items-center justify-center p-6 select-none"
    >
      <div className="flex flex-col items-center max-w-xs text-center">
        {/* Animated outer ring and logo container */}
        <motion.div
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="relative mb-6"
        >
          {/* Soft glowing orange/amber radial background behind logo */}
          <div className="absolute inset-0 bg-orange-600/30 rounded-full blur-2xl animate-pulse scale-125" />
          
          <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full border-4 border-orange-500/40 p-1 bg-[#1c1c1c] shadow-2xl relative z-10 flex items-center justify-center overflow-hidden">
            <img
              src="/icon-512.png"
              alt="El Chaquito Logo"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover rounded-full"
            />
          </div>
        </motion.div>

        {/* Brand Name */}
        <div className="space-y-0.5">
          <motion.h1
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.25, duration: 0.5, ease: "easeOut" }}
            className="text-white text-3xl sm:text-4xl font-black tracking-tight drop-shadow-md uppercase"
          >
            EL CHAQUITO
          </motion.h1>
          <motion.p
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.35, duration: 0.5, ease: "easeOut" }}
            className="text-amber-400 font-extrabold text-base sm:text-lg italic tracking-wide"
            style={{ fontFamily: 'Georgia, serif' }}
          >
            de Felipe
          </motion.p>
        </div>

        {/* Subtitle / Description */}
        <motion.p
          initial={{ y: 15, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.5, ease: "easeOut" }}
          className="text-orange-100 text-[9px] font-black uppercase tracking-widest mt-4 bg-orange-600/15 px-3.5 py-1.5 rounded-full backdrop-blur-xs border border-orange-500/10"
        >
          Gestión & Comandas • PWA
        </motion.p>
      </div>

      {/* Loader indicator at the bottom */}
      <div className="absolute bottom-12 left-0 right-0 flex justify-center">
        <div className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-2xl backdrop-blur-md border border-white/10">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          <span className="text-[10px] text-white font-extrabold uppercase tracking-wider">Cargando sistema...</span>
        </div>
      </div>
    </motion.div>
  );
}
