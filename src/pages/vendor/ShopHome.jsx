import React, { useEffect, useState } from "react";
import api from "../../services/api";
import { IndianRupee, ShoppingBag, Users, BarChart3 } from "lucide-react";

export default function ShopHome() {
  const [shopId, setShopId] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingShop, setLoadingShop] = useState(true);

  // ----------------------------------------------------------
  // STEP 1 → AUTO FETCH SHOP ID OF LOGGED-IN SHOPKEEPER
  // ----------------------------------------------------------
  useEffect(() => {
    async function loadShopId() {
      try {
        const res = await api.get("/shops/my"); 
        // ⭐ Backend returns LIST → so take first shop
        const id = res.data?.[0]?.id;

        if (id) {
          localStorage.setItem("shopId", id);
          setShopId(id);
        } else {
          console.error("No shop found for shopkeeper.");
        }
      } catch (err) {
        console.error("Failed to fetch shop:", err);
      }
      setLoadingShop(false);
    }
    loadShopId();
  }, []);

  // ----------------------------------------------------------
  // STEP 2 → LOAD STATS AFTER shopId IS AVAILABLE
  // ----------------------------------------------------------
  useEffect(() => {
    if (!shopId) return;

    async function loadStats() {
      try {
        const res = await api.get(`/shops/${shopId}/stats`);
        setStats(res.data.data);
      } catch (err) {
        console.error("Stats error:", err);
      }
      setLoading(false);
    }

    loadStats();
  }, [shopId]);

  // ----------------------------------------------------------
  // LOADING STATES
  // ----------------------------------------------------------
  if (loadingShop) return <div className="p-6">Loading shop...</div>;
  if (!shopId) return <div className="p-6 text-red-600">❌ No shop found!</div>;
  if (loading) return <div className="p-6">Loading dashboard...</div>;

  // ----------------------------------------------------------
  // SAFE STATS (fallback defaults)
  // ----------------------------------------------------------
  const safeStats = {
    totalRevenue: stats?.totalRevenue || 0,
    totalOrders: stats?.totalOrders || 0,
    customers: stats?.customers || 0,
    todayRevenue: stats?.todayRevenue || 0,
    last7Days: stats?.last7Days || [10, 20, 30, 40, 50, 60, 70],
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Shop Dashboard</h1>

      {/* STATS CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">

        <div className="p-6 bg-white rounded-xl shadow flex items-center gap-4">
          <IndianRupee size={36} className="text-green-600" />
          <div>
            <p className="text-sm text-gray-500">Total Revenue</p>
            <p className="text-2xl font-bold">₹{safeStats.totalRevenue}</p>
          </div>
        </div>

        <div className="p-6 bg-white rounded-xl shadow flex items-center gap-4">
          <ShoppingBag size={36} className="text-indigo-600" />
          <div>
            <p className="text-sm text-gray-500">Total Orders</p>
            <p className="text-2xl font-bold">{safeStats.totalOrders}</p>
          </div>
        </div>

        <div className="p-6 bg-white rounded-xl shadow flex items-center gap-4">
          <Users size={36} className="text-orange-500" />
          <div>
            <p className="text-sm text-gray-500">Customers</p>
            <p className="text-2xl font-bold">{safeStats.customers}</p>
          </div>
        </div>

        <div className="p-6 bg-white rounded-xl shadow flex items-center gap-4">
          <BarChart3 size={36} className="text-purple-600" />
          <div>
            <p className="text-sm text-gray-500">Today Revenue</p>
            <p className="text-2xl font-bold">₹{safeStats.todayRevenue}</p>
          </div>
        </div>

      </div>

      {/* REVENUE LAST 7 DAYS */}
      <div className="mt-10 p-6 bg-white rounded-xl shadow">
        <h2 className="text-xl font-semibold mb-4">Revenue (Last 7 Days)</h2>

        <div className="grid grid-cols-7 gap-4 h-40 items-end">
          {safeStats.last7Days.map((value, i) => (
            <div key={i} className="flex flex-col items-center">
              <div
                className="w-8 bg-indigo-600 rounded"
                style={{ height: `${value}px` }}
              ></div>
              <span className="text-xs mt-1 text-gray-500">Day {i + 1}</span>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}