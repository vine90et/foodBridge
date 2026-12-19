import { MapPin, Clock, Package, Leaf } from "lucide-react";
import { useAuth } from "../context/Auth";
import api from "../services/api";
import React from "react";
export default function ListingCard({ item, onChange }) {
  const { user } = useAuth();
  const urgent = new Date(item.deadline) - Date.now() < 24 * 3600000;
  async function claim() {
    try {
      console.log(item._id)
      await api.post(`/claims/listings/${item._id}/claim`);
      alert("Request sent to donor.");
      onChange?.();
    } catch (e) {
      alert(e.response?.data?.message || "Unable to claim");
    }
  }
  return (
    <article className="surface overflow-hidden flex flex-col">
      <img
        className="h-44 w-full object-cover bg-slate-100"
        src={
          item.image ||
          "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=900&q=80"
        }
        alt={item.title}
      />
      <div className="p-4 flex flex-col flex-1 gap-3">
        <div className="flex justify-between gap-2">
          <span className="badge badge-green">{item.category}</span>
          {urgent && <span className="badge badge-amber">Urgent</span>}
        </div>
        <h3 className="font-bold text-lg">{item.title}</h3>
        <p className="text-sm text-slate-600 line-clamp-2">
          {item.description}
        </p>
        <div className="grid grid-cols-2 gap-2 text-sm text-slate-600">
          <span className="flex gap-1 items-center">
            <Package size={15} />
            {item.quantity} {item.unit}
          </span>
          <span className="flex gap-1 items-center">
            <Leaf size={15} />
            {item.dietary}
          </span>
          <span className="flex gap-1 items-center col-span-2">
            <MapPin size={15} />
            {item.address}
          </span>
          <span className="flex gap-1 items-center col-span-2">
            <Clock size={15} />
            Pickup by {new Date(item.deadline).toLocaleString()}
          </span>
        </div>
        <div className="mt-auto flex items-center justify-between">
          <div className="text-xs text-slate-500">
            {item.donor?.organization || item.donor?.name || "Food donor"}
          </div>
          {user?.role === "receiver" && (
            <button onClick={claim} className="btn btn-primary">
              Request pickup
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
