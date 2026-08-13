import { useEffect, useState } from "react";

import Header from "../components/Header";
import { getAuditLogs } from "../services/auditService";

const ACTION_STYLES = {
  PURCHASE: "bg-green-50 text-green-700",
  TRANSFER: "bg-amber-50 text-amber-700",
  ASSIGNMENT: "bg-blue-50 text-blue-700",
  INVENTORY_ASSIGNED: "bg-blue-50 text-blue-700",
  EXPENDITURE: "bg-red-50 text-red-700",
  INVENTORY_EXPENDED: "bg-red-50 text-red-700",
};

const AuditLogs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadLogs = async () => {
      try {
        setLoading(true);
        const response = await getAuditLogs();
        setLogs(response?.data || []);
      } catch (err) {
        setError(err?.response?.data?.message || "Failed to load audit logs.");
      } finally {
        setLoading(false);
      }
    };

    loadLogs();
  }, []);

  return (
    <div className="min-h-screen bg-slate-100">
      <Header />

      <main className="mx-auto max-w-7xl px-6 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">Audit Trail</h1>
          <p className="mt-1 text-sm text-slate-500">
            Immutable log of every asset-changing action across the system.
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="rounded-xl bg-white p-6 shadow-sm">
          {loading ? (
            <p className="text-sm text-slate-500">Loading audit logs...</p>
          ) : logs.length === 0 ? (
            <p className="text-sm text-slate-500">No audit entries yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="px-4 py-3">Timestamp</th>
                    <th className="px-4 py-3">User</th>
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3">Action</th>
                    <th className="px-4 py-3">Details</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map((log) => (
                    <tr key={log.id} className="border-b border-slate-100">
                      <td className="whitespace-nowrap px-4 py-3 text-slate-500">
                        {log.created_at ? new Date(log.created_at).toLocaleString() : "-"}
                      </td>
                      <td className="px-4 py-3">{log.username || "system"}</td>
                      <td className="px-4 py-3 text-slate-500">{log.role || "-"}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                            ACTION_STYLES[log.action] || "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {log.action}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{log.details}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default AuditLogs;
