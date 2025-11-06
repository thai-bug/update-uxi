import { io } from "socket.io-client";

const URL = import.meta.env.VITE_SOCKET_URL;

export const socket = (query: any) => {
  return io(URL || "", {
    transports: ["websocket"],
    auth: {
      accessToken: localStorage.getItem("accessToken"),
    },
    query,
  });
};
