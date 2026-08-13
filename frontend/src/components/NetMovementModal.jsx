const NetMovementModal = ({ metrics, onClose }) => {
  if (!metrics) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="mb-4 text-lg font-bold text-slate-900">
          Net Movement Breakdown
        </h2>

        <div className="space-y-3">
          <div className="flex justify-between text-sm">
            <span className="text-slate-600">Purchases (+)</span>
            <span className="font-semibold text-green-600">+{metrics.purchases}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-slate-600">Transfers In (+)</span>
            <span className="font-semibold text-green-600">+{metrics.transfersIn}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-slate-600">Transfers Out (−)</span>
            <span className="font-semibold text-red-600">−{metrics.transfersOut}</span>
          </div>

          <hr className="border-slate-200" />

          <div className="flex justify-between font-bold text-slate-900">
            <span>Total Net Movement</span>
            <span>{metrics.netMovement}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-6 w-full rounded-lg bg-slate-900 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
        >
          Close
        </button>
      </div>
    </div>
  );
};

export default NetMovementModal;
