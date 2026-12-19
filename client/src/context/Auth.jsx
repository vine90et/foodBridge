import React, { createContext, useContext, useState, useEffect } from "react";
import api from "../services/api";

const C = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore session on page load using the cookie
  useEffect(() => {
    async function loadUser() {
      try {
        const { data } = await api.get("/auth/me");
        setUser(data); // see note below about me
      } catch (error) {
        setUser(null);
      } finally {
        setLoading(false);
      }
    }

    loadUser();
  }, []);

  async function login(email, password) {
    const { data } = await api.post("/auth/login", { email, password });
    setUser(data.user);
  }

  async function register(payload) {
    const { data } = await api.post("/auth/register", payload);
    setUser(data.user);
  }

  async function logout() {
    try {
      await api.post("/auth/logout"); // server clears the cookie
    } finally {
      setUser(null);
    }
  }

  return (
    <C.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </C.Provider>
  );
}

export const useAuth = () => useContext(C);