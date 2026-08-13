import { useEffect, useState } from "react";

import Header from "../components/Header";
import { getAssignments, createAssignment } from "../services/assignmentService";
import { getBases } from "../services/baseService";
import { getEquipmentTypes } from "../services/equipmentService";

const Assignments = () => {
  const [assignments, setAssignments] = useState([]);
  const [bases, setBases] = useState([]);
  const [equipmentTypes, setEquipmentTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState({
    baseId: "",
    equipmentTypeId: "",
    quantity: "",
    assignedTo: "",
  });

  const loadAssignments = async () => {
    const response = await getAssignments();
    setAssignments(response?.data || []);
  };

  useEffect(() => {
    const loadAll = async () => {
      try {
        setLoading(true);

        const [assignmentsRes, basesRes, equipmentRes] = await Promise.all([
          getAssignments(),
          getBases(),
          getEquipmentTypes(),
        ]);

        setAssignments(assignmentsRes?.data || []);
        setBases(basesRes?.data || []);
        setEquipmentTypes(equipmentRes?.data || []);
      } catch (err) {
        setError(err?.response?.data?.message || "Failed to load assignments.");
      } finally {
        setLoading(false);
      }
    };

    loadAll();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (
      !formData.baseId ||
      !formData.equipmentTypeId ||
      !formData.quantity ||
      !formData.assignedTo
    ) {
      setError("Base, equipment type, quantity and personnel name are required.");
      return;
    }

    try {
      setSaving(true);

      await createAssignment({
        baseId: Number(formData.baseId),
        equipmentTypeId: Number(formData.equipmentTypeId),
        quantity: Number(formData.quantity),
        assignedTo: formData.assignedTo,
      });

      setSuccess("Equipment assigned successfully.");

      setFormData({ baseId: "", equipmentTypeId: "", quantity: "", assignedTo: "" });

      await loadAssignments();
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to create assignment.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <Header />

      <main className="mx-auto max-w-7xl px-6 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">Assignments</h1>
          <p className="mt-1 text-sm text-slate-500">
            Assign equipment to personnel. Assigning deducts from base inventory.
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-4 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
            {success}
          </div>
        )}

        <div className="mb-6 rounded-xl bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-lg font-semibold text-slate-900">New Assignment</h2>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 md:grid-cols-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">Base</label>
              <select
                name="baseId"
                value={formData.baseId}
                onChange={handleChange}
                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-slate-900"
              >
                <option value="">Select base</option>
                {bases.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Equipment Type
              </label>
              <select
                name="equipmentTypeId"
                value={formData.equipmentTypeId}
                onChange={handleChange}
                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-slate-900"
              >
                <option value="">Select equipment</option>
                {equipmentTypes.map((eq) => (
                  <option key={eq.id} value={eq.id}>
                    {eq.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">Quantity</label>
              <input
                name="quantity"
                type="number"
                min="1"
                value={formData.quantity}
                onChange={handleChange}
                placeholder="1"
                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-slate-900"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Assigned To
              </label>
              <input
                name="assignedTo"
                type="text"
                value={formData.assignedTo}
                onChange={handleChange}
                placeholder="Personnel name"
                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-slate-900"
              />
            </div>

            <div className="md:col-span-4">
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-slate-900 px-6 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
              >
                {saving ? "Saving..." : "Assign Equipment"}
              </button>
            </div>
          </form>
        </div>

        <div className="rounded-xl bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-lg font-semibold text-slate-900">Assignment History</h2>

          {loading ? (
            <p className="text-sm text-slate-500">Loading assignments...</p>
          ) : assignments.length === 0 ? (
            <p className="text-sm text-slate-500">No assignments found.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="px-4 py-3">ID</th>
                    <th className="px-4 py-3">Base</th>
                    <th className="px-4 py-3">Equipment</th>
                    <th className="px-4 py-3">Quantity</th>
                    <th className="px-4 py-3">Assigned To</th>
                    <th className="px-4 py-3">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {assignments.map((a) => (
                    <tr key={a.id} className="border-b border-slate-100">
                      <td className="px-4 py-3">{a.id}</td>
                      <td className="px-4 py-3">{a.base_name}</td>
                      <td className="px-4 py-3">{a.equipment_name}</td>
                      <td className="px-4 py-3 font-semibold">{a.quantity}</td>
                      <td className="px-4 py-3">{a.assigned_to}</td>
                      <td className="px-4 py-3">
                        {a.created_at ? new Date(a.created_at).toLocaleDateString() : "-"}
                      </td>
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

export default Assignments;
