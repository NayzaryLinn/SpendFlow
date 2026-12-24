import { CategoryBadge, Icons, ReceiptButton, badgeColors, formatMMK } from '../utils/uiHelpers';

export default function EmployeeDashboard({
  claims,
  openNewClaimModal,
  handleDeleteClaim,
  handleViewReceipt,
  handleExportReport,
}) {
  return (
    <div className="bg-white/85 backdrop-blur-xl rounded-3xl border border-white shadow-sm overflow-hidden">
      <div className="px-5 sm:px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 font-bold text-base">
          <span className="w-9 h-9 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            {Icons.expenseHistory}
          </span>
          <span>My Expense History</span>
        </div>
        <button
          onClick={openNewClaimModal}
          className="inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-4 py-2 rounded-full shadow-sm transition shrink-0"
        >
          {Icons.plus}
          <span>New Claim</span>
        </button>
      </div>

      {/* Mobile Card List (Scrollable) */}
      <div className="md:hidden max-h-[460px] overflow-y-auto divide-y divide-slate-100">
        {claims.length ? (
          claims.map((c) => (
            <div key={c.id} className="p-4 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold text-slate-800 text-sm">{c.title}</p>
                  <div className="flex flex-wrap items-center gap-2 mt-1">
                    <CategoryBadge category={c.category} />
                    {c.hasReceipt && <ReceiptButton claim={c} onViewReceipt={handleViewReceipt} />}
                  </div>
                </div>
                <span className={`px-2.5 py-1 rounded-full text-[11px] font-semibold shrink-0 ${badgeColors[c.status]}`}>
                  {c.status}
                </span>
              </div>
              {c.managerRemark && (
                <p className="text-xs text-slate-500 bg-slate-50 px-3 py-1.5 rounded-2xl">
                  Remark: {c.managerRemark}
                </p>
              )}
              <div className="flex items-center justify-between pt-1">
                <span className="text-base font-bold text-indigo-600">{formatMMK(c.amount)}</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleExportReport(`claim-voucher/${c.id}`, `Voucher #${c.id}`)}
                    className="inline-flex items-center gap-1 text-xs text-indigo-600 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-full font-semibold transition"
                  >
                    {Icons.expenseHistory}
                    <span>Voucher</span>
                  </button>
                  {c.status === 'PENDING' ? (
                    <button
                      onClick={() => handleDeleteClaim(c.id)}
                      className="inline-flex items-center gap-1 text-xs text-rose-600 bg-rose-50 hover:bg-rose-100 px-3 py-1.5 rounded-full font-semibold transition"
                    >
                      {Icons.trash}
                      <span>Delete</span>
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                      {Icons.lock}
                      <span>Locked</span>
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="px-6 py-10 text-center text-slate-400 text-sm">No claims submitted yet.</div>
        )}
      </div>

      {/* Desktop Table (Scrollable + Sticky Header) */}
      <div className="hidden md:block max-h-[460px] overflow-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50/95 backdrop-blur-sm text-slate-500 text-xs uppercase sticky top-0 z-10 shadow-[0_1px_0_rgba(226,232,240,0.8)]">
            <tr>
              <th className="px-6 py-3.5">Title</th>
              <th className="px-6 py-3.5">Category</th>
              <th className="px-6 py-3.5">Amount</th>
              <th className="px-6 py-3.5">Receipt</th>
              <th className="px-6 py-3.5">Status</th>
              <th className="px-6 py-3.5">Remark</th>
              <th className="px-6 py-3.5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {claims.length ? (
              claims.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50/80">
                  <td className="px-6 py-3.5 font-medium">{c.title}</td>
                  <td className="px-6 py-3.5"><CategoryBadge category={c.category} /></td>
                  <td className="px-6 py-3.5 font-semibold whitespace-nowrap">{formatMMK(c.amount)}</td>
                  <td className="px-6 py-3.5"><ReceiptButton claim={c} onViewReceipt={handleViewReceipt} /></td>
                  <td className="px-6 py-3.5">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${badgeColors[c.status]}`}>
                      {c.status}
                    </span>
                  </td>
                  <td className="px-6 py-3.5 text-slate-500 text-xs">{c.managerRemark || '—'}</td>
                  <td className="px-6 py-3.5 text-right">
                    <div className="inline-flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => handleExportReport(`claim-voucher/${c.id}`, `Voucher #${c.id}`)}
                        className="inline-flex items-center gap-1 text-xs text-indigo-600 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-full font-semibold transition"
                      >
                        <span>Voucher PDF</span>
                      </button>
                      {c.status === 'PENDING' ? (
                        <button
                          onClick={() => handleDeleteClaim(c.id)}
                          className="inline-flex items-center gap-1 text-xs text-rose-600 hover:bg-rose-50 px-3 py-1.5 rounded-full font-semibold transition"
                        >
                          {Icons.trash}
                          <span>Delete</span>
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                          {Icons.lock}
                          <span>Locked</span>
                        </span>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="7" className="px-6 py-10 text-center text-slate-400">
                  No claims submitted yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}