import { useState, useEffect, useRef, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import { Socket } from 'socket.io-client';
import { initializeSocket } from '@/lib/socket-client-vercel';

interface CollaboratorStatus {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  isOnline: boolean;
  lastSeen: string;
  isTyping: boolean;
}

export const useSecureWebSocket = () => {
  const { data: session } = useSession();
  const [connected, setConnected] = useState(false);
  const [collaborators, setCollaborators] = useState<CollaboratorStatus[]>([]);
  const socket = useRef<Socket | null>(null);

  useEffect(() => {
    if (session) {
      // Connect using Vercel-compatible socket client
      const newSocket = initializeSocket();
      
      // Return early if no socket available (production)
      // Socket.IO module already logs this once, so we don't need to log again
      if (!newSocket) {
        return;
      }

      newSocket.on('connect', () => {
        setConnected(true);
        console.log('Secure WebSocket connected');
      });

      newSocket.on('disconnect', () => {
        setConnected(false);
        console.log('Secure WebSocket disconnected');
      });

      newSocket.on('collaborators_list', (data: CollaboratorStatus[]) => {
        setCollaborators(data);
      });

      newSocket.on('collaborator_joined', (data: CollaboratorStatus) => {
        setCollaborators(prev => [...prev.filter(c => c.id !== data.id), data]);
      });

      newSocket.on('collaborator_left', (userId: string) => {
        setCollaborators(prev => prev.filter(c => c.id !== userId));
      });

      newSocket.on('collaborator_typing', (data: { userId: string, isTyping: boolean }) => {
        setCollaborators(prev => prev.map(c => 
          c.id === data.userId ? { ...c, isTyping: data.isTyping } : c
        ));
      });

      socket.current = newSocket;

      return () => {
        newSocket.disconnect();
      };
    }
  }, [session]);

  const sendMessage = useCallback((type: string, data: any) => {
    if (socket.current?.connected) {
      socket.current.emit(type, data);
    }
  }, []);

  return { connected, collaborators, sendMessage };
};