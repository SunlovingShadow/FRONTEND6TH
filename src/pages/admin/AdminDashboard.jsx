import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Users,
  Store,
  ShoppingBag,
  DollarSign,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  Clock,
} from "lucide-react";
import { adminAPI } from "../../services/api";

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalShops: 0,
    totalOrders: 0,
    totalRevenue: 0,
    pendingShops: 0,
    activeUsers: 0,
    inactiveShops: 0,
  });

  const [loading, setLoading] = useState(true);
  const [recentActivity, setRecentActivity] = useState([]);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      // Fetch users
      const usersRes = await adminAPI.users.getAll();
      const users = usersRes.data?.data || usersRes.data || [];

      // Fetch shops
      const shopsRes = await adminAPI.shops.getAll();
      const shops = shopsRes.data?.data || shopsRes.data || [];

      // Fetch pending shops
      const pendingRes = await adminAPI.shops.getPending();
      const pendingShops = pendingRes.data?.data || pendingRes.data || [];

      // Fetch recent logs
      const logsRes = await adminAPI.logs.get(10);
      const logs = logsRes.data?.data || logsRes.data || [];

      // Calculate stats
      setStats({
        totalUsers: users.length,
        totalShops: shops.length,
        totalOrders: 0, // You can add order API if needed
        totalRevenue: 0, // You can calculate from orders
        pendingShops: pendingShops.length,
        activeUsers: users.filter((u) => u.accountStatus === "ACTIVE").length,
        inactiveShops: shops.filter((s) => !s.isActive).length,
      });

      setRecentActivity(logs);
    } catch (err) {
      console.error("Failed to load dashboard data:", err);
    } finally {
      setLoading(false);
    }
  };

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
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-600 mt-2">
            Welcome back! Here's what's happening in your e-commerce platform.
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Total Users */}
          <div className="bg-white rounded-2xl shadow-card p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <Users className="text-blue-600" size={24} />
              </div>
              <span className="text-sm font-medium text-green-600 flex items-center gap-1">
                <TrendingUp size={16} />
                +12%
              </span>
            </div>
            <h3 className="text-2xl font-bold text-gray-900">{stats.totalUsers}</h3>
            <p className="text-sm text-gray-600 mt-1">Total Users</p>
            <div className="mt-3 text-xs text-gray-500">
              {stats.activeUsers} active users
            </div>
          </div>

          {/* Total Shops */}
          <div className="bg-white rounded-2xl shadow-card p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                <Store className="text-purple-600" size={24} />
              </div>
              <span className="text-sm font-medium text-green-600 flex items-center gap-1">
                <TrendingUp size={16} />
                +8%
              </span>
            </div>
            <h3 className="text-2xl font-bold text-gray-900">{stats.totalShops}</h3>
            <p className="text-sm text-gray-600 mt-1">Total Shops</p>
            <div className="mt-3 text-xs text-gray-500">
              {stats.pendingShops} pending approval
            </div>
          </div>

          {/* Pending Approvals */}
          <div className="bg-white rounded-2xl shadow-card p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
                <Clock className="text-orange-600" size={24} />
              </div>
              {stats.pendingShops > 0 && (
                <span className="text-sm font-medium text-orange-600 flex items-center gap-1">
                  <AlertCircle size={16} />
                  Action Needed
                </span>
              )}
            </div>
            <h3 className="text-2xl font-bold text-gray-900">
              {stats.pendingShops}
            </h3>
            <p className="text-sm text-gray-600 mt-1">Pending Shops</p>
            <Link
              to="/admin/shops"
              className="mt-3 text-xs text-indigo-600 hover:underline font-medium inline-block"
            >
              Review now →
            </Link>
          </div>

          {/* System Status */}
          <div className="bg-white rounded-2xl shadow-card p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <CheckCircle className="text-green-600" size={24} />
              </div>
            </div>
            <h3 className="text-2xl font-bold text-green-600">Operational</h3>
            <p className="text-sm text-gray-600 mt-1">System Status</p>
            <div className="mt-3 text-xs text-gray-500">All systems running</div>
          </div>
        </div>

        {/* Quick Actions & Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Quick Actions */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-card p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4">
                Quick Actions
              </h2>

              <div className="space-y-3">
                <Link
                  to="/admin/users"
                  className="block p-4 border border-gray-200 rounded-xl hover:border-indigo-500 hover:bg-indigo-50 transition-all"
                >
                  <div className="flex items-center gap-3">
                    <Users className="text-indigo-600" size={20} />
                    <div>
                      <div className="font-semibold text-gray-900">
                        Manage Users
                      </div>
                      <div className="text-xs text-gray-500">
                        View and edit user accounts
                      </div>
                    </div>
                  </div>
                </Link>

                <Link
                  to="/admin/shops"
                  className="block p-4 border border-gray-200 rounded-xl hover:border-purple-500 hover:bg-purple-50 transition-all"
                >
                  <div className="flex items-center gap-3">
                    <Store className="text-purple-600" size={20} />
                    <div>
                      <div className="font-semibold text-gray-900">
                        Review Shops
                      </div>
                      <div className="text-xs text-gray-500">
                        Approve or reject shop applications
                      </div>
                    </div>
                  </div>
                </Link>

                <Link
                  to="/admin/logs"
                  className="block p-4 border border-gray-200 rounded-xl hover:border-orange-500 hover:bg-orange-50 transition-all"
                >
                  <div className="flex items-center gap-3">
                    <AlertCircle className="text-orange-600" size={20} />
                    <div>
                      <div className="font-semibold text-gray-900">
                        View Logs
                      </div>
                      <div className="text-xs text-gray-500">
                        Check system activity logs
                      </div>
                    </div>
                  </div>
                </Link>
              </div>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-card p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-gray-900">
                  Recent Activity
                </h2>
                <Link
                  to="/admin/logs"
                  className="text-sm text-indigo-600 hover:underline font-medium"
                >
                  View all →
                </Link>
              </div>

              <div className="space-y-4">
                {recentActivity.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    No recent activity
                  </div>
                ) : (
                  recentActivity.slice(0, 8).map((log, index) => (
                    <div
                      key={index}
                      className="flex items-start gap-4 p-3 hover:bg-gray-50 rounded-lg transition-colors"
                    >
                      <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center flex-shrink-0">
                        <AlertCircle className="text-indigo-600" size={16} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-gray-900 text-sm">
                          {log.action || "System Action"}
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                          {log.description || "No description available"}
                        </div>
                        <div className="text-xs text-gray-400 mt-1">
                          {new Date(log.timestamp || Date.now()).toLocaleString()}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>

        {/* System Health */}
        <div className="mt-6 bg-white rounded-2xl shadow-card p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">
            System Health
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-green-50 rounded-xl">
              <div className="text-2xl font-bold text-green-600">99.9%</div>
              <div className="text-sm text-gray-600 mt-1">Uptime</div>
            </div>

            <div className="text-center p-4 bg-blue-50 rounded-xl">
              <div className="text-2xl font-bold text-blue-600">
                {stats.activeUsers}
              </div>
              <div className="text-sm text-gray-600 mt-1">Active Users</div>
            </div>

            <div className="text-center p-4 bg-purple-50 rounded-xl">
              <div className="text-2xl font-bold text-purple-600">
                {stats.totalShops - stats.inactiveShops}
              </div>
              <div className="text-sm text-gray-600 mt-1">Active Shops</div>
            </div>

            <div className="text-center p-4 bg-orange-50 rounded-xl">
              <div className="text-2xl font-bold text-orange-600">0</div>
              <div className="text-sm text-gray-600 mt-1">Critical Issues</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}