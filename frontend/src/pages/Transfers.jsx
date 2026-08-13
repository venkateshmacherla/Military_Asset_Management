import { useEffect, useState } from "react";

import Header from "../components/Header";
import { createTransfer, getTransfers } from "../services/transferService";
import { getBases } from "../services/baseService";
import { getEquipmentTypes } from "../services/equipmentService";

const Transfers = () => {
  const [transfers, setTransfers] = useState([]);
  const [bases, setBases] = useState([]);
  const [equipmentTypes, setEquipmentTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState({
    sourceBaseId: "",
    destinationBaseId: "",
    equipmentTypeId: "",
    quantity: "",
  });

  const loadTransfers = async () => {
    const response = await getTransfers();
    setTransfers(response?.data || []);
  };

  useEffect(() => {
    const loadAll = async () => {
      try {
        setLoading(true);

        const [transfersRes, basesRes, equipmentRes] = await Promise.all([
          getTransfers(),
          getBases(),
          getEquipmentTypes(),
        ]);

        setTransfers(transfersRes?.data || []);
        setBases(basesRes?.data || []);
        setEquipmentTypes(equipmentRes?.data || []);
      } catch (err) {
        setError(err?.response?.data?.message || "Failed to load transfers");
      } finally {
        setLoading(false);
      }
    };

    loadAll();
  }, []);

  const handleChange = (event) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (formData.sourceBaseId === formData.destinationBaseId) {
      setError("Source and destination bases must be different.");
      return;
    }

    try {
      setSaving(true);

      await createTransfer({
        sourceBaseId: Number(formData.sourceBaseId),
        destinationBaseId: Number(formData.destinationBaseId),
        equipmentTypeId: Number(formData.equipmentTypeId),
        quantity: Number(formData.quantity),
      });

      setSuccess("Transfer completed successfully.");

      setFormData({
        sourceBaseId: "",
        destinationBaseId: "",
        equipmentTypeId: "",
        quantity: "",
      });

      await loadTransfers();
    } catch (err) {
      setError(err?.response?.data?.message || "Transfer failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <Header />

      <main className="mx-auto max-w-7xl px-6 py-8">
        <h1 className="text-2xl font-bold text-slate-900">Transfers</h1>

        <p className="mt-1 mb-6 text-sm text-slate-500">
          Manage asset movement between military bases. Stock is validated
          against the source base's current inventory before the transfer
          is committed.
        </p>

        {error && (
          <div className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-4 rounded-lg bg-green-50 px-4 py-3 text-sm text-green-700">
            {success}
          </div>
        )}

        <div className="mb-6 rounded-xl bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-lg font-semibold">Create Transfer</h2>

          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 gap-4 md:grid-cols-4"
          >
            <select
              name="sourceBaseId"
              value={formData.sourceBaseId}
              onChange={handleChange}
              className="rounded-lg border border-slate-300 px-4 py-3"
            >
              <option value="">Source base</option>
              {bases.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>

            <select
              name="destinationBaseId"
              value={formData.destinationBaseId}
              onChange={handleChange}
              className="rounded-lg border border-slate-300 px-4 py-3"
            >
              <option value="">Destination base</option>
              {bases
                .filter((b) => String(b.id) !== formData.sourceBaseId)
                .map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
            </select>

            <select
              name="equipmentTypeId"
              value={formData.equipmentTypeId}
              onChange={handleChange}
              className="rounded-lg border border-slate-300 px-4 py-3"
            >
              <option value="">Equipment type</option>
              {equipmentTypes.map((eq) => (
                <option key={eq.id} value={eq.id}>
                  {eq.name}
                </option>
              ))}
            </select>

            <input
              name="quantity"
              type="number"
              min="1"
              placeholder="Quantity"
              value={formData.quantity}
              onChange={handleChange}
              className="rounded-lg border border-slate-300 px-4 py-3"
            />

            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-slate-900 px-6 py-3 font-semibold text-white hover:bg-slate-800 disabled:opacity-60 md:col-span-4"
            >
              {saving ? "Processing..." : "Create Transfer"}
            </button>
          </form>
        </div>

        <div className="rounded-xl bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-lg font-semibold">Transfer History</h2>

          {loading ? (
            <p className="text-sm text-slate-500">Loading transfers...</p>
          ) : transfers.length === 0 ? (
            <p className="text-sm text-slate-500">No transfers recorded yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="px-4 py-3">ID</th>
                    <th className="px-4 py-3">From</th>
                    <th className="px-4 py-3">To</th>
                    <th className="px-4 py-3">Equipment</th>
                    <th className="px-4 py-3">Quantity</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>

                <tbody>
                  {transfers.map((transfer) => (
                    <tr key={transfer.id} className="border-b border-slate-100">
                      <td className="px-4 py-3">{transfer.id}</td>

                      <td className="px-4 py-3">{transfer.source_base}</td>

                      <td className="px-4 py-3">{transfer.destination_base}</td>

                      <td className="px-4 py-3">{transfer.equipment_name}</td>

                      <td className="px-4 py-3 font-semibold">
                        {transfer.quantity}
                      </td>

                      <td className="px-4 py-3">{transfer.status}</td>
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

export default Transfers;
