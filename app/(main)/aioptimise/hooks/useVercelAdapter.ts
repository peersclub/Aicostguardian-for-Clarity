// Adapter hook for Vercel production environment
import { useEffect, useState } from 'react';

interface VercelAdapterConfig {
  showConnectionStatus: boolean;
  mockConnectedState: boolean;
  enableWebSocket: boolean;
  fallbackMode: 'hide' | 'mock' | 'polling';
}

export const useVercelAdapter = (): VercelAdapterConfig => {
  const [config, setConfig] = useState<VercelAdapterConfig>({
    showConnectionStatus: true,
    mockConnectedState: false,
    enableWebSocket: true,
    fallbackMode: 'polling',
  });

  useEffect(() => {
    // Detect Vercel production environment
    const isVercelProd =
      process.env.NEXT_PUBLIC_VERCEL_ENV === 'production' ||
      process.env.VERCEL === '1' ||
      (typeof window !== 'undefined' && window.location.hostname.includes('.vercel.app'));

    if (isVercelProd) {
      setConfig({
        showConnectionStatus: false, // Hide misleading status
        mockConnectedState: true,     // Pretend we're connected
        enableWebSocket: false,        // Disable WebSocket attempts
        fallbackMode: 'hide',         // Hide connection-dependent features
      });
    }
  }, []);

  return config;
};

// Helper to determine if we should show real-time features
export const useIsRealTimeEnabled = (): boolean => {
  const config = useVercelAdapter();
  return config.enableWebSocket && !config.mockConnectedState;
};