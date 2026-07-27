// Vercel-compatible Socket.IO client configuration
import { io, Socket } from 'socket.io-client';

let socket: Socket | null = null;
let hasLoggedProductionWarning = false;
let isInitialized = false;

export const initializeSocket = () => {
  // Check if running in browser
  if (typeof window === 'undefined') {
    return null;
  }

  // In production on Vercel, we need to handle WebSocket differently
  const isProduction = process.env.NODE_ENV === 'production';
  const isVercel = process.env.VERCEL === '1' || process.env.NEXT_PUBLIC_VERCEL_ENV;

  if ((isProduction || isVercel) && process.env.NODE_ENV !== 'development') {
    // Only log the warning once to avoid console spam
    if (!hasLoggedProductionWarning) {
      console.info('[Socket.IO] Real-time features disabled in production - using HTTP polling fallback');
      hasLoggedProductionWarning = true;
    }

    // Return null to indicate no socket connection
    // Components should gracefully handle this
    return null;
  } else {
    // Return existing socket if already initialized
    if (socket && socket.connected) {
      return socket;
    }

    // Only initialize once
    if (!isInitialized) {
      socket = io(process.env.NEXT_PUBLIC_WS_URL || window.location.origin, {
        transports: ['websocket', 'polling'],
        withCredentials: true,
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionAttempts: 5,
      });
      isInitialized = true;

      console.log('[Socket.IO] Initialized for local development');
    }
  }

  return socket;
};

export const getSocket = () => socket;

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};