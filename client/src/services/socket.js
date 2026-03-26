import { io } from "socket.io-client";

const SOCKET_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

// Single shared socket instance for the entire app
const socket = io(SOCKET_URL, {
  withCredentials: true,
  autoConnect: false,   // connect only when user is logged in
});

export default socket;