/**
 * WebSocket Status Hook
 * Centralized WebSocket connection management for AIOptimise
 */

import { useEffect, useState, useRef } from 'react';
import { useSession } from 'next-auth/react';
import { Socket } from 'socket.io-client';
import { initializeSocket, getSocket, disconnectSocket } from '@/lib/socket-client-vercel';

interface WebSocketStatus {
  isConnected: boolean;
  connectionQuality: 'excellent' | 'good' | 'poor' | 'offline';
  redisEnabled: boolean;
  error: string | null;
  socket: Socket | null;
}

export function useWebSocketStatus() {
  const { data: session } = useSession();
  const [status, setStatus] = useState<WebSocketStatus>({
    isConnected: false,
    connectionQuality: 'offline',
    redisEnabled: false,
    error: null,
    socket: null,
  });

  const socketRef = useRef<Socket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout>();

  useEffect(() => {
    if (!session?.user) return;

    // Clean up any existing connection
    if (socketRef.current) {
      socketRef.current.disconnect();
    }

    // Initialize socket connection using Vercel-compatible client
    const socket = initializeSocket();

    // Check if socket initialization failed (production without server)
    // Socket.IO module already logs this once, so we don't need to log again
    if (!socket) {
      setStatus(prev => ({
        ...prev,
        isConnected: false,
        connectionQuality: 'offline',
        error: null, // Don't set error, it's expected in production
        socket: null,
      }));
      return;
    }

    socketRef.current = socket;

    // Connection event handlers
    socket.on('connect', () => {
      console.log('[WebSocket] Connected successfully');
      setStatus(prev => ({
        ...prev,
        isConnected: true,
        connectionQuality: 'good',
        error: null,
        socket: socket,
      }));
    });

    socket.on('disconnect', (reason) => {
      console.log('[WebSocket] Disconnected:', reason);
      setStatus(prev => ({
        ...prev,
        isConnected: false,
        connectionQuality: 'offline',
        error: `Disconnected: ${reason}`,
      }));
    });

    socket.on('connect_error', (error) => {
      console.error('[WebSocket] Connection error:', error.message);
      setStatus(prev => ({
        ...prev,
        isConnected: false,
        connectionQuality: 'offline',
        error: error.message,
      }));
    });

    socket.on('server:info', (info: { redisEnabled: boolean }) => {
      console.log('[WebSocket] Server info:', info);
      setStatus(prev => ({
        ...prev,
        redisEnabled: info.redisEnabled,
        connectionQuality: info.redisEnabled ? 'excellent' : 'good',
      }));
    });

    // Ping-pong for connection quality
    const pingInterval = setInterval(() => {
      if (socket.connected) {
        const start = Date.now();
        socket.emit('ping');
        socket.once('pong', () => {
          const latency = Date.now() - start;
          setStatus(prev => ({
            ...prev,
            connectionQuality: latency < 50 ? 'excellent' : latency < 150 ? 'good' : 'poor',
          }));
        });
      }
    }, 5000);

    return () => {
      clearInterval(pingInterval);
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      disconnectSocket();
      socketRef.current = null;
    };
  }, [session]);

  return status;
}