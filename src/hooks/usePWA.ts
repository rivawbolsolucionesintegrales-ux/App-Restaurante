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

    // Check if there is an early-captured deferred prompt in index.html
    if ((window as any).deferredPrompt) {
      console.log("[PWA Hook] Found early-captured beforeinstallprompt.");
      setInstallPrompt((window as any).deferredPrompt);
    }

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
      (window as any).deferredPrompt = e;
      setInstallPrompt(e);
    };

    // Custom event dispatched from index.html if captured early
    const handleDeferredPromptAvailable = () => {
      if ((window as any).deferredPrompt) {
        console.log("[PWA] PWA prompt is now available from early capture.");
        setInstallPrompt((window as any).deferredPrompt);
      }
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("deferredpromptavailable", handleDeferredPromptAvailable);

    // 5. Listen for successful installation event
    const handleAppInstalled = () => {
      console.log("[PWA] App installed successfully by the user.");
      setIsInstalled(true);
      setInstallPrompt(null);
      (window as any).deferredPrompt = null;
    };

    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      if (mediaQuery.removeEventListener) {
        mediaQuery.removeEventListener("change", handleModeChange);
      } else {
        (mediaQuery as any).removeListener(handleModeChange);
      }
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("deferredpromptavailable", handleDeferredPromptAvailable);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  // Trigger the native install prompt dialogue
  const triggerInstall = async (): Promise<boolean> => {
    const activePrompt = installPrompt || (window as any).deferredPrompt;
    if (!activePrompt) {
      console.warn("[PWA] triggerInstall called, but no beforeinstallprompt event was available.");
      return false;
    }
    
    try {
      // Show the install prompt
      activePrompt.prompt();
      
      // Wait for the user to make a choice
      const { outcome } = await activePrompt.userChoice;
      console.log(`[PWA] User response to installation: ${outcome}`);
      
      if (outcome === "accepted") {
        setIsInstalled(true);
        setInstallPrompt(null);
        (window as any).deferredPrompt = null;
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
