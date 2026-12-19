import React, { useEffect, useState } from "react";
import { useAuth } from "../context/Auth";
import api from "../services/api";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  AreaChart,
  Area,
} from "recharts";

export function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null),
    [claims, setClaims] = useState([]),
    [mine, setMine] = useState([]),
    [users, setUsers] = useState([]),
    [form, setForm] = useState({
      title: "",
      description: "",
      category: "Cooked Meals",
      dietary: "Veg",
      quantity: 10,
      unit: "servings",
      deadline: "",
      address: user?.address || "",
      image: "",
    }),
    [otp, setOtp] = useState({});

  async function load() {
    try {
      const [s, c, l] = await Promise.all([
        api.get("/analytics"),
        api.get("/claims"),
        api.get("/listings/getItem", { params: { status: "Available" } }),
      ]);
      setClaims(c.data.claims)
      setStats(s.data)
      setMine(
        l.data.data.filter((x) => x.donor?._id === user?.id || x.donor === user?.id),
      );
      
    } catch(error) {
      console.log(error)
    }
    if (user?.role === "admin")
      try {
        setUsers((await api.get("/admin/users")).data);
      } catch (e){console.log(e)}
  }
  useEffect(() => {
    load();
  }, []);

  async function create(e) {
    e.preventDefault();
    try {
      await api.post("/listings/createItem", {
        ...form,
        quantity: Number(form.quantity),
        deadline: new Date(form.deadline),
      });
      alert("Listing published");
      setForm({ ...form, title: "", description: "", deadline: "" });
      load();
    } catch (e) {
      alert(e.response?.data?.message || "Failed");
    }
  }
  async function action(path) {
    try {
      await api.patch(path);
      load();
    } catch (e) {
      alert(e.response?.data?.message || "Action failed");
    }
  }
  async function verify(id) {
    try {
      await api.patch(`/claims/${id}/complete`, { otp: otp[id] });
      alert("Pickup verified!");
      load();
    } catch (e) {
      alert(e.response?.data?.message || "Invalid OTP");
    }
  }
  if (!user)
    return (
      <div className="surface p-8 text-center">
        Please sign in to view dashboard.
      </div>
    );
  return (
    <>
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Hello, {user.name}</h1>
        <p className="text-slate-500">Your FoodBridge impact and activity.</p>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          ["Meals rescued", stats?.meals || 0],
          ["Food saved", `${(stats?.kg || 0).toFixed(1)} kg`],
          ["CO₂ prevented", `${(stats?.co2 || 0).toFixed(1)} kg`],
          ["Completed pickups", stats?.completed || 0],
        ].map(([a, b]) => (
          <div className="surface p-5" key={a}>
            <p className="text-sm text-slate-500">{a}</p>
            <p className="text-2xl font-bold text-emerald-700 mt-2">{b}</p>
          </div>
        ))}
      </div>
      <div className="grid lg:grid-cols-2 gap-5 mb-6">
        <section className="surface p-5">
          <h2 className="font-bold mb-4">7-day rescue trend</h2>
          <div className="h-64">
            {stats && (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={stats.trend}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Area
                    dataKey="kg"
                    name="kg rescued"
                    stroke="#059669"
                    fill="#a7f3d0"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </section>
        <section className="surface p-5">
          <h2 className="font-bold mb-4">Meals saved by day</h2>
          <div className="h-64">
            {stats && (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.trend}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="meals" fill="#10b981" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </section>
      </div>
      {user.role === "donor" && (
        <>
          <section className="surface p-5 mb-6">
            <h2 className="text-xl font-bold mb-4">Create food listing</h2>
            <form onSubmit={create} className="grid md:grid-cols-2 gap-3">
              <input
                required
                className="input"
                placeholder="Food title"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
              <select
                className="input"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {["Cooked Meals", "Raw Ingredients", "Bakery", "Packaged"].map(
                  (x) => (
                    <option key={x}>{x}</option>
                  ),
                )}
              </select>
              <select
                className="input"
                value={form.dietary}
                onChange={(e) => setForm({ ...form, dietary: e.target.value })}
              >
                {["Veg", "Non-Veg", "Vegan"].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
              <div className="flex gap-2">
                <input
                  required
                  type="number"
                  min="1"
                  className="input"
                  value={form.quantity}
                  onChange={(e) =>
                    setForm({ ...form, quantity: e.target.value })
                  }
                />
                <select
                  className="input w-36"
                  value={form.unit}
                  onChange={(e) => setForm({ ...form, unit: e.target.value })}
                >
                  <option>servings</option>
                  <option>kg</option>
                </select>
              </div>
              <input
                required
                type="datetime-local"
                className="input"
                value={form.deadline}
                onChange={(e) => setForm({ ...form, deadline: e.target.value })}
              />
              <input
                required
                className="input"
                placeholder="Pickup address"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
              />
              <input
                className="input md:col-span-2"
                placeholder="Image URL (optional)"
                value={form.image}
                onChange={(e) => setForm({ ...form, image: e.target.value })}
              />
              <textarea
                className="input md:col-span-2"
                rows="2"
                placeholder="Description"
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
              />
              <button className="btn btn-primary md:col-span-2">
                Publish donation
              </button>
            </form>
          </section>
          <h2 className="text-xl font-bold mb-3">Incoming pickup requests</h2>
          {
          claims.length ? (
            claims.map((c) => (
                <div
                  key={c._id}
                  className="surface p-4 mb-3 flex flex-wrap justify-between gap-3 items-center"
                >
                  <div>
                    <p className="font-semibold">
                      {c.listing?.title} ·{" "}
                      {c.receiver?.organization || c.receiver?.name}
                    </p>
                    <span className="badge badge-slate">{c.status}</span>
                  </div>
                  {c.status === "Pending" ? (
                    <div className="flex gap-2">
                      <button
                        onClick={() => action(`/claims/${c._id}/approve`)}
                        className="btn btn-primary"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => action(`/claims/${c._id}/reject`)}
                        className="btn btn-outline"
                      >
                        Reject
                      </button>
                    </div>
                  ) : c.status === "Approved" ? (
                    <div className="flex gap-2">
                      <input
                        className="input w-28"
                        maxLength="4"
                        placeholder="4-digit OTP"
                        value={otp[c._id] || ""}
                        onChange={(e) =>
                          setOtp({ ...otp, [c._id]: e.target.value })
                        }
                      />
                      <button
                        className="btn btn-primary"
                        onClick={() => verify(c._id)}
                      >
                        Confirm pickup
                      </button>
                    </div>
                  ) : (
                    <span>{c.status}</span>
                  )}
                </div>
              ))
          ) : (
            <div className="surface p-5 text-slate-500">No requests yet.</div>
          )}
        </>

      )}{" "}
      {user.role === "receiver" && (
        <>
          <h2 className="text-xl font-bold mb-3">My requests</h2>
          {claims
            .map((c) => (
              <div
                key={c._id}
                className="surface p-4 mb-3 flex justify-between"
              >
                <div>
                  {c.listing?.title}
                  <p className="text-sm text-slate-500">{c.status}</p>
                </div>
                {c.status === "Approved" && (
                  <div className="text-right">
                    <div className="text-xs text-slate-500">Pickup OTP</div>
                    <strong className="text-2xl tracking-widest">
                      {c.otp}
                    </strong>
                  </div>
                )}
              </div>
            ))}
        </>
      )}{" "}
      {user.role === "admin" && (
        <section className="surface p-5">
          <h2 className="text-xl font-bold mb-3">User administration</h2>
          {users.map((u) => (
            <div
              key={u._id}
              className="border-b py-3 flex justify-between gap-3"
            >
              <div>
                {u.name}
                <div className="text-sm text-slate-500">
                  {u.email} · {u.role} · {u.verified ? "Verified" : "Pending"}
                </div>
              </div>
              {u.role !== "admin" && (
                <button
                  className="btn btn-outline"
                  onClick={async () => {
                    try {
                      await api.patch(`/admin/users/${u._id}/verify`, {
                        verified: !u.verified,
                      });
                      load();
                    } catch (e) {
                      alert(e.response?.data?.message || "Verification failed");
                    }
                  }}
                >
                  {u.verified ? "Unverify" : "Verify"}
                </button>
              )}
            </div>
          ))}
        </section>
      )}
    </>
  );
}

export default Dashboard;