/* eslint-disable react-refresh/only-export-components */
import { createContext, useMemo, useState } from "react";
import http from "../api/http";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem("user") || "null"));

  const auth = useMemo(
    () => ({
      user,
      logout: () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setUser(null);
      },
      signup: async (payload) => {
        const { data } = await http.post("/auth/signup", payload);
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        setUser(data.user);
      },
      login: async (payload) => {
        const { data } = await http.post("/auth/login", payload);
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        setUser(data.user);
      },
    }),
    [user]
  );

  return <AuthContext.Provider value={auth}>{children}</AuthContext.Provider>;
}
