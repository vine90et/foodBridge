import React from 'react'
import { Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout";
import { Home } from "./pages/Home";
import { AuthPage } from "./pages/Authpage";
import { Dashboard } from "./pages/Dashboard";
import { Notifications } from "./pages/Notifications";

import { useAuth } from './context/Auth';


function Guard({ children, admin = false }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  if (admin && user.role !== "admin") return <Navigate to="/dashboard" />;
  return children;
}

const App = () => {
  return (
  <Layout>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<AuthPage mode="login" />} />
            <Route path="/register" element={<AuthPage mode="register" />} />
            <Route
              path="/dashboard"
              element={
                <Guard>
                  <Dashboard />
                </Guard>
              }
            />
            <Route
              path="/notifications"
              element={
                <Guard>
                  <Notifications />
                </Guard>
              }
            />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </Layout>
  )
}

export default App
