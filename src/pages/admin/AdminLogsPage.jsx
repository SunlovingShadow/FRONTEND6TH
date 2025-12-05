import React, { useEffect, useState } from "react";
import {
  Activity,
  AlertCircle,
  CheckCircle,
  Info,
  XCircle,
  RefreshCw,
  Download,
  Filter,
  Calendar,
} from "lucide-react";
import { adminAPI } from "../../services/api";

export default function AdminLogsPage() {
  const [logs, setLogs] = useState([]);
  const [filteredLogs, setFilteredLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [limit, setLimit] = useState(50);
  const [filterType, setFilterType] = useState("ALL");
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    loadLogs();
  }, [limit]);

  useEffect(() => {
    filterLogs();
  }, [filterType, searchTerm, logs]);

  const loadLogs = async () => {
    setLoading(true);
    try {
      const res = await adminAPI.logs.get(limit);
      const logsList = res.data?.data || res.data || [];
      setLogs(logsList);
      setFilteredLogs(logsList);
    } catch (err) {
      console.error("Failed to load logs:", err);
      // Create mock logs for demonstration
      const mockLogs = generateMockLogs();
      setLogs(mockLogs);
      setFilteredLogs(mockLogs);
    } finally {
      setLoading(false);
    }
  };

  const generateMockLogs = () => {
    const types = ["INFO", "SUCCESS", "WARNING", "ERROR"];
    const actions = [
      "User Login",
      "User Registration",
      "Shop Created",
      "Shop Approved",
      "Shop Rejected",
      "Product Added",
      "Product Updated",
      "Order Placed",
      "Payment Processed",
      "Order Delivered",
      "User Status Updated",
      "System Backup",
      "Database Query",
      "API Request",
    ];

    const users = ["Admin", "System", "john_doe", "jane_smith", "shop_owner_1"];

    return Array.from({ length: 50 }, (_, i) => ({
      id: i + 1,
      type: types[Math.floor(Math.random() * types.length)],
      action: actions[Math.floor(Math.random() * actions.length)],
      description: `Log entry ${i + 1} - Sample description for demonstration`,
      user: users[Math.floor(Math.random() * users.length)],
      timestamp: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
      ipAddress: `192.168.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
    }));
  };

  const filterLogs = () => {
    let filtered = [...logs];

    // Type filter
    if (filterType !== "ALL") {
      filtered = filtered.filter((log) => log.type === filterType);
    }

    // Search filter
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (log) =>
          log.action?.toLowerCase().includes(term) ||
          log.description?.toLowerCase().includes(term) ||
          log.user?.toLowerCase().includes(term)
      );
    }

    setFilteredLogs(filtered);
  };

  const getLogIcon = (type) => {
    switch (type) {
      case "SUCCESS":
        return <CheckCircle className="text-green-600" size={18} />;
      case "ERROR":
        return <XCircle className="text-red-600" size={18} />;
      case "WARNING":
        return <AlertCircle className="text-yellow-600" size={18} />;
      case "INFO":
      default:
        return <Info className="text-blue-600" size={18} />;
    }
  };

  const getLogBadgeColor = (type) => {
    switch (type) {
      case "SUCCESS":
        return "bg-green-100 text-green-700";
      case "ERROR":
        return "bg-red-100 text-red-700";
      case "WARNING":
        return "bg-yellow-100 text-yellow-700";
      case "INFO":
      default:
        return "bg-blue-100 text-blue-700";
    }
  };

  const exportLogs = () => {
    const csv = [
      ["ID", "Type", "Action", "Description", "User", "Timestamp", "IP Address"],
      ...filteredLogs.map((log) => [
        log.id,
        log.type,
        log.action,
        log.description,
        log.user,
        log.timestamp,
        log.ipAddress || "N/A",
      ]),
    ]
      .map((row) => row.map((cell) => `"${cell}"`).join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `admin_logs_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const logTypeCounts = {
    INFO: logs.filter((l) => l.type === "INFO").length,
    SUCCESS: logs.filter((l) => l.type === "SUCCESS").length,
    WARNING: logs.filter((l) => l.type === "WARNING").length,
    ERROR: logs.filter((l) => l.type === "ERROR").length,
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
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <Activity size={32} className="text-indigo-600" />
            System Activity Logs
          </h1>
          <p className="text-gray-600 mt-2">
            Monitor and track all system activities and events
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-xl shadow-card p-4">
            <div className="flex items-center gap-3 mb-2">
              <Info className="text-blue-600" size={20} />
              <div className="text-2xl font-bold text-gray-900">
                {logTypeCounts.INFO}
              </div>
            </div>
            <div className="text-sm text-gray-600">Info Logs</div>
          </div>

          <div className="bg-white rounded-xl shadow-card p-4">
            <div className="flex items-center gap-3 mb-2">
              <CheckCircle className="text-green-600" size={20} />
              <div className="text-2xl font-bold text-gray-900">
                {logTypeCounts.SUCCESS}
              </div>
            </div>
            <div className="text-sm text-gray-600">Success Logs</div>
          </div>

          <div className="bg-white rounded-xl shadow-card p-4">
            <div className="flex items-center gap-3 mb-2">
              <AlertCircle className="text-yellow-600" size={20} />
              <div className="text-2xl font-bold text-gray-900">
                {logTypeCounts.WARNING}
              </div>
            </div>
            <div className="text-sm text-gray-600">Warnings</div>
          </div>

          <div className="bg-white rounded-xl shadow-card p-4">
            <div className="flex items-center gap-3 mb-2">
              <XCircle className="text-red-600" size={20} />
              <div className="text-2xl font-bold text-gray-900">
                {logTypeCounts.ERROR}
              </div>
            </div>
            <div className="text-sm text-gray-600">Errors</div>
          </div>
        </div>

        {/* Filters and Actions */}
        <div className="bg-white rounded-xl shadow-card p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
            {/* Search */}
            <div className="md:col-span-2">
              <input
                type="text"
                placeholder="Search logs by action, description, or user..."
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            {/* Type Filter */}
            <div>
              <select
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
              >
                <option value="ALL">All Types</option>
                <option value="INFO">Info</option>
                <option value="SUCCESS">Success</option>
                <option value="WARNING">Warning</option>
                <option value="ERROR">Error</option>
              </select>
            </div>

            {/* Limit */}
            <div>
              <select
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                value={limit}
                onChange={(e) => setLimit(Number(e.target.value))}
              >
                <option value={20}>Last 20</option>
                <option value={50}>Last 50</option>
                <option value={100}>Last 100</option>
                <option value={500}>Last 500</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-600">
              Showing {filteredLogs.length} of {logs.length} logs
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={exportLogs}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <Download size={16} />
                Export CSV
              </button>

              <button
                onClick={loadLogs}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
              >
                <RefreshCw size={16} />
                Refresh
              </button>
            </div>
          </div>
        </div>

        {/* Logs Table */}
        <div className="bg-white rounded-xl shadow-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Action
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Description
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    User
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Timestamp
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    IP Address
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-200">
                {filteredLogs.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-12 text-center text-gray-500">
                      No logs found matching your filters
                    </td>
                  </tr>
                ) : (
                  filteredLogs.map((log) => (
                    <tr
                      key={log.id}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      {/* Type */}
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold ${getLogBadgeColor(
                            log.type
                          )}`}
                        >
                          {getLogIcon(log.type)}
                          {log.type}
                        </span>
                      </td>

                      {/* Action */}
                      <td className="px-6 py-4">
                        <div className="font-medium text-gray-900">
                          {log.action || "N/A"}
                        </div>
                      </td>

                      {/* Description */}
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-600 max-w-md truncate">
                          {log.description || "No description"}
                        </div>
                      </td>

                      {/* User */}
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900">
                          {log.user || "System"}
                        </div>
                      </td>

                      {/* Timestamp */}
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-600">
                          {log.timestamp
                            ? new Date(log.timestamp).toLocaleString()
                            : "N/A"}
                        </div>
                      </td>

                      {/* IP Address */}
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-600 font-mono">
                          {log.ipAddress || "N/A"}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Load More */}
        {filteredLogs.length === logs.length && logs.length >= limit && (
          <div className="mt-6 text-center">
            <button
              onClick={() => setLimit((prev) => prev + 50)}
              className="px-6 py-3 bg-indigo-600 text-white font-medium rounded-xl hover:bg-indigo-700 transition-colors"
            >
              Load More Logs
            </button>
          </div>
        )}
      </div>
    </div>
  );
}