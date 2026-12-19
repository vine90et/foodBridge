import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/Auth";
import React, { useEffect, useState } from "react";

export function AuthPage({ mode }) {
  const { login, register, user } = useAuth();
  const nav = useNavigate();
  const [form, setForm] = useState({
      name: "",
      email: "",
      password: "",
      role: "receiver",
      organization: "",
      address: "",
    }),
    [err, setErr] = useState(""),
    [busy, setBusy] = useState(false);
  useEffect(() => {
    if (user) nav("/dashboard");
  }, [user]);
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setErr("");
    try {
      mode === "login"
        ? await login(form.email, form.password)
        : await register(form);
      nav("/dashboard");
    } catch (e) {
      setErr(e.response?.data?.message || "Unable to authenticate");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="max-w-md mx-auto surface p-6 md:p-8">
      <h1 className="text-2xl font-bold">
        {mode === "login" ? "Welcome back" : "Join FoodBridge"}
      </h1>
      <p className="text-slate-500 mb-5">
        {mode === "login"
          ? "Sign in to continue"
          : "Create your account to rescue or share food."}
      </p>
      <form onSubmit={submit} className="space-y-3">
        {mode === "register" && (
          <>
            <input
              required
              className="input"
              placeholder="Full name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <select
              className="input"
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
            >
              <option value="receiver">Receiver / NGO</option>
              <option value="donor">Donor</option>
            </select>
            <input
              className="input"
              placeholder="Organization (optional)"
              value={form.organization}
              onChange={(e) =>
                setForm({ ...form, organization: e.target.value })
              }
            />
            <input
              className="input"
              placeholder="Pickup / location address"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            />
          </>
        )}
        <input
          required
          type="email"
          className="input"
          placeholder="Email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />
        <input
          required
          minLength="6"
          type="password"
          className="input"
          placeholder="Password (6+ characters)"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
        />
        {err && <p className="text-red-600 text-sm">{err}</p>}
        <button disabled={busy} className="btn btn-primary w-full">
          {busy
            ? "Please wait…"
            : mode === "login"
              ? "Sign in"
              : "Create account"}
        </button>
      </form>
      <p className="text-sm text-center mt-4">
        {mode === "login" ? "Don't have an account? " : "Already registered? "}
        <Link
          className="text-emerald-700 font-semibold"
          to={mode === "login" ? "/register" : "/login"}
        >
          {mode === "login" ? "Register" : "Sign in"}
        </Link>
      </p>
    </div>
  );
}

export default AuthPage