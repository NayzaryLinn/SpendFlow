import { useState } from 'react';
import { CategoryBadge, Icons, ReceiptButton, badgeColors, eventBadge, formatMMK } from '../utils/uiHelpers';
import CustomSelect from '../components/CustomSelect';

const ROLE_OPTIONS = [
  { value: 'EMPLOYEE', label: 'EMPLOYEE' },
  { value: 'MANAGER', label: 'MANAGER' },
];

export default function AdminDashboard({
  activeNav,
  claims,
  allClaims,
  usersList,
  auditLogs,
  claimStatusFilter,
  setClaimStatusFilter,
  claimSearch,
  setClaimSearch,
  logFilter,
  setLogFilter,
  logSearch,
  setLogSearch,
  handleMarkPaid,
  handleViewReceipt,
  handleExportReport,
  setRoleConfirm,
  setKickConfirm,
}) {
  const [periodFilter, setPeriodFilter] = useState('ALL');
  const [periodMenuOpen, setPeriodMenuOpen] = useState(false);
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [reportModalOpen, setReportModalOpen] = useState(false);

  if (activeNav === 'payouts') {
    return (
      <div className="bg-white/85 backdrop-blur-xl rounded-3xl border border-white shadow-sm overflow-hidden">
        <div className="px-5 sm:px-6 py-4 border-b border-slate-100 font-bold flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            {Icons.payouts}
          </span>
          <span>Ready for Disbursement</span>
        </div>

        {/* Mobile Card List (Scrollable) */}
        <div className="md:hidden max-h-[460px] overflow-y-auto divide-y divide-slate-100">
          {claims.length ? (
            claims.map((c) => (
              <div key={c.id} className="p-4 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-bold text-slate-800 text-sm">{c.employeeName}</p>
                    {c.employeeDepartment && (
                      <p className="text-[11px] text-indigo-600 font-medium">{c.employeeDepartment}</p>
                    )}
                    <p className="text-xs text-slate-500 mt-0.5">{c.title}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">Approved by: {c.approvedByName || '-'}</p>
                    {c.hasReceipt && (
                      <div className="mt-1.5">
                        <ReceiptButton claim={c} onViewReceipt={handleViewReceipt} />
                      </div>
                    )}
                  </div>
                  <span className="font-bold text-indigo-600 text-sm shrink-0">{formatMMK(c.amount)}</span>
                </div>
                <button
                  onClick={() => handleMarkPaid(c.id)}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white text-xs py-2.5 rounded-full font-semibold transition"
                >
                  Disburse & Mark Paid
                </button>
              </div>
            ))
          ) : (
            <div className="px-6 py-10 text-center text-slate-400 text-sm">No approved claims waiting for payment.</div>
          )}
        </div>

        {/* Desktop Table (Scrollable + Sticky Header) */}
        <div className="hidden md:block max-h-[460px] overflow-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50/95 backdrop-blur-sm text-slate-500 text-xs uppercase sticky top-0 z-10 shadow-[0_1px_0_rgba(226,232,240,0.8)]">
              <tr>
                <th className="px-6 py-3.5">Employee</th>
                <th className="px-6 py-3.5">Title</th>
                <th className="px-6 py-3.5">Receipt</th>
                <th className="px-6 py-3.5">Amount</th>
                <th className="px-6 py-3.5">Approved By</th>
                <th className="px-6 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {claims.length ? (
                claims.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/80">
                    <td className="px-6 py-3.5">
                      <div className="font-medium text-slate-800">{c.employeeName}</div>
                      {c.employeeDepartment && (
                        <div className="text-[11px] text-slate-400">{c.employeeDepartment}</div>
                      )}
                    </td>
                    <td className="px-6 py-3.5">{c.title}</td>
                    <td className="px-6 py-3.5"><ReceiptButton claim={c} onViewReceipt={handleViewReceipt} /></td>
                    <td className="px-6 py-3.5 font-bold whitespace-nowrap">{formatMMK(c.amount)}</td>
                    <td className="px-6 py-3.5 text-slate-500">{c.approvedByName || '-'}</td>
                    <td className="px-6 py-3.5 text-right">
                      <button
                        onClick={() => handleMarkPaid(c.id)}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs px-4 py-2 rounded-full font-semibold transition"
                      >
                        Disburse & Mark Paid
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="px-6 py-10 text-center text-slate-400">
                    No approved claims waiting for payment.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (activeNav === 'history') {
    const periodOptions = [
      { id: 'ALL', label: 'All Time' },
      { id: 'THIS_WEEK', label: 'This Week' },
      { id: 'THIS_MONTH', label: 'This Month' },
      { id: 'LAST_MONTH', label: 'Last Month' },
      { id: 'CUSTOM', label: 'Custom Date' },
    ];

    const periodLabels = {
      ALL: 'All Time',
      THIS_WEEK: 'This Week',
      THIS_MONTH: 'This Month',
      LAST_MONTH: 'Last Month',
      CUSTOM: 'Custom Range',
    };

    const formatIsoDate = (dateObj) => {
      const y = dateObj.getFullYear();
      const m = String(dateObj.getMonth() + 1).padStart(2, '0');
      const d = String(dateObj.getDate()).padStart(2, '0');
      return `${y}-${m}-${d}`;
    };

    const buildDateParams = (includeStatus = false) => {
      const params = new URLSearchParams();
      if (includeStatus && claimStatusFilter && claimStatusFilter !== 'ALL') {
        params.append('status', claimStatusFilter);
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

    const handleExportFilteredSummary = () => {
      handleExportReport(`claims-summary${buildDateParams(true)}`, 'Claims Summary PDF');
    };

    const handleExportFilteredCategory = () => {
      handleExportReport(`department-summary${buildDateParams(false)}`, 'Category Summary PDF');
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
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        return d >= startOfMonth && d <= now;
      }

      if (periodFilter === 'LAST_MONTH') {
        const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);
        return d >= startOfLastMonth && d <= endOfLastMonth;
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

    const periodClaims = allClaims.filter((c) => isWithinPeriod(c.createdAt));

    const filteredAllClaims = periodClaims
      .filter((c) => claimStatusFilter === 'ALL' || c.status === claimStatusFilter)
      .filter(
        (c) =>
          !claimSearch.trim() ||
          c.employeeName?.toLowerCase().includes(claimSearch.toLowerCase()) ||
          c.employeeDepartment?.toLowerCase().includes(claimSearch.toLowerCase()) ||
          c.title?.toLowerCase().includes(claimSearch.toLowerCase()) ||
          c.category?.toLowerCase().includes(claimSearch.toLowerCase())
      );

    // Core Totals
    const paidClaims = periodClaims.filter((c) => c.status === 'PAID');
    const totalPaidInPeriod = paidClaims.reduce((sum, c) => sum + Number(c.amount || 0), 0);
    const pipelineClaims = periodClaims.filter((c) => c.status === 'APPROVED' || c.status === 'PENDING');
    const totalUnpaidPipeline = pipelineClaims.reduce((sum, c) => sum + Number(c.amount || 0), 0);
    const filteredClaimsTotal = filteredAllClaims.reduce((sum, c) => sum + Number(c.amount || 0), 0);

    // Month-over-Month Comparison (shown when THIS_MONTH is selected)
    const now = new Date();
    const lastMonthPaid = allClaims
      .filter((c) => {
        if (c.status !== 'PAID' || !c.createdAt) return false;
        const d = new Date(c.createdAt);
        const start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const end = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);
        return d >= start && d <= end;
      })
      .reduce((sum, c) => sum + Number(c.amount || 0), 0);

    const momDiffPct =
      periodFilter === 'THIS_MONTH' && lastMonthPaid > 0
        ? Math.round(((totalPaidInPeriod - lastMonthPaid) / lastMonthPaid) * 100)
        : null;

    // Category Breakdown
    const categoryTotals = ['TRAVEL', 'MEALS', 'SUPPLIES']
      .map((cat) => {
        const sum = paidClaims
          .filter((c) => c.category === cat)
          .reduce((acc, c) => acc + Number(c.amount || 0), 0);
        const pct = totalPaidInPeriod > 0 ? Math.round((sum / totalPaidInPeriod) * 100) : 0;
        return { cat, sum, pct };
      })
      .sort((a, b) => b.sum - a.sum);

    const topCategory = categoryTotals[0]?.sum > 0 ? categoryTotals[0] : null;

    // Top 3 Spenders in Period
    const spenderMap = {};
    paidClaims.forEach((c) => {
      const name = c.employeeName || 'Unknown';
      spenderMap[name] = (spenderMap[name] || 0) + Number(c.amount || 0);
    });
    const topSpenders = Object.entries(spenderMap)
      .map(([name, total]) => ({
        name,
        total,
        pct: totalPaidInPeriod > 0 ? Math.round((total / totalPaidInPeriod) * 100) : 0,
      }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 3);

    const formatDateShort = (dt) => {
      if (!dt) return '—';
      return new Date(dt).toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
    };

    const handleExportCSV = () => {
      if (!filteredAllClaims.length) return;
      const headers = ['Claim ID', 'Date', 'Employee', 'Department', 'Title', 'Category', 'Amount (MMK)', 'Status', 'Reviewed By', 'Remark'];
      const rows = filteredAllClaims.map((c) => [
        c.id,
        c.createdAt ? c.createdAt.replace('T', ' ').substring(0, 16) : '',
        `"${(c.employeeName || '').replace(/"/g, '""')}"`,
        `"${(c.employeeDepartment || '').replace(/"/g, '""')}"`,
        `"${(c.title || '').replace(/"/g, '""')}"`,
        c.category,
        Number(c.amount || 0).toFixed(2),
        c.status,
        `"${(c.approvedByName || '').replace(/"/g, '""')}"`,
        `"${(c.managerRemark || '').replace(/"/g, '""')}"`,
      ]);

      const csvContent = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `SpendFlow_Report_${periodFilter}_${new Date().toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    };

    return (
      <div className="space-y-5">
        <style>{`
          @media print {
            @page {
              size: A4 portrait;
              margin: 12mm;
            }
            html, body {
              height: 100vh !important;
              overflow: hidden !important;
              background: white !important;
              margin: 0 !important;
              padding: 0 !important;
            }
            body * {
              visibility: hidden !important;
            }
            #spendflow-print-area, #spendflow-print-area * {
              visibility: visible !important;
            }
            #spendflow-print-area {
              position: fixed !important;
              top: 0 !important;
              left: 0 !important;
              width: 100% !important;
              max-width: 100% !important;
              margin: 0 !important;
              padding: 0 !important;
              background: white !important;
              box-shadow: none !important;
              border: none !important;
              border-radius: 0 !important;
            }
            .no-print {
              display: none !important;
            }
          }
        `}</style>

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
                      {periodOptions.map((opt) => {
                        const active = periodFilter === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => {
                              setPeriodFilter(opt.id);
                              setPeriodMenuOpen(false);
                            }}
                            className={`w-full flex items-center justify-between px-3.5 py-2 rounded-full text-xs font-semibold transition ${
                              active
                                ? 'bg-indigo-600 text-white shadow-xs'
                                : 'text-slate-600 hover:bg-slate-900/5 hover:text-slate-900'
                            }`}
                          >
                            <span>{opt.label}</span>
                            {active && (
                              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                              </svg>
                            )}
                          </button>
                        );
                      })}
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
              onClick={() => setReportModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold bg-slate-900 hover:bg-indigo-600 text-white shadow-sm transition"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
              </svg>
              <span>Report & Export</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white/85 backdrop-blur-xl rounded-3xl border border-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Total Disbursed ({periodLabels[periodFilter]})
                </p>
                {momDiffPct !== null && (
                  <span
                    className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                      momDiffPct <= 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                    }`}
                  >
                    {momDiffPct > 0 ? `↑ ${momDiffPct}%` : `↓ ${Math.abs(momDiffPct)}%`} vs last mo
                  </span>
                )}
              </div>
              <p className="text-2xl font-bold text-indigo-600 mt-1.5">{formatMMK(totalPaidInPeriod)}</p>
              <p className="text-xs text-slate-400 mt-1">{paidClaims.length} paid claims</p>
            </div>

            <div className="bg-white/85 backdrop-blur-xl rounded-3xl border border-white p-5 shadow-sm">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                In-Progress Pipeline
              </p>
              <p className="text-2xl font-bold text-slate-800 mt-1.5">{formatMMK(totalUnpaidPipeline)}</p>
              <p className="text-xs text-slate-400 mt-1">{pipelineClaims.length} pending or awaiting payout</p>
            </div>

            <div className="bg-white/85 backdrop-blur-xl rounded-3xl border border-white p-5 shadow-sm">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Top Spending Category
              </p>
              {topCategory ? (
                <>
                  <div className="flex items-center gap-2 mt-1.5">
                    <span className="text-xl font-bold text-slate-800">{topCategory.cat}</span>
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-600">
                      {topCategory.pct}% of spend
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">{formatMMK(topCategory.sum)} disbursed</p>
                </>
              ) : (
                <>
                  <p className="text-xl font-bold text-slate-400 mt-1.5">No Paid Spend</p>
                  <p className="text-xs text-slate-400 mt-1">Select another period to view</p>
                </>
              )}
            </div>
          </div>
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
                  onClick={() => setClaimStatusFilter(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition ${
                    claimStatusFilter === tab.id
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                      claimStatusFilter === tab.id ? 'bg-indigo-500 text-white' : 'bg-slate-200/80 text-slate-600'
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3">
              <span className="text-xs text-slate-500">
                Table Total: <strong className="text-indigo-600 font-bold">{formatMMK(filteredClaimsTotal)}</strong>
              </span>
              <input
                type="text"
                value={claimSearch}
                onChange={(e) => setClaimSearch(e.target.value)}
                placeholder="Search employee, dept or title..."
                className="px-3.5 py-1.5 rounded-full border border-slate-200 bg-white text-xs focus:ring-2 focus:ring-indigo-500 outline-none w-full sm:w-56"
              />
            </div>
          </div>

          <div className="md:hidden max-h-[450px] overflow-y-auto divide-y divide-slate-100">
            {filteredAllClaims.length ? (
              filteredAllClaims.map((c) => (
                <div key={c.id} className="p-4 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-mono text-slate-400">
                        #{c.id} • {formatDateShort(c.createdAt)}
                      </span>
                      <p className="font-bold text-slate-800 text-sm">{c.employeeName}</p>
                      {c.employeeDepartment && (
                        <p className="text-[11px] text-indigo-600 font-medium">{c.employeeDepartment}</p>
                      )}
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
                  {(c.approvedByName || c.managerRemark) && (
                    <p className="text-[11px] text-slate-400">
                      {c.approvedByName ? `Reviewed by ${c.approvedByName}` : ''} {c.managerRemark ? `• "${c.managerRemark}"` : ''}
                    </p>
                  )}
                </div>
              ))
            ) : (
              <div className="px-6 py-10 text-center text-slate-400 text-sm">No expense claims match your filter.</div>
            )}
          </div>

          <div className="hidden md:block max-h-[450px] overflow-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50/95 backdrop-blur-sm text-slate-500 text-xs uppercase sticky top-0 z-10 shadow-[0_1px_0_rgba(226,232,240,0.8)]">
                <tr>
                  <th className="px-6 py-3.5">ID & Date</th>
                  <th className="px-6 py-3.5">Employee</th>
                  <th className="px-6 py-3.5">Title & Category</th>
                  <th className="px-6 py-3.5">Receipt</th>
                  <th className="px-6 py-3.5">Amount</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5">Reviewed By</th>
                  <th className="px-6 py-3.5 text-right">PDF</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredAllClaims.length ? (
                  filteredAllClaims.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-50/80">
                      <td className="px-6 py-3.5 whitespace-nowrap">
                        <div className="font-mono text-xs text-slate-400">#{c.id}</div>
                        <div className="text-xs text-slate-500">{formatDateShort(c.createdAt)}</div>
                      </td>
                      <td className="px-6 py-3.5">
                        <div className="font-medium text-slate-800">{c.employeeName}</div>
                        {c.employeeDepartment && (
                          <div className="text-[11px] text-slate-400">{c.employeeDepartment}</div>
                        )}
                      </td>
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
                      <td className="px-6 py-3.5 text-slate-500 text-xs">{c.approvedByName || '—'}</td>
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
                      No expense claims match your filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {reportModalOpen && (
          <div
            id="spendflow-print-backdrop"
            onClick={() => setReportModalOpen(false)}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto"
          >
            <div
              id="spendflow-print-area"
              onClick={(e) => e.stopPropagation()}
              className="bg-white/95 backdrop-blur-2xl rounded-3xl border border-white max-w-2xl w-full p-6 sm:p-8 shadow-2xl space-y-6 my-auto"
            >
              <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600">
                    SpendFlow Financial Summary
                  </span>
                  <h3 className="text-xl font-bold text-slate-800 mt-0.5">
                    Expense Report — {periodLabels[periodFilter]}
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Generated on {new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                    {periodFilter === 'CUSTOM' && (customStart || customEnd)
                      ? ` • Range: ${customStart || 'Start'} to ${customEnd || 'Today'}`
                      : ''}
                  </p>
                </div>
                <button
                  onClick={() => setReportModalOpen(false)}
                  className="no-print w-8 h-8 flex items-center justify-center rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition"
                >
                  {Icons.close}
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-100">
                  <p className="text-[11px] font-semibold text-indigo-600 uppercase">Total Paid</p>
                  <p className="text-lg font-bold text-slate-800 mt-1">{formatMMK(totalPaidInPeriod)}</p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                  <p className="text-[11px] font-semibold text-slate-400 uppercase">Unpaid Pipeline</p>
                  <p className="text-lg font-bold text-slate-800 mt-1">{formatMMK(totalUnpaidPipeline)}</p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 col-span-2 sm:col-span-1">
                  <p className="text-[11px] font-semibold text-slate-400 uppercase">Paid Claims</p>
                  <p className="text-lg font-bold text-slate-800 mt-1">{paidClaims.length} items</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Spend by Category</h4>
                  <div className="space-y-2.5">
                    {categoryTotals.map((item) => (
                      <div key={item.cat} className="text-xs">
                        <div className="flex justify-between font-semibold text-slate-700 mb-1">
                          <span>{item.cat}</span>
                          <span>{formatMMK(item.sum)} ({item.pct}%)</span>
                        </div>
                        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-indigo-600 rounded-full"
                            style={{ width: `${item.pct}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Top Spenders (Paid)</h4>
                  {topSpenders.length ? (
                    <div className="space-y-2">
                      {topSpenders.map((sp, idx) => (
                        <div
                          key={sp.name}
                          className="flex items-center justify-between px-3.5 py-2 rounded-2xl bg-slate-50 text-xs"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="w-5 h-5 rounded-full bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center text-[10px] shrink-0">
                              {idx + 1}
                            </span>
                            <span className="font-semibold text-slate-700 truncate">{sp.name}</span>
                          </div>
                          <span className="font-bold text-slate-800 shrink-0 ml-2">{formatMMK(sp.total)}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400 py-4">No paid claims in this period.</p>
                  )}
                </div>
              </div>

              <div className="hidden print:grid grid-cols-2 gap-12 pt-10 text-xs text-slate-500">
                <div className="border-t border-slate-300 pt-2">Prepared By (Finance Admin)</div>
                <div className="border-t border-slate-300 pt-2">Approved By (Director / Head)</div>
              </div>

              <div className="no-print flex flex-wrap items-center justify-end gap-2.5 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setReportModalOpen(false)}
                  className="px-4 py-2 rounded-full text-xs font-semibold bg-slate-100 text-slate-600 hover:bg-slate-200 transition"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={handleExportFilteredSummary}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm transition"
                >
                  <span>Summary PDF</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportFilteredCategory}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-violet-600 hover:bg-violet-700 text-white shadow-sm transition"
                >
                  <span>Category PDF</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportCSV}
                  disabled={!filteredAllClaims.length}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white shadow-sm transition"
                >
                  <span>Export CSV</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (activeNav === 'users') {
    return (
      <div className="bg-white/85 backdrop-blur-xl rounded-3xl border border-white shadow-sm overflow-hidden">
        <div className="px-5 sm:px-6 py-4 border-b border-slate-100 font-bold flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            {Icons.users}
          </span>
          <span>Organization Staff & Role Permissions</span>
        </div>

        {/* Mobile Card List (Scrollable) */}
        <div className="md:hidden max-h-[460px] overflow-y-auto divide-y divide-slate-100">
          {usersList.map((u) => (
            <div key={u.id} className="p-4 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-bold text-slate-800 text-sm truncate">
                    {u.fullName} <span className="text-xs text-indigo-600 font-medium">({u.username})</span>
                  </p>
                  <p className="text-xs text-slate-400 truncate">{u.email}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{u.department}</p>
                </div>
                <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-slate-100 shrink-0">{u.role}</span>
              </div>
              <div className="flex items-center justify-between pt-1 gap-2">
                <span className="text-xs text-slate-400 font-medium">Action:</span>
                {u.role === 'FINANCE_ADMIN' ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 bg-slate-100 border border-slate-200 px-3 py-1.5 rounded-full">
                    {Icons.lock}
                    <span>Admin Only</span>
                  </span>
                ) : (
                  <div className="flex items-center gap-2">
                    <div className="w-36">
                      <CustomSelect
                        compact
                        options={ROLE_OPTIONS}
                        value={u.role}
                        onChange={(newRole) => {
                          if (newRole !== u.role) {
                            setRoleConfirm({
                              userId: u.id,
                              fullName: u.fullName,
                              username: u.username,
                              currentRole: u.role,
                              newRole,
                            });
                          }
                        }}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setKickConfirm(u)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 px-3 py-1.5 rounded-full transition shrink-0"
                    >
                      {Icons.trash}
                      <span>Kick</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Desktop Table (Scrollable + Sticky Header) */}
        <div className="hidden md:block max-h-[460px] overflow-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50/95 backdrop-blur-sm text-slate-500 text-xs uppercase sticky top-0 z-10 shadow-[0_1px_0_rgba(226,232,240,0.8)]">
              <tr>
                <th className="px-6 py-3.5">Staff Member</th>
                <th className="px-6 py-3.5">Email</th>
                <th className="px-6 py-3.5">Department / Team</th>
                <th className="px-6 py-3.5">Current Role</th>
                <th className="px-6 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {usersList.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50/80">
                  <td className="px-6 py-3.5 font-medium">{u.fullName} <span className="text-xs text-indigo-600">({u.username})</span></td>
                  <td className="px-6 py-3.5 text-slate-500 text-xs">{u.email}</td>
                  <td className="px-6 py-3.5 text-slate-500">{u.department}</td>
                  <td className="px-6 py-3.5"><span className="text-xs font-bold px-2.5 py-1 rounded-full bg-slate-100">{u.role}</span></td>
                  <td className="px-6 py-3.5 text-right">
                    {u.role === 'FINANCE_ADMIN' ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 bg-slate-100 border border-slate-200 px-3 py-1.5 rounded-full">
                        {Icons.lock}
                        <span>Admin Only</span>
                      </span>
                    ) : (
                      <div className="inline-flex items-center justify-end gap-2">
                        <div className="w-40 text-left">
                          <CustomSelect
                            compact
                            options={ROLE_OPTIONS}
                            value={u.role}
                            onChange={(newRole) => {
                              if (newRole !== u.role) {
                                setRoleConfirm({
                                  userId: u.id,
                                  fullName: u.fullName,
                                  username: u.username,
                                  currentRole: u.role,
                                  newRole,
                                });
                              }
                            }}
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => setKickConfirm(u)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 px-3 py-1.5 rounded-full transition shrink-0"
                        >
                          {Icons.trash}
                          <span>Kick</span>
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (activeNav === 'logs') {
    const loginLogs = auditLogs.filter((l) => l.action === 'USER_LOGIN' || l.action === 'USER_LOGOUT');
    const regLogs = auditLogs.filter((l) => l.action === 'USER_REGISTERED');
    const otherLogs = auditLogs.filter(
      (l) => l.action !== 'USER_LOGIN' && l.action !== 'USER_LOGOUT' && l.action !== 'USER_REGISTERED'
    );

    const filteredLogs = auditLogs
      .filter((l) => {
        if (logFilter === 'LOGIN') return l.action === 'USER_LOGIN' || l.action === 'USER_LOGOUT';
        if (logFilter === 'REGISTER') return l.action === 'USER_REGISTERED';
        if (logFilter === 'OTHER')
          return l.action !== 'USER_LOGIN' && l.action !== 'USER_LOGOUT' && l.action !== 'USER_REGISTERED';
        return true;
      })
      .filter(
        (l) =>
          !logSearch.trim() ||
          l.actorUsername?.toLowerCase().includes(logSearch.toLowerCase()) ||
          l.action?.toLowerCase().includes(logSearch.toLowerCase())
      );

    return (
      <div className="bg-white/85 backdrop-blur-xl rounded-3xl border border-white shadow-sm overflow-hidden">
        <div className="px-5 sm:px-6 py-4 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'ALL', label: 'All Events', count: auditLogs.length, icon: Icons.allLogs },
              { id: 'LOGIN', label: 'Logins & Logouts', count: loginLogs.length, icon: Icons.login },
              { id: 'REGISTER', label: 'Registrations', count: regLogs.length, icon: Icons.register },
              { id: 'OTHER', label: 'Claims & Roles', count: otherLogs.length, icon: Icons.claimsRoles },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setLogFilter(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition ${
                  logFilter === tab.id
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
                <span
                  className={`ml-0.5 px-1.5 py-0.2 rounded-full text-[10px] ${
                    logFilter === tab.id ? 'bg-indigo-500 text-white' : 'bg-slate-200/80 text-slate-600'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <input
              type="text"
              value={logSearch}
              onChange={(e) => setLogSearch(e.target.value)}
              placeholder="Search @username or event..."
              className="px-3.5 py-1.5 rounded-full border border-slate-200 bg-white text-xs focus:ring-2 focus:ring-indigo-500 outline-none w-full md:w-56"
            />
            <button
              type="button"
              onClick={() => {
                const labelMap = {
                  ALL: 'Audit Log PDF',
                  LOGIN: 'Login & Logout PDF',
                  REGISTER: 'Registrations PDF',
                  OTHER: 'Claims & Roles PDF',
                };
                handleExportReport(
                  `audit-logs?filter=${logFilter}`,
                  labelMap[logFilter] || 'Audit Log PDF'
                );
              }}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold bg-slate-900 hover:bg-indigo-600 text-white shadow-sm transition shrink-0"
            >
              <span>Export PDF</span>
            </button>
          </div>
        </div>

        <div className="md:hidden max-h-[450px] overflow-y-auto divide-y divide-slate-100">
          {filteredLogs.length ? (
            filteredLogs.map((l) => (
              <div key={l.id} className="p-4 space-y-1.5 font-mono text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-indigo-600">{l.actorUsername}</span>
                  <span className="text-[11px] text-slate-400">{l.timestamp?.replace('T', ' ').substring(0, 19)}</span>
                </div>
                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <span className={`px-2.5 py-0.5 rounded-full border text-[11px] font-semibold ${eventBadge(l.action)}`}>
                    {l.action}
                  </span>
                  {l.claimId && <span className="text-slate-400">Claim #{l.claimId}</span>}
                </div>
              </div>
            ))
          ) : (
            <div className="px-6 py-10 text-center text-slate-400 text-sm">No matching audit logs found.</div>
          )}
        </div>

        <div className="hidden md:block max-h-[450px] overflow-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50/95 backdrop-blur-sm text-slate-500 text-xs uppercase sticky top-0 z-10 shadow-[0_1px_0_rgba(226,232,240,0.8)]">
              <tr>
                <th className="px-6 py-3.5">Timestamp</th>
                <th className="px-6 py-3.5">Actor</th>
                <th className="px-6 py-3.5">Security Event</th>
                <th className="px-6 py-3.5">Claim ID</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono text-xs">
              {filteredLogs.length ? (
                filteredLogs.map((l) => (
                  <tr key={l.id} className="hover:bg-slate-50/80">
                    <td className="px-6 py-2.5 text-slate-400">{l.timestamp?.replace('T', ' ').substring(0, 19)}</td>
                    <td className="px-6 py-2.5 font-semibold text-indigo-600">{l.actorUsername}</td>
                    <td className="px-6 py-2.5">
                      <span className={`px-2.5 py-0.5 rounded-full border text-[11px] font-semibold ${eventBadge(l.action)}`}>
                        {l.action}
                      </span>
                    </td>
                    <td className="px-6 py-2.5 text-slate-400">{l.claimId || '—'}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="px-6 py-10 text-center text-slate-400 font-sans">
                    No matching audit logs found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return null;
}