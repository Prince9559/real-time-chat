
import { io } from "socket.io-client";

const SOCKET_URL =
  process.env.REACT_APP_SOCKET_URL || "http://localhost:5000";

export const createSocket = (token) => {
  if (!token) {
    throw new Error("Authentication token is required");
  }

  const socket = io(SOCKET_URL, {
    auth: {
      token,
    },
    transports: ["websocket"],
    autoConnect: true,
  });

  return socket;
};
