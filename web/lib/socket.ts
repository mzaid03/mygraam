import { io } from "socket.io-client";
export const makeSocket = () => {
  const token = typeof window !== "undefined" ? localStorage.getItem("access") : null;
  return io("http://localhost:4000", { auth: { token } });
};
