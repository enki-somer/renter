import { Server as SocketIOServer } from 'socket.io';

let ioInstance: SocketIOServer | null = null;

/**
 * Initialize the Socket.IO server instance
 */
export function initializeSocketIO(io: SocketIOServer): void {
  ioInstance = io;
}

/**
 * Get the Socket.IO server instance
 */
export function getSocketIO(): SocketIOServer | null {
  return ioInstance;
}

/**
 * Emit a socket event safely (checks if socket exists)
 */
export function emitSocketEvent(event: string, data: any): void {
  try {
    const socketIO = getSocketIO();
    if (socketIO) {
      socketIO.emit(event, data);
      console.log(`📡 Socket event emitted: ${event}`);
    } else {
      console.warn(`⚠️ Socket.IO not initialized, cannot emit event: ${event}`);
    }
  } catch (error) {
    console.error(`❌ Error emitting socket event ${event}:`, error);
  }
}

/**
 * Emit a socket event to a specific room
 */
export function emitSocketEventToRoom(room: string, event: string, data: any): void {
  try {
    const socketIO = getSocketIO();
    if (socketIO) {
      socketIO.to(room).emit(event, data);
      console.log(`📡 Socket event emitted to room ${room}: ${event}`);
    } else {
      console.warn(`⚠️ Socket.IO not initialized, cannot emit event: ${event}`);
    }
  } catch (error) {
    console.error(`❌ Error emitting socket event ${event} to room ${room}:`, error);
  }
}
