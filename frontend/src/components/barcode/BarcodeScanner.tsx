import React, { useState, useRef, useEffect } from 'react';
import { Camera, X, Flashlight, FlashlightOff } from 'lucide-react';
import { openFoodFactsService, ProductInfo } from '../../services/openFoodFacts';
import { useToast } from '../ui/Toast';
import { LoadingSpinner } from '../ui/Loading';

interface BarcodeScannerProps {
  isOpen: boolean;
  onClose: () => void;
  onProductFound: (product: ProductInfo, barcode: string) => void;
}

export const BarcodeScanner: React.FC<BarcodeScannerProps> = ({
  isOpen,
  onClose,
  onProductFound
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [torchEnabled, setTorchEnabled] = useState(false);
  const [loading, setLoading] = useState(false);
  const [manualBarcode, setManualBarcode] = useState('');
  const { success, error } = useToast();

  useEffect(() => {
    if (isOpen) {
      startCamera();
    } else {
      stopCamera();
    }

    return () => {
      stopCamera();
    };
  }, [isOpen]);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { 
          facingMode: 'environment', // Use back camera
          width: { ideal: 1920 },
          height: { ideal: 1080 }
        }
      });

      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        setStream(mediaStream);
        setIsScanning(true);
      }
    } catch (err) {
      console.error('Error accessing camera:', err);
      error('Greška pri pristupu kameri. Molimo omogućite pristup kameri.');
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    setIsScanning(false);
    setTorchEnabled(false);
  };

  const toggleTorch = async () => {
    if (!stream) return;

    try {
      const track = stream.getVideoTracks()[0];
      const capabilities = track.getCapabilities() as any;

      if (capabilities.torch) {
        await track.applyConstraints({
          advanced: [{ torch: !torchEnabled } as any]
        });
        setTorchEnabled(!torchEnabled);
      }
    } catch (err) {
      console.error('Error toggling torch:', err);
    }
  };

  const processBarcode = async (barcode: string) => {
    if (barcode.length < 8 || barcode.length > 13) {
      error('Neispravan format barkoda');
      return;
    }

    setLoading(true);
    try {
      const product = await openFoodFactsService.getProduct(barcode);
      
      if (product) {
        success(`Proizvod pronađen: ${product.name}`);
        onProductFound(product, barcode);
        onClose();
      } else {
        error('Proizvod nije pronađen u bazi. Možete ručno unijeti podatke.');
      }
    } catch (err) {
      error('Greška pri pretraživanju proizvoda');
    } finally {
      setLoading(false);
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualBarcode.trim()) {
      processBarcode(manualBarcode.trim());
    }
  };

  if (!isOpen) return null;

  // Check if camera is supported
  const isCameraSupported = 'mediaDevices' in navigator && 'getUserMedia' in navigator.mediaDevices;

  return (
    <div className="fixed inset-0 bg-black z-50 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 bg-black/50 text-white">
        <h2 className="text-lg font-semibold">Skener barkoda</h2>
        <div className="flex items-center space-x-2">
          {isCameraSupported && (
            <button
              onClick={toggleTorch}
              className="p-2 rounded-full bg-white/20 hover:bg-white/30 touch-manipulation active:scale-95"
            >
              {torchEnabled ? (
                <FlashlightOff className="w-5 h-5" />
              ) : (
                <Flashlight className="w-5 h-5" />
              )}
            </button>
          )}
          <button
            onClick={onClose}
            className="p-2 rounded-full bg-white/20 hover:bg-white/30 touch-manipulation active:scale-95"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Camera view */}
      {isCameraSupported ? (
        <div className="flex-1 relative">
          {isScanning && (
            <>
              <video
                ref={videoRef}
                autoPlay
                playsInline
                className="w-full h-full object-cover"
              />
              
              {/* Scanning overlay */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-64 h-40 border-2 border-white rounded-lg relative">
                  <div className="absolute top-0 left-0 w-6 h-6 border-l-4 border-t-4 border-primary-500 rounded-tl"></div>
                  <div className="absolute top-0 right-0 w-6 h-6 border-r-4 border-t-4 border-primary-500 rounded-tr"></div>
                  <div className="absolute bottom-0 left-0 w-6 h-6 border-l-4 border-b-4 border-primary-500 rounded-bl"></div>
                  <div className="absolute bottom-0 right-0 w-6 h-6 border-r-4 border-b-4 border-primary-500 rounded-br"></div>
                  
                  {/* Scanning line animation */}
                  <div className="absolute top-0 left-0 right-0 h-0.5 bg-primary-500 animate-pulse"></div>
                </div>
              </div>
            </>
          )}

          <canvas ref={canvasRef} className="hidden" />

          {/* Instructions */}
          <div className="absolute bottom-20 left-0 right-0 text-center text-white px-4">
            <p className="text-lg mb-2">Usmjerite kameru prema barkodu</p>
            <p className="text-sm opacity-80">Barkod će se automatski skenirati</p>
          </div>
        </div>
      ) : (
        // Fallback for devices without camera
        <div className="flex-1 flex items-center justify-center bg-gray-900">
          <div className="text-center text-white p-6">
            <Camera className="w-16 h-16 mx-auto mb-4 opacity-50" />
            <h3 className="text-xl font-semibold mb-2">Kamera nije dostupna</h3>
            <p className="text-gray-300 mb-6">
              Molimo unesite barkod ručno
            </p>
          </div>
        </div>
      )}

      {/* Manual barcode input */}
      <div className="bg-white p-4 space-y-4">
        <form onSubmit={handleManualSubmit} className="space-y-3">
          <div>
            <label htmlFor="barcode" className="block text-sm font-medium text-gray-700 mb-1">
              Ili unesite barkod ručno
            </label>
            <input
              type="text"
              id="barcode"
              value={manualBarcode}
              onChange={(e) => setManualBarcode(e.target.value)}
              placeholder="Unesite brojeve s barkoda"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
          </div>
          
          <button
            type="submit"
            disabled={!manualBarcode.trim() || loading}
            className="w-full btn-primary flex items-center justify-center space-x-2"
          >
            {loading ? (
              <>
                <LoadingSpinner size="sm" />
                <span>Pretraživanje...</span>
              </>
            ) : (
              <span>Pronađi proizvod</span>
            )}
          </button>
        </form>

        <p className="text-xs text-gray-500 text-center">
          Podaci se dohvaćaju iz Open Food Facts baze
        </p>
      </div>
    </div>
  );
};