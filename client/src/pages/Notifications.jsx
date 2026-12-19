import React, { useEffect, useState } from "react";
import api from "../services/api";

export function Notifications() {
  const [data, setData] = useState([]);
  useEffect(() => {
    api
      .get("/notifications")
      .then((r) => setData(r.data))
      .catch(() => {});
    api.patch("/notifications/read").catch(() => {});
  }, []);
  return (
    <section className="max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Notifications</h1>
      {data.length ? (
        data.map((n) => (
          <div key={n._id} className="surface p-4 mb-3">
            <p>{n.message}</p>
            <p className="text-xs text-slate-400 mt-2">
              {new Date(n.createdAt).toLocaleString()}
            </p>
          </div>
        ))
      ) : (
        <div className="surface p-8 text-center text-slate-500">
          No notifications yet.
        </div>
      )}
    </section>
  );
}

export default Notifications;