import React, { useEffect, useState } from "react";
import {
  Search,
  CheckCircle,
  XCircle,
  Trash2,
  Eye,
  Clock,
  Store,
  RefreshCw,
  Filter,
} from "lucide-react";
import { adminAPI } from "../../services/api";

export default function AdminShopsPage() {
  const [shops, setShops] = useState([]);
  const [filteredShops, setFilteredShops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("ALL");
  const [processingShopId, setProcessingShopId] = useState(null);

  useEffect(() => {
    loadShops();
  }, []);

  useEffect(() => {
    filterShops();
  }, [searchTerm, filterStatus, shops]);

  const loadShops = async () => {
    setLoading(true);
    try {
      const res = await adminAPI.shops.getAll();
      const shopsList = res.data?.data || res.data || [];
      setShops(shopsList);
      setFilteredShops(shopsList);
    } catch (err) {
      console.error("Failed to load shops:", err);
      alert("Failed to load shops");
    } finally {
      setLoading(false);
    }
  };

  const filterShops = () => {
    let filtered = [...shops];

    // Search filter
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (shop) =>
          shop.name?.toLowerCase().includes(term) ||
          shop.description?.toLowerCase().includes(term) ||
          shop.address?.toLowerCase().includes(term)
      );
    }

    // Status filter
    if (filterStatus !== "ALL") {
      switch (filterStatus) {
        case "PENDING":
          filtered = filtered.filter((shop) => !shop.isApproved);
          break;
        case "APPROVED":
          filtered = filtered.filter((shop) => shop.isApproved && shop.isActive);
          break;
        case "REJECTED":
          filtered = filtered.filter((shop) => shop.isApproved && !shop.isActive);
          break;
        default:
          break;
      }
    }

    setFilteredShops(filtered);
  };

  const approveShop = async (shopId) => {
    if (!window.confirm("Are you sure you want to approve this shop?")) {
      return;
    }

    setProcessingShopId(shopId);
    try {
      await adminAPI.shops.approve(shopId);
      await loadShops();
      alert("Shop approved successfully!");
    } catch (err) {
      console.error("Failed to approve shop:", err);
      alert("Failed to approve shop");
    } finally {
      setProcessingShopId(null);
    }
  };

  const rejectShop = async (shopId) => {
    const reason = window.prompt(
      "Enter rejection reason (optional):"
    );

    if (reason === null) return; // User cancelled

    setProcessingShopId(shopId);
    try {
      await adminAPI.shops.reject(shopId);
      await loadShops();
      alert("Shop rejected successfully");
    } catch (err) {
      console.error("Failed to reject shop:", err);
      alert("Failed to reject shop");
    } finally {
      setProcessingShopId(null);
    }
  };

  const deleteShop = async (shopId) => {
    if (
      !window.confirm(
        "Are you sure you want to delete this shop? This action cannot be undone."
      )
    ) {
      return;
    }

    setProcessingShopId(shopId);
    try {
      await adminAPI.shops.delete(shopId);
      await loadShops();
      alert("Shop deleted successfully");
    } catch (err) {
      console.error("Failed to delete shop:", err);
      alert("Failed to delete shop");
    } finally {
      setProcessingShopId(null);
    }
  };

  const getStatusBadge = (shop) => {
    if (!shop.isApproved) {
      return (
        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-700">
          <Clock size={14} />
          Pending
        </span>
      );
    }

    if (shop.isApproved && shop.isActive) {
      return (
        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700">
          <CheckCircle size={14} />
          Approved
        </span>
      );
    }

    return (
      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-700">
        <XCircle size={14} />
        Rejected
      </span>
    );
  };

  const pendingCount = shops.filter((s) => !s.isApproved).length;
  const approvedCount = shops.filter((s) => s.isApproved && s.isActive).length;
  const rejectedCount = shops.filter((s) => s.isApproved && !s.isActive).length;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-4 border-indigo-600 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Shop Management</h1>
          <p className="text-gray-600 mt-2">
            Review, approve, or reject shop applications
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-xl shadow-card p-4">
            <div className="text-2xl font-bold text-gray-900">{shops.length}</div>
            <div className="text-sm text-gray-600">Total Shops</div>
          </div>

          <div className="bg-white rounded-xl shadow-card p-4">
            <div className="text-2xl font-bold text-yellow-600">
              {pendingCount}
            </div>
            <div className="text-sm text-gray-600">Pending Approval</div>
          </div>

          <div className="bg-white rounded-xl shadow-card p-4">
            <div className="text-2xl font-bold text-green-600">
              {approvedCount}
            </div>
            <div className="text-sm text-gray-600">Approved</div>
          </div>

          <div className="bg-white rounded-xl shadow-card p-4">
            <div className="text-2xl font-bold text-red-600">{rejectedCount}</div>
            <div className="text-sm text-gray-600">Rejected</div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl shadow-card p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Search */}
            <div className="md:col-span-2">
              <div className="relative">
                <Search
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  size={20}
                />
                <input
                  type="text"
                  placeholder="Search by shop name, description, or address..."
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            {/* Status Filter */}
            <div>
              <select
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                <option value="ALL">All Shops</option>
                <option value="PENDING">Pending</option>
                <option value="APPROVED">Approved</option>
                <option value="REJECTED">Rejected</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between mt-4">
            <div className="text-sm text-gray-600">
              Showing {filteredShops.length} of {shops.length} shops
            </div>

            <button
              onClick={loadShops}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
            >
              <RefreshCw size={16} />
              Refresh
            </button>
          </div>
        </div>

        {/* Shops Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredShops.length === 0 ? (
            <div className="col-span-full bg-white rounded-xl shadow-card p-12 text-center">
              <Store className="mx-auto text-gray-400 mb-4" size={48} />
              <p className="text-gray-500">
                No shops found matching your filters
              </p>
            </div>
          ) : (
            filteredShops.map((shop) => (
              <div
                key={shop.id}
                className="bg-white rounded-xl shadow-card hover:shadow-lg transition-all p-6"
              >
                {/* Shop Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-gray-900 mb-1">
                      {shop.name}
                    </h3>
                    {getStatusBadge(shop)}
                  </div>

                  <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-xl flex-shrink-0">
                    {shop.name?.charAt(0).toUpperCase() || "S"}
                  </div>
                </div>

                {/* Shop Description */}
                <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                  {shop.description || "No description provided"}
                </p>

                {/* Shop Details */}
                <div className="space-y-2 mb-4">
                  {shop.address && (
                    <div className="text-xs text-gray-500 flex items-start gap-2">
                      <Store size={14} className="mt-0.5 flex-shrink-0" />
                      <span className="line-clamp-1">{shop.address}</span>
                    </div>
                  )}

                  <div className="text-xs text-gray-500">
                    Created:{" "}
                    {shop.createdAt
                      ? new Date(shop.createdAt).toLocaleDateString()
                      : "N/A"}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 pt-4 border-t border-gray-100">
                  {!shop.isApproved && (
                    <>
                      <button
                        onClick={() => approveShop(shop.id)}
                        disabled={processingShopId === shop.id}
                        className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <CheckCircle size={16} />
                        Approve
                      </button>

                      <button
                        onClick={() => rejectShop(shop.id)}
                        disabled={processingShopId === shop.id}
                        className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <XCircle size={16} />
                        Reject
                      </button>
                    </>
                  )}

                  {shop.isApproved && (
                    <button
                      onClick={() => deleteShop(shop.id)}
                      disabled={processingShopId === shop.id}
                      className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Trash2 size={16} />
                      Delete
                    </button>
                  )}

                  <button
                    className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                    title="View Details"
                  >
                    <Eye size={16} className="text-gray-600" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}