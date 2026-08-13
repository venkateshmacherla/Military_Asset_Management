const DashboardFilters = ({ bases, equipmentTypes, filters, onChange, baseLocked }) => {
  return (
    <div className="mb-6 flex flex-wrap items-end gap-4 rounded-xl bg-white p-5 shadow-sm">
      <div>
        <label className="mb-1 block text-xs font-medium text-slate-500">Base</label>
        <select
          value={filters.baseId}
          disabled={baseLocked}
          onChange={(e) => onChange({ ...filters, baseId: e.target.value })}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:bg-slate-100"
        >
          <option value="">All Bases</option>
          {bases.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium text-slate-500">Equipment Type</label>
        <select
          value={filters.equipmentTypeId}
          onChange={(e) => onChange({ ...filters, equipmentTypeId: e.target.value })}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        >
          <option value="">All Types</option>
          {equipmentTypes.map((eq) => (
            <option key={eq.id} value={eq.id}>
              {eq.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium text-slate-500">Start Date</label>
        <input
          type="date"
          value={filters.startDate}
          onChange={(e) => onChange({ ...filters, startDate: e.target.value })}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium text-slate-500">End Date</label>
        <input
          type="date"
          value={filters.endDate}
          onChange={(e) => onChange({ ...filters, endDate: e.target.value })}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
      </div>
    </div>
  );
};

export default DashboardFilters;
