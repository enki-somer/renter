import { io, Socket } from 'socket.io-client';

// Get socket URL - prefer explicit socket URL, fallback to API URL without /api, or localhost
const getSocketUrl = () => {
  if (process.env.NEXT_PUBLIC_SOCKET_URL) {
    return process.env.NEXT_PUBLIC_SOCKET_URL;
  }
  if (process.env.NEXT_PUBLIC_API_URL) {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;
    // Remove /api suffix if present
    return apiUrl.replace(/\/api\/?$/, '');
  }
  // In development, connect directly to backend (port 5000)
  // In production, use same origin (Next.js rewrite will handle it)
  if (typeof window !== 'undefined') {
    // Check if we're in development mode
    const isDev = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    if (isDev && window.location.port === '3000') {
      // Development: connect directly to backend
      return 'http://localhost:5000';
    }
    // Production or other: use same origin (rewrite will proxy)
    return window.location.origin;
  }
  return 'http://localhost:5000';
};

const SOCKET_URL = getSocketUrl();

let socket: Socket | null = null;
let connectionListeners: Array<(connected: boolean) => void> = [];
let isInitializing = false;

export function initializeSocket(): Socket | null {
  if (typeof window === 'undefined') {
    return null;
  }

  // Return existing connected socket
  if (socket?.connected) {
    return socket;
  }

  // Prevent multiple initialization attempts
  if (isInitializing && socket) {
    return socket;
  }

  isInitializing = true;

  // Disconnect existing socket if any
  if (socket) {
    socket.removeAllListeners();
    socket.disconnect();
    socket = null;
  }

  try {
    socket = io(SOCKET_URL, {
      path: '/socket.io', // Explicitly set the path
      transports: ['polling', 'websocket'], // Try polling first, then websocket
      reconnection: true,
      reconnectionAttempts: 3,
      reconnectionDelay: 2000,
      reconnectionDelayMax: 5000,
      timeout: 10000,
      withCredentials: true, // Send cookies for authentication
      autoConnect: true,
      forceNew: true,
    });

    socket.on('connect', () => {
      console.log('Socket connected to:', SOCKET_URL);
      isInitializing = false;
      connectionListeners.forEach(listener => listener(true));
    });

    socket.on('disconnect', (reason) => {
      console.log('Socket disconnected:', reason);
      isInitializing = false;
      connectionListeners.forEach(listener => listener(false));
    });

    socket.on('connect_error', (error) => {
      console.warn('Socket connection error:', error.message);
      isInitializing = false;
      connectionListeners.forEach(listener => listener(false));
      // Don't throw - gracefully degrade
    });

    socket.on('reconnect_attempt', (attemptNumber) => {
      console.log(`Socket reconnection attempt ${attemptNumber}`);
    });

    socket.on('reconnect_failed', () => {
      console.warn('Socket reconnection failed - real-time updates disabled');
      isInitializing = false;
    });

  } catch (error) {
    console.error('Failed to initialize socket:', error);
    isInitializing = false;
    socket = null;
  }

  return socket;
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
    connectionListeners.forEach(listener => listener(false));
  }
}

export function getSocket(): Socket | null {
  return socket;
}

export function onConnectionChange(listener: (connected: boolean) => void) {
  connectionListeners.push(listener);
  return () => {
    connectionListeners = connectionListeners.filter(l => l !== listener);
  };
}

