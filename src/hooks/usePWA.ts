import { useState, useEffect } from "react";

export interface UsePWAReturn {
  installPrompt: any;
  isInstalled: boolean;
  isIOS: boolean;
  canInstall: boolean;
  triggerInstall: () => Promise<boolean>;
}

export function usePWA(): UsePWAReturn {
  const [installPrompt, setInstallPrompt] = useState<any>(null);
  const [isInstalled, setIsInstalled] = useState<boolean>(false);
  const [isIOS, setIsIOS] = useState<boolean>(false);

  useEffect(() => {
    // 1. Check if the app is already running in standalone mode (installed)
    const checkIsInstalled = () => {
      const isStandalone = 
        window.matchMedia("(display-mode: standalone)").matches || 
        (window.navigator as any).standalone === true ||
        document.referrer.includes("android-app://"); // TWA / Google Play launch detection
      
      setIsInstalled(isStandalone);
    };

    checkIsInstalled();

    // 2. Detect if the user is using an iOS device
    const userAgent = window.navigator.userAgent.toLowerCase();
    const ios = /iphone|ipad|ipod/.test(userAgent);
    setIsIOS(ios);

    // 3. Listen to future display-mode changes
    const mediaQuery = window.matchMedia("(display-mode: standalone)");
    const handleModeChange = (e: MediaQueryListEvent) => {
      setIsInstalled(e.matches);
    };
    
    // Add compatible listener
    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener("change", handleModeChange);
    } else {
      // Fallback for older browsers
      (mediaQuery as any).addListener(handleModeChange);
    }

    // 4. Capture the browser's native beforeinstallprompt event (Android / Desktop Chrome / Edge)
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      console.log("[PWA] Captured beforeinstallprompt event.");
      setInstallPrompt(e);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);

    // 5. Listen for successful installation event
    const handleAppInstalled = () => {
      console.log("[PWA] App installed successfully by the user.");
      setIsInstalled(true);
      setInstallPrompt(null);
    };

    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      if (mediaQuery.removeEventListener) {
        mediaQuery.removeEventListener("change", handleModeChange);
      } else {
        (mediaQuery as any).removeListener(handleModeChange);
      }
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  // Trigger the native install prompt dialogue
  const triggerInstall = async (): Promise<boolean> => {
    if (!installPrompt) {
      console.warn("[PWA] triggerInstall called, but no beforeinstallprompt event was available.");
      return false;
    }
    
    try {
      // Show the install prompt
      installPrompt.prompt();
      
      // Wait for the user to make a choice
      const { outcome } = await installPrompt.userChoice;
      console.log(`[PWA] User response to installation: ${outcome}`);
      
      if (outcome === "accepted") {
        setIsInstalled(true);
        setInstallPrompt(null);
        return true;
      }
    } catch (err) {
      console.error("[PWA] Error while triggering install prompt:", err);
    }
    
    return false;
  };

  return {
    installPrompt,
    isInstalled,
    isIOS,
    canInstall: !!installPrompt,
    triggerInstall,
  };
}
