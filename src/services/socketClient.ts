import { io, Socket } from 'socket.io-client';
import { API_BASE_URL } from './driverApi';

let socket: Socket | null = null;

export function getDriverSocket(): Socket {
  if (!socket) {
    socket = io(API_BASE_URL, {
      transports: ['websocket', 'polling'],
      autoConnect: true,
    });
  }
  return socket;
}
