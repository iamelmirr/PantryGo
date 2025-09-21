import React, { useState, useEffect } from 'react';
import { X, Download, Smartphone } from 'lucide-react';

interface InstallBannerProps {
  onInstall?: () => void;
  onClose?: () => void;
}

export const InstallBanner: React.FC<InstallBannerProps> = ({ onInstall, onClose }) => {
  const [isVisible, setIsVisible] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  useEffect(() => {
    // Listen for beforeinstallprompt event
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setIsVisible(true);
    };

    // Hide banner after app is installed
    const handleAppInstalled = () => {
      setIsVisible(false);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;

    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    
    if (outcome === 'accepted') {
      console.log('User accepted the install prompt');
      onInstall?.();
    } else {
      console.log('User dismissed the install prompt');
    }
    
    setDeferredPrompt(null);
    setIsVisible(false);
  };

  const handleClose = () => {
    setIsVisible(false);
    onClose?.();
  };

  if (!isVisible || !deferredPrompt) {
    return null;
  }

  return (
    <div
      id="install-banner"
      className="fixed top-0 left-0 right-0 bg-primary-600 text-white p-4 shadow-lg z-50 touch-manipulation"
    >
      <div className="flex items-center justify-between max-w-sm mx-auto">
        <div className="flex items-center space-x-3 flex-1">
          <div className="bg-white/20 p-2 rounded-lg">
            <Smartphone className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-semibold text-sm">Install PantryGo</h3>
            <p className="text-xs text-primary-100">
              Add to home screen for quick access
            </p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <button
            onClick={handleInstall}
            className="bg-white text-primary-600 px-3 py-1 rounded-md text-sm font-medium flex items-center space-x-1 touch-manipulation active:scale-95"
          >
            <Download className="w-4 h-4" />
            <span>Install</span>
          </button>
          
          <button
            onClick={handleClose}
            className="text-white hover:text-primary-200 p-1 touch-manipulation active:scale-95"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};