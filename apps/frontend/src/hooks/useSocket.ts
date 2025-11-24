import { useEffect, useState, useCallback } from 'react';
import { Socket } from 'socket.io-client';
import { initializeSocket, disconnectSocket, getSocket, onConnectionChange } from '../lib/socket/client';

export function useSocket() {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    // Only initialize socket in browser
    if (typeof window === 'undefined') {
      return;
    }

    let unsubscribe: (() => void) | undefined;

    // Small delay to ensure auth cookies are set
    const initTimer = setTimeout(() => {
      try {
        // Initialize socket
        const sock = initializeSocket();
        setSocket(sock);

        // Listen for connection changes
        unsubscribe = onConnectionChange((connected) => {
          setIsConnected(connected);
        });

        // Set initial connection state
        setIsConnected(sock?.connected || false);
      } catch (error) {
        console.warn('Socket initialization failed:', error);
        // Gracefully degrade - app will work without real-time updates
      }
    }, 500);

    return () => {
      clearTimeout(initTimer);
      if (unsubscribe) {
        unsubscribe();
      }
      // Don't disconnect on unmount - keep connection alive
      // disconnectSocket();
    };
  }, []);

  const emit = useCallback((event: string, data?: any) => {
    if (socket?.connected) {
      socket.emit(event, data);
    }
  }, [socket]);

  const on = useCallback((event: string, callback: (...args: any[]) => void) => {
    if (socket) {
      socket.on(event, callback);
      return () => {
        socket.off(event, callback);
      };
    }
    return () => {};
  }, [socket]);

  const off = useCallback((event: string, callback?: (...args: any[]) => void) => {
    if (socket) {
      socket.off(event, callback);
    }
  }, [socket]);

  return {
    socket,
    isConnected,
    emit,
    on,
    off,
  };
}

