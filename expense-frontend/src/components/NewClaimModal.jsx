import { useEffect } from 'react';
import { Icons, Spinner } from '../utils/uiHelpers';

const CATEGORIES = [
  { value: 'TRAVEL', label: 'Travel' },
  { value: 'MEALS', label: 'Meals' },
  { value: 'SUPPLIES', label: 'Supplies' },
];

export default function NewClaimModal({
  open,
  onClose,
  submittingClaim,
  newClaim,
  setNewClaim,
  receiptFile,
  setReceiptFile,
  onSubmit,
}) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e) => {
      if (e.key === 'Escape' && !submittingClaim) onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, submittingClaim, onClose]);

  if (!open) return null;

  return (
    <div
      onClick={() => !submittingClaim && onClose()}
      className="fixed inset-0 bg-slate-900/35 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white/95 backdrop-blur-2xl rounded-3xl border border-white max-w-lg w-full p-6 sm:p-7 shadow-2xl space-y-5 my-auto"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
              {Icons.newClaim}
            </span>
            <div>
              <h3 className="font-bold text-base text-slate-800 leading-tight">Send New Expense Claim</h3>
              <p className="text-xs text-slate-400 mt-0.5">Fill in details & attach receipt for Manager review</p>
            </div>
          </div>
          <button
            type="button"
            disabled={submittingClaim}
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition disabled:opacity-50"
            aria-label="Close modal"
          >
            {Icons.close}
          </button>
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1 ml-1">Expense Title</label>
            <input
              type="text"
              required
              autoFocus
              disabled={submittingClaim}
              value={newClaim.title}
              onChange={(e) => setNewClaim({ ...newClaim, title: e.target.value })}
              placeholder="Enter a short title for your expense claim"
              className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 bg-white text-sm outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-60"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-end">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5 ml-1">Category</label>
              <div className="grid grid-cols-3 gap-1 p-1 rounded-full bg-slate-100/90 border border-slate-200/70">
                {CATEGORIES.map((cat) => {
                  const isActive = newClaim.category === cat.value;
                  return (
                    <button
                      key={cat.value}
                      type="button"
                      disabled={submittingClaim}
                      onClick={() => setNewClaim({ ...newClaim, category: cat.value })}
                      className={`py-2 px-2 rounded-full text-xs font-semibold transition-all disabled:opacity-60 ${
                        isActive
                          ? 'bg-indigo-600 text-white shadow-sm'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-white/70'
                      }`}
                    >
                      {cat.label}
                    </button>
                  );
                })}
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5 ml-1">Amount (MMK)</label>
              <input
                type="number"
                step="1"
                min="1"
                required
                disabled={submittingClaim}
                value={newClaim.amount}
                onChange={(e) => setNewClaim({ ...newClaim, amount: e.target.value })}
                placeholder="Enter amount in MMK"
                className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 bg-white text-sm outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-60 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1 ml-1">Notes / Description</label>
            <textarea
              rows="2"
              disabled={submittingClaim}
              value={newClaim.description}
              onChange={(e) => setNewClaim({ ...newClaim, description: e.target.value })}
              placeholder="Enter any additional details or notes for your expense claim (optional)"
              className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 bg-white text-sm outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-60"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1 ml-1">
              Receipt Attachment <span className="font-normal text-slate-400">(JPG, PNG, WEBP, PDF • Max 5MB)</span>
            </label>
            <input
              type="file"
              disabled={submittingClaim}
              accept="image/jpeg,image/png,image/webp,application/pdf"
              onChange={(e) => setReceiptFile(e.target.files?.[0] || null)}
              className="w-full px-3.5 py-2 rounded-2xl border border-slate-200 bg-white text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3.5 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-600 hover:file:bg-indigo-100 disabled:opacity-60"
            />
            {receiptFile && (
              <div className="flex items-center justify-between text-[11px] text-emerald-600 font-medium mt-1.5 px-1">
                <span className="truncate pr-2">✓ Selected: {receiptFile.name}</span>
                <button
                  type="button"
                  disabled={submittingClaim}
                  onClick={() => setReceiptFile(null)}
                  className="text-rose-500 hover:underline font-semibold shrink-0"
                >
                  Remove
                </button>
              </div>
            )}
          </div>

          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              disabled={submittingClaim}
              onClick={() => {
                setReceiptFile(null);
                onClose();
              }}
              className="px-5 py-2.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-600 hover:bg-slate-200 transition disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submittingClaim}
              className="inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-semibold py-2.5 px-6 rounded-full text-xs shadow-sm transition"
            >
              {submittingClaim ? (
                <>
                  <Spinner />
                  <span>Sending...</span>
                </>
              ) : (
                <>
                  {Icons.send}
                  <span>Send for Approval</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}