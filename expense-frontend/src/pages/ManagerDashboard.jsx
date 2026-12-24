import { useState } from 'react';
import { CategoryBadge, Icons, ReceiptButton, badgeColors, formatMMK } from '../utils/uiHelpers';

export default function ManagerDashboard({
  activeNav,
  claims,
  departmentClaims = [],
  remarks,
  setRemarks,
  handleReviewClaim,
  handleViewReceipt,
  handleExportReport,
}) {
  const [periodFilter, setPeriodFilter] = useState('ALL');
  const [periodMenuOpen, setPeriodMenuOpen] = useState(false);
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [search, setSearch] = useState('');

  if (activeNav === 'history') {
    const periodOptions = [
      { id: 'ALL', label: 'All Time' },
      { id: 'THIS_WEEK', label: 'This Week' },
      { id: 'THIS_MONTH', label: 'This Month' },
      { id: 'LAST_MONTH', label: 'Last Month' },
      { id: 'CUSTOM', label: 'Custom Date' },
    ];

    const formatIsoDate = (dateObj) => {
      const y = dateObj.getFullYear();
      const m = String(dateObj.getMonth() + 1).padStart(2, '0');
      const d = String(dateObj.getDate()).padStart(2, '0');
      return `${y}-${m}-${d}`;
    };

    const getDateRangeParams = () => {
      const params = new URLSearchParams();
      if (statusFilter && statusFilter !== 'ALL') {
        params.append('status', statusFilter);
      }

      const now = new Date();
      if (periodFilter === 'THIS_WEEK') {
        const day = now.getDay();
        const diffToMonday = day === 0 ? -6 : 1 - day;
        const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() + diffToMonday);
        params.append('startDate', formatIsoDate(start));
        params.append('endDate', formatIsoDate(now));
      } else if (periodFilter === 'THIS_MONTH') {
        const start = new Date(now.getFullYear(), now.getMonth(), 1);
        params.append('startDate', formatIsoDate(start));
        params.append('endDate', formatIsoDate(now));
      } else if (periodFilter === 'LAST_MONTH') {
        const start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const end = new Date(now.getFullYear(), now.getMonth(), 0);
        params.append('startDate', formatIsoDate(start));
        params.append('endDate', formatIsoDate(end));
      } else if (periodFilter === 'CUSTOM') {
        if (customStart) params.append('startDate', customStart);
        if (customEnd) params.append('endDate', customEnd);
      }

      return params.toString() ? `?${params.toString()}` : '';
    };

    const isWithinPeriod = (createdAtStr) => {
      if (periodFilter === 'ALL') return true;
      if (!createdAtStr) return false;
      const d = new Date(createdAtStr);
      const now = new Date();

      if (periodFilter === 'THIS_WEEK') {
        const day = now.getDay();
        const diffToMonday = day === 0 ? -6 : 1 - day;
        const startOfWeek = new Date(now.getFullYear(), now.getMonth(), now.getDate() + diffToMonday);
        startOfWeek.setHours(0, 0, 0, 0);
        return d >= startOfWeek && d <= now;
      }
      if (periodFilter === 'THIS_MONTH') {
        return d >= new Date(now.getFullYear(), now.getMonth(), 1) && d <= now;
      }
      if (periodFilter === 'LAST_MONTH') {
        const start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const end = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);
        return d >= start && d <= end;
      }
      if (periodFilter === 'CUSTOM') {
        if (customStart) {
          const s = new Date(customStart);
          s.setHours(0, 0, 0, 0);
          if (d < s) return false;
        }
        if (customEnd) {
          const e = new Date(customEnd);
          e.setHours(23, 59, 59, 999);
          if (d > e) return false;
        }
        return true;
      }
      return true;
    };

    const periodClaims = departmentClaims.filter((c) => isWithinPeriod(c.createdAt));
    const filteredClaims = periodClaims
      .filter((c) => statusFilter === 'ALL' || c.status === statusFilter)
      .filter(
        (c) =>
          !search.trim() ||
          c.employeeName?.toLowerCase().includes(search.toLowerCase()) ||
          c.title?.toLowerCase().includes(search.toLowerCase()) ||
          c.category?.toLowerCase().includes(search.toLowerCase())
      );

    const filteredTotal = filteredClaims.reduce((sum, c) => sum + Number(c.amount || 0), 0);

    const formatDateShort = (dt) => {
      if (!dt) return '—';
      return new Date(dt).toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
    };

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <button
                type="button"
                onClick={() => setPeriodMenuOpen(!periodMenuOpen)}
                className="inline-flex items-center gap-2.5 bg-white/90 hover:bg-white backdrop-blur-xl border border-white shadow-sm rounded-full px-4 py-2 text-xs font-bold text-slate-700 transition"
              >
                <span>{periodOptions.find((o) => o.id === periodFilter)?.label}</span>
                <svg
                  className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${periodMenuOpen ? 'rotate-180' : ''}`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2.4"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                </svg>
              </button>

              {periodMenuOpen && (
                <>
                  <div onClick={() => setPeriodMenuOpen(false)} className="fixed inset-0 z-30" />
                  <div className="absolute left-0 mt-2 w-44 bg-white/95 backdrop-blur-2xl rounded-3xl shadow-xl border border-white p-1.5 z-40 space-y-0.5">
                    {periodOptions.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setPeriodFilter(opt.id);
                          setPeriodMenuOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-3.5 py-2 rounded-full text-xs font-semibold transition ${
                          periodFilter === opt.id
                            ? 'bg-indigo-600 text-white shadow-xs'
                            : 'text-slate-600 hover:bg-slate-900/5 hover:text-slate-900'
                        }`}
                      >
                        <span>{opt.label}</span>
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>

            {periodFilter === 'CUSTOM' && (
              <div className="flex items-center gap-2 bg-white/90 backdrop-blur-xl border border-white shadow-sm px-3.5 py-1.5 rounded-full text-xs">
                <input
                  type="date"
                  value={customStart}
                  onChange={(e) => setCustomStart(e.target.value)}
                  className="bg-transparent text-slate-700 font-medium outline-none"
                />
                <span className="text-slate-300">→</span>
                <input
                  type="date"
                  value={customEnd}
                  onChange={(e) => setCustomEnd(e.target.value)}
                  className="bg-transparent text-slate-700 font-medium outline-none"
                />
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => handleExportReport(`manager-summary${getDateRangeParams()}`, 'Team Claims PDF')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm transition"
          >
            <span>Export Team PDF</span>
          </button>
        </div>

        <div className="bg-white/85 backdrop-blur-xl rounded-3xl border border-white shadow-sm overflow-hidden">
          <div className="px-5 sm:px-6 py-4 border-b border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { id: 'ALL', label: 'All', count: periodClaims.length },
                { id: 'PAID', label: 'Paid', count: periodClaims.filter((c) => c.status === 'PAID').length },
                { id: 'APPROVED', label: 'Approved', count: periodClaims.filter((c) => c.status === 'APPROVED').length },
                { id: 'PENDING', label: 'Pending', count: periodClaims.filter((c) => c.status === 'PENDING').length },
                { id: 'REJECTED', label: 'Rejected', count: periodClaims.filter((c) => c.status === 'REJECTED').length },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setStatusFilter(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition ${
                    statusFilter === tab.id
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                      statusFilter === tab.id ? 'bg-indigo-500 text-white' : 'bg-slate-200/80 text-slate-600'
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3">
              <span className="text-xs text-slate-500">
                Total: <strong className="text-indigo-600 font-bold">{formatMMK(filteredTotal)}</strong>
              </span>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search employee or title..."
                className="px-3.5 py-1.5 rounded-full border border-slate-200 bg-white text-xs focus:ring-2 focus:ring-indigo-500 outline-none w-full sm:w-52"
              />
            </div>
          </div>

          <div className="md:hidden max-h-[460px] overflow-y-auto divide-y divide-slate-100">
            {filteredClaims.length ? (
              filteredClaims.map((c) => (
                <div key={c.id} className="p-4 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-mono text-slate-400">
                        #{c.id} • {formatDateShort(c.createdAt)}
                      </span>
                      <p className="font-bold text-slate-800 text-sm">{c.employeeName}</p>
                      <p className="text-xs text-slate-600">{c.title}</p>
                    </div>
                    <span className={`px-2.5 py-1 rounded-full text-[11px] font-semibold shrink-0 ${badgeColors[c.status]}`}>
                      {c.status}
                    </span>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <div className="flex items-center gap-2">
                      <CategoryBadge category={c.category} />
                      {c.hasReceipt && <ReceiptButton claim={c} onViewReceipt={handleViewReceipt} />}
                      <button
                        type="button"
                        onClick={() => handleExportReport(`claim-voucher/${c.id}`, `Voucher #${c.id}`)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 px-2.5 py-1 rounded-full transition"
                      >
                        <span>Voucher</span>
                      </button>
                    </div>
                    <span className="font-bold text-slate-800 text-sm">{formatMMK(c.amount)}</span>
                  </div>
                  {c.managerRemark && (
                    <p className="text-[11px] text-slate-400">Remark: "{c.managerRemark}"</p>
                  )}
                </div>
              ))
            ) : (
              <div className="px-6 py-10 text-center text-slate-400 text-sm">No team claims match your filter.</div>
            )}
          </div>

          <div className="hidden md:block max-h-[460px] overflow-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50/95 backdrop-blur-sm text-slate-500 text-xs uppercase sticky top-0 z-10 shadow-[0_1px_0_rgba(226,232,240,0.8)]">
                <tr>
                  <th className="px-6 py-3.5">ID & Date</th>
                  <th className="px-6 py-3.5">Employee</th>
                  <th className="px-6 py-3.5">Title & Category</th>
                  <th className="px-6 py-3.5">Receipt</th>
                  <th className="px-6 py-3.5">Amount</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5">Remark</th>
                  <th className="px-6 py-3.5 text-right">PDF</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredClaims.length ? (
                  filteredClaims.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-50/80">
                      <td className="px-6 py-3.5 whitespace-nowrap">
                        <div className="font-mono text-xs text-slate-400">#{c.id}</div>
                        <div className="text-xs text-slate-500">{formatDateShort(c.createdAt)}</div>
                      </td>
                      <td className="px-6 py-3.5 font-medium text-slate-800">{c.employeeName}</td>
                      <td className="px-6 py-3.5">
                        <div className="font-medium text-slate-800">{c.title}</div>
                        <div className="mt-1"><CategoryBadge category={c.category} /></div>
                      </td>
                      <td className="px-6 py-3.5"><ReceiptButton claim={c} onViewReceipt={handleViewReceipt} /></td>
                      <td className="px-6 py-3.5 font-bold text-slate-800 whitespace-nowrap">{formatMMK(c.amount)}</td>
                      <td className="px-6 py-3.5">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${badgeColors[c.status]}`}>
                          {c.status}
                        </span>
                      </td>
                      <td className="px-6 py-3.5 text-xs text-slate-500 max-w-[160px] truncate">{c.managerRemark || '—'}</td>
                      <td className="px-6 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => handleExportReport(`claim-voucher/${c.id}`, `Voucher #${c.id}`)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 px-3 py-1 rounded-full transition"
                        >
                          <span>Voucher</span>
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="8" className="px-6 py-10 text-center text-slate-400">
                      No team claims match your filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white/85 backdrop-blur-xl rounded-3xl border border-white shadow-sm overflow-hidden">
      <div className="px-5 sm:px-6 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            {Icons.pendingQueue}
          </span>
          <h3 className="font-bold text-base text-slate-800">Pending Approvals</h3>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 bg-slate-100 px-3 py-1 rounded-full self-start sm:self-auto">
          {Icons.lock}
          <span>Self-approval blocked</span>
        </span>
      </div>

      {/* Mobile Card List (Scrollable) */}
      <div className="md:hidden max-h-[460px] overflow-y-auto divide-y divide-slate-100">
        {claims.length ? (
          claims.map((c) => (
            <div key={c.id} className="p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-indigo-600">{c.employeeName}</p>
                  <p className="font-bold text-slate-800 text-sm mt-0.5">{c.title}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{c.category} • {c.description || 'No notes'}</p>
                  {c.hasReceipt && (
                    <div className="mt-1.5">
                      <ReceiptButton claim={c} onViewReceipt={handleViewReceipt} />
                    </div>
                  )}
                </div>
                <span className="font-bold text-indigo-600 text-sm shrink-0">{formatMMK(c.amount)}</span>
              </div>
              <input
                type="text"
                placeholder="Optional remark..."
                value={remarks[c.id] || ''}
                onChange={(e) => setRemarks({ ...remarks, [c.id]: e.target.value })}
                className="w-full px-3.5 py-2 rounded-2xl border border-slate-200 bg-white text-xs outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => handleReviewClaim(c.id, true)}
                  className="inline-flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs py-2 rounded-full font-semibold transition"
                >
                  {Icons.approve}
                  <span>Approve</span>
                </button>
                <button
                  onClick={() => handleReviewClaim(c.id, false)}
                  className="inline-flex items-center justify-center gap-1.5 bg-rose-600 hover:bg-rose-700 text-white text-xs py-2 rounded-full font-semibold transition"
                >
                  {Icons.reject}
                  <span>Reject</span>
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="px-6 py-10 text-center text-slate-400 text-sm">All caught up! No pending claims.</div>
        )}
      </div>

      {/* Desktop Table (Scrollable + Sticky Header) */}
      <div className="hidden md:block max-h-[460px] overflow-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50/95 backdrop-blur-sm text-slate-500 text-xs uppercase sticky top-0 z-10 shadow-[0_1px_0_rgba(226,232,240,0.8)]">
            <tr>
              <th className="px-6 py-3.5">Submitted By</th>
              <th className="px-6 py-3.5">Title & Notes</th>
              <th className="px-6 py-3.5">Receipt</th>
              <th className="px-6 py-3.5">Amount</th>
              <th className="px-6 py-3.5">Decision & Remark</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {claims.length ? (
              claims.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50/80">
                  <td className="px-6 py-4 font-medium">{c.employeeName}</td>
                  <td className="px-6 py-4">
                    <div className="font-semibold">{c.title}</div>
                    <div className="text-xs text-slate-400 mt-0.5 flex items-center gap-1.5">
                      <span>{c.category}</span>
                      <span>•</span>
                      <span>{c.description || 'No notes'}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4"><ReceiptButton claim={c} onViewReceipt={handleViewReceipt} /></td>
                  <td className="px-6 py-4 font-bold text-indigo-600 whitespace-nowrap">{formatMMK(c.amount)}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        placeholder="Optional remark..."
                        value={remarks[c.id] || ''}
                        onChange={(e) => setRemarks({ ...remarks, [c.id]: e.target.value })}
                        className="px-3 py-1.5 rounded-full border border-slate-200 bg-white text-xs w-40"
                      />
                      <button
                        onClick={() => handleReviewClaim(c.id, true)}
                        className="inline-flex items-center gap-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs px-3.5 py-1.5 rounded-full font-medium transition"
                      >
                        {Icons.approve}
                        <span>Approve</span>
                      </button>
                      <button
                        onClick={() => handleReviewClaim(c.id, false)}
                        className="inline-flex items-center gap-1 bg-rose-600 hover:bg-rose-700 text-white text-xs px-3.5 py-1.5 rounded-full font-medium transition"
                      >
                        {Icons.reject}
                        <span>Reject</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="px-6 py-10 text-center text-slate-400">
                  All caught up! No pending claims.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}