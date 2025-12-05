import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { PlusCircle, Trash2, Settings, Eye } from "lucide-react";
import api from "../../services/api"; // your axios instance (baseURL + interceptors)

export default function VendorDashboard() {
  const navigate = useNavigate();
  const [shops, setShops] = useState([]);
  const [counts, setCounts] = useState({}); // { shopId: productCount }
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await api.get("/shops/my");
        const shopList = Array.isArray(res.data) ? res.data : [];
        if (!mounted) return;
        setShops(shopList);

        // fetch product counts for each shop
        const countPromises = shopList.map(async (s) => {
          try {
            const p = await api.get(`/products/shop/${s.id}`);
            return { shopId: s.id, count: Array.isArray(p.data) ? p.data.length : 0 };
          } catch (err) {
            return { shopId: s.id, count: 0 };
          }
        });

        const results = await Promise.all(countPromises);
        if (!mounted) return;
        const map = {};
        results.forEach((r) => (map[r.shopId] = r.count));
        setCounts(map);
      } catch (err) {
        const msg = err?.response?.data || err?.message || "Failed to load shops";
        setError(msg);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    load();
    return () => {
      mounted = false;
    };
  }, []);

  const handleDelete = async (shopId) => {
    const confirmed = window.confirm(
      "Delete this shop? This is a soft-delete and can be recovered by admin."
    );
    if (!confirmed) return;
    try {
      setDeletingId(shopId);
      await api.delete(`/shops/${shopId}`);
      setShops((prev) => prev.filter((s) => s.id !== shopId));
      setCounts((c) => {
        const copy = { ...c };
        delete copy[shopId];
        return copy;
      });
    } catch (err) {
      alert(err?.response?.data || "Unable to delete shop");
    } finally {
      setDeletingId(null);
    }
  };

  const goToShop = (shopId) => navigate(`/vendor/shops/${shopId}`);
  const addProductToShop = (shopId) => navigate(`/vendor/products/add?shopId=${shopId}`);

  if (loading) {
    return (
      <div className="p-6">
        <h2 className="text-2xl font-bold mb-4">Vendor Dashboard</h2>
        <div>Loading your shops...</div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold">Vendor Dashboard</h2>
          <p className="text-sm text-gray-600">Manage your shops, products, images and variants.</p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/vendor/shops/create"
            className="inline-flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg shadow"
          >
            <PlusCircle size={18} />
            <span className="font-semibold">Create Shop</span>
          </Link>
          <button
            className="inline-flex items-center gap-2 bg-white border px-3 py-2 rounded-lg"
            onClick={() => navigate("/vendor/products/add")}
          >
            <PlusCircle size={16} />
            <span className="text-sm">Add Product</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 text-red-700 rounded">
          {typeof error === "string" ? error : JSON.stringify(error)}
        </div>
      )}

      {shops.length === 0 ? (
        <div className="text-center py-20 border rounded-lg">
          <p className="text-lg mb-4">No shops found. Create your first shop to start selling.</p>
          <Link
            to="/vendor/shops/create"
            className="inline-flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg"
          >
            <PlusCircle size={18} /> Create Shop
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {shops.map((shop) => (
            <div key={shop.id} className="border rounded-lg p-4 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-lg font-semibold">{shop.name}</h3>
                    <p className="text-sm text-gray-600">{shop.description}</p>
                    {shop.address && <p className="text-xs text-gray-500 mt-2">{shop.address}</p>}
                  </div>

                  <div className="flex items-center gap-2">
                    <button onClick={() => goToShop(shop.id)} className="p-2 rounded-md hover:bg-gray-100" title="Open Shop">
                      <Eye size={18} />
                    </button>
                    <button
                      onClick={() => addProductToShop(shop.id)}
                      className="p-2 rounded-md hover:bg-gray-100"
                      title="Add Product to this shop"
                    >
                      <PlusCircle size={18} />
                    </button>
                    <button
                      onClick={() => navigate(`/vendor/shops/${shop.id}/edit`)}
                      className="p-2 rounded-md hover:bg-gray-100"
                      title="Edit Shop"
                    >
                      <Settings size={18} />
                    </button>
                    <button
                      onClick={() => handleDelete(shop.id)}
                      disabled={deletingId === shop.id}
                      className="p-2 rounded-md hover:bg-gray-100 text-red-600"
                      title="Delete Shop"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-4 text-sm text-gray-700">
                  <div>
                    Products: <strong>{counts[shop.id] || 0}</strong>
                  </div>
                  <div>
                    Status:{" "}
                    <strong className={shop.active ? "text-green-600" : "text-gray-500"}>
                      {shop.active ? "Active" : "Inactive"}
                    </strong>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between">
                <Link to={`/vendor/shops/${shop.id}`} className="text-sm text-indigo-600 hover:underline">
                  Manage Shop
                </Link>
                <div className="flex items-center gap-2">
                  <button onClick={() => navigate(`/vendor/shops/${shop.id}/products`)} className="text-sm px-3 py-2 border rounded">
                    Products
                  </button>
                  <button onClick={() => navigate(`/vendor/shops/${shop.id}/analytics`)} className="text-sm px-3 py-2 border rounded">
                    Analytics
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}