import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import Header from "../components/Header";
import DashboardFilters from "../components/DashboardFilters";
import NetMovementModal from "../components/NetMovementModal";
import { useAuth } from "../hooks/useAuth";
import { getAssetDashboard, getDashboardMetrics } from "../services/assetService";
import { getBases } from "../services/baseService";
import { getEquipmentTypes } from "../services/equipmentService";

const defaultFilters = () => {
  const end = new Date();
  const start = new Date();
  start.setDate(start.getDate() - 30);
  return {
    baseId: "",
    equipmentTypeId: "",
    startDate: start.toISOString().slice(0, 10),
    endDate: end.toISOString().slice(0, 10),
  };
};

const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [bases, setBases] = useState([]);
  const [equipmentTypes, setEquipmentTypes] = useState([]);
  const [filters, setFilters] = useState(defaultFilters);

  const [metrics, setMetrics] = useState(null);
  const [summary, setSummary] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const baseLocked = user?.role === "BASE_COMMANDER";

  // Reference data + the simple counts summary load once.
  useEffect(() => {
    const loadRefData = async () => {
      try {
        const [basesRes, equipmentRes, summaryRes] = await Promise.all([
          getBases(),
          getEquipmentTypes(),
          getAssetDashboard(),
        ]);

        setBases(basesRes?.data || []);
        setEquipmentTypes(equipmentRes?.data || []);
        setSummary(summaryRes?.data || null);

        // Base Commanders are locked to their own base.
        if (user?.role === "BASE_COMMANDER" && user?.baseId) {
          setFilters((prev) => ({ ...prev, baseId: String(user.baseId) }));
        }
      } catch (err) {
        setError(err?.response?.data?.message || "Failed to load dashboard reference data.");
      }
    };

    loadRefData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Balance metrics reload whenever filters change.
  const loadMetrics = useCallback(async () => {
    try {
      setLoading(true);
      const response = await getDashboardMetrics(filters);
      setMetrics(response?.data || null);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load dashboard metrics.");
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadMetrics();
  }, [loadMetrics]);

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
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-slate-900">Dashboard</h2>
          <p className="mt-1 text-sm text-slate-500">
            Opening, movement, and closing balances across the selected scope.
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <DashboardFilters
          bases={bases}
          equipmentTypes={equipmentTypes}
          filters={filters}
          onChange={setFilters}
          baseLocked={baseLocked}
        />

        {/* Balance formula cards - the core assignment requirement */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl bg-white p-6 shadow-sm border-l-4 border-slate-400">
            <p className="text-sm text-slate-500">Opening Balance</p>
            <p className="mt-2 text-3xl font-bold text-slate-900">
              {loading ? "···" : metrics?.openingBalance ?? 0}
            </p>
          </div>

          <button
            type="button"
            onClick={() => metrics && setShowModal(true)}
            className="rounded-xl bg-white p-6 text-left shadow-sm border-l-4 border-emerald-500 transition hover:bg-emerald-50"
          >
            <p className="text-sm text-slate-500">Net Movement (click for detail)</p>
            <p className="mt-2 text-3xl font-bold text-emerald-700">
              {loading ? "···" : metrics?.netMovement ?? 0}
            </p>
          </button>

          <div className="rounded-xl bg-white p-6 shadow-sm border-l-4 border-red-400">
            <p className="text-sm text-slate-500">Assigned / Expended</p>
            <p className="mt-2 text-3xl font-bold text-slate-900">
              {loading ? "···" : `${metrics?.assigned ?? 0} / ${metrics?.expended ?? 0}`}
            </p>
          </div>

          <div className="rounded-xl bg-white p-6 shadow-sm border-l-4 border-amber-500">
            <p className="text-sm text-slate-500">Closing Balance</p>
            <p className="mt-2 text-3xl font-bold text-amber-700">
              {loading ? "···" : metrics?.closingBalance ?? 0}
            </p>
          </div>
        </div>

        {/* Secondary counts (system-wide, unfiltered) */}
        {summary && (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl bg-white p-5 shadow-sm">
              <p className="text-xs text-slate-500">Total Bases</p>
              <p className="mt-1 text-xl font-semibold text-slate-900">{summary.totalBases}</p>
            </div>
            <div className="rounded-xl bg-white p-5 shadow-sm">
              <p className="text-xs text-slate-500">Equipment Types</p>
              <p className="mt-1 text-xl font-semibold text-slate-900">
                {summary.totalEquipmentTypes}
              </p>
            </div>
            <div className="rounded-xl bg-white p-5 shadow-sm">
              <p className="text-xs text-slate-500">Total Inventory (units)</p>
              <p className="mt-1 text-xl font-semibold text-slate-900">
                {summary.totalInventory}
              </p>
            </div>
            <div className="rounded-xl bg-white p-5 shadow-sm">
              <p className="text-xs text-slate-500">Total Transfers Logged</p>
              <p className="mt-1 text-xl font-semibold text-slate-900">
                {summary.totalTransfers}
              </p>
            </div>
          </div>
        )}

        {/* Low stock alert */}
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

        {/* Quick Actions */}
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

      {showModal && <NetMovementModal metrics={metrics} onClose={() => setShowModal(false)} />}
    </div>
  );
};

export default Dashboard;
