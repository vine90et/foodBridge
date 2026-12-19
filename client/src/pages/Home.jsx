import React, { useEffect, useState } from "react";
import { useAuth } from "../context/Auth";
import { Link } from "react-router-dom";
import ListingCard from "../components/ListingCard";
import api from "../services/api";


export function Home() {
  const { user } = useAuth();
  const [items, setItems] = useState([]),
    [filters, setFilters] = useState({
      search: "",
      category: "",
      dietary: "",
      urgent: "",
    }),
    [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get("/listings/getItem", { params: filters });
      setItems(data.data);
    } catch (e) {
      console.log(e)
      setItems([]);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [filters]);
  return (
    <>
      <section className="rounded-3xl bg-gradient-to-br from-emerald-900 to-emerald-600 text-white p-8 md:p-12 mb-8">
        <div className="max-w-3xl">
          <span className="text-emerald-200 font-semibold">
            A little surplus can make a big difference
          </span>
          <h1 className="text-4xl md:text-5xl font-black tracking-tight mt-3">
            Rescue food.
            <br />
            Share hope.
          </h1>
          <p className="mt-4 text-emerald-50 text-lg">
            Connect surplus food with communities that need it. Together, we can
            make food waste a thing of the past.
          </p>
          <div className="flex gap-3 mt-6">
            <Link
              to={user ? "/dashboard" : "/register"}
              className="btn bg-white text-emerald-900"
            >
              {user ? "Go to dashboard" : "Join FoodBridge"}
            </Link>
            <a href="#discover" className="btn border border-emerald-200">
              Find food
            </a>
          </div>
        </div>
      </section>
      <section id="discover">
        <div className="flex flex-wrap justify-between items-end gap-3 mb-5">
          <div>
            <h2 className="text-2xl font-bold">Available food</h2>
            <p className="text-slate-500">
              Find nearby donations and arrange a pickup.
            </p>
          </div>
          <div className="text-sm text-slate-500">{items.length} listings</div>
        </div>
        <div className="surface p-3 mb-5 grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <input
            className="input"
            placeholder="Search food or address"
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          />
          <select
            className="input"
            value={filters.category}
            onChange={(e) =>
              setFilters({ ...filters, category: e.target.value })
            }
          >
            <option value="">All categories</option>
            {["Cooked Meals", "Raw Ingredients", "Bakery", "Packaged"].map(
              (x) => (
                <option key={x}>{x}</option>
              ),
            )}
          </select>
          <select
            className="input"
            value={filters.dietary}
            onChange={(e) =>
              setFilters({ ...filters, dietary: e.target.value })
            }
          >
            <option value="">All diets</option>
            {["Veg", "Non-Veg", "Vegan"].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
          <select
            className="input"
            value={filters.urgent}
            onChange={(e) => setFilters({ ...filters, urgent: e.target.value })}
          >
            <option value="">Any deadline</option>
            <option value="true">Urgent (24 hours)</option>
          </select>
        </div>
        {loading ? (
          <div className="py-16 text-center text-slate-500">
            Loading food listings…
          </div>
        ) : items.length ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {items.map((i) => (
              <ListingCard key={i._id} item={i} onChange={load} />
            ))}
          </div>
        ) : (
          <div className="surface p-12 text-center">
            <h3 className="font-bold text-lg">No food listings found</h3>
            <p className="text-slate-500 mt-1">Try adjusting your filters.</p>
          </div>
        )}
      </section>
    </>
  );
}

export default Home;