import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import Header from "../components/Header";
import { useAuth } from "../hooks/useAuth";
import { getAssetDashboard } from "../services/assetService";

const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoading(true);
        const response = await getAssetDashboard();
        setSummary(response?.data || null);
      } catch (err) {
        setError(err?.response?.data?.message || "Failed to load dashboard.");
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  const cards = [
    { label: "Total Inventory (units)", value: summary?.totalInventory ?? 0 },
    { label: "Total Bases", value: summary?.totalBases ?? 0 },
    { label: "Equipment Types", value: summary?.totalEquipmentTypes ?? 0 },
    { label: "Total Transfers", value: summary?.totalTransfers ?? 0 },
  ];

  const quickActions = [
    { label: "Purchases", description: "Log incoming stock", to: "/purchases" },
    { label: "Transfers", description: "Move assets between bases", to: "/transfers" },
    { label: "Assignments", description: "Assign equipment to personnel", to: "/assignments" },
    ...(user?.role === "ADMIN"
      ? [{ label: "Audit Trail", description: "Review the full action log", to: "/audit-logs" }]
      : []),
  ];

  return (
    <div className="min-h-screen bg-slate-100">
      <Header />

      <main className="mx-auto max-w-7xl px-6 py-8">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-slate-900">Dashboard</h2>
          <p className="mt-1 text-sm text-slate-500">
            Overview of military assets and operations.
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((card) => (
            <div key={card.label} className="rounded-xl bg-white p-6 shadow-sm">
              <p className="text-sm text-slate-500">{card.label}</p>
              <p className="mt-2 text-3xl font-bold text-slate-900">
                {loading ? "···" : card.value}
              </p>
            </div>
          ))}
        </div>

        {summary?.lowStockItems?.length > 0 && (
          <div className="mt-8 rounded-xl border border-amber-200 bg-amber-50 p-6">
            <h3 className="text-lg font-semibold text-amber-900">
              Low Stock ({summary.lowStockItems.length} item{summary.lowStockItems.length === 1 ? "" : "s"})
            </h3>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-amber-200 text-amber-800">
                    <th className="px-3 py-2">Base</th>
                    <th className="px-3 py-2">Equipment</th>
                    <th className="px-3 py-2">Quantity</th>
                  </tr>
                </thead>
                <tbody>
                  {summary.lowStockItems.map((item) => (
                    <tr key={item.id} className="border-b border-amber-100">
                      <td className="px-3 py-2">{item.base_name}</td>
                      <td className="px-3 py-2">{item.equipment_name}</td>
                      <td className="px-3 py-2 font-semibold">{item.quantity}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="mt-8 rounded-xl bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900">Quick Actions</h3>

          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {quickActions.map((action) => (
              <button
                key={action.to}
                type="button"
                onClick={() => navigate(action.to)}
                className="rounded-lg border border-slate-200 p-4 text-left transition hover:border-slate-300 hover:bg-slate-50"
              >
                <p className="font-semibold text-slate-900">{action.label}</p>
                <p className="mt-1 text-sm text-slate-500">{action.description}</p>
              </button>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
