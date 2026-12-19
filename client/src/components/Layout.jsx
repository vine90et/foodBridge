import { Link, useNavigate } from "react-router-dom";
import { Leaf, LogOut, LayoutDashboard, Utensils, Bell } from "lucide-react";
import { useAuth } from "../context/Auth";
import React from "react";
export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 bg-white/90 backdrop-blur border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link
            to="/"
            className="flex items-center gap-2 font-extrabold text-emerald-800 text-xl"
          >
            <Leaf />
            FoodBridge
          </Link>
          <nav className="flex gap-3 items-center text-sm">
            <Link className="hidden sm:inline-flex btn btn-outline" to="/">
              {" "}
              <Utensils size={16} /> Discover
            </Link>
            {user && (
              <Link className="btn btn-outline" to="/dashboard">
                <LayoutDashboard size={16} />
                Dashboard
              </Link>
            )}
            {user && (
              <Link to="/notifications" className="btn btn-outline">
                <Bell size={16} />
              </Link>
            )}
            {user ? (
              <button
                onClick={() => {
                  logout();
                  nav("/login");
                }}
                className="btn btn-outline"
              >
                <LogOut size={16} />
                <span className="hidden sm:inline">Logout</span>
              </button>
            ) : (
              <Link to="/login" className="btn btn-primary">
                Sign in
              </Link>
            )}
          </nav>
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-4 py-6">{children}</main>
      <footer className="border-t bg-white mt-12 py-8 text-center text-slate-500 text-sm">
        FoodBridge · Rescue food, share hope.
      </footer>
    </div>
  );
}
