import { BrandMark, Icons } from '../utils/uiHelpers';

export default function Sidebar({
  user,
  navItems,
  activeNav,
  setActiveNav,
  sidebarOpen,
  setSidebarOpen,
  sidebarCollapsed,
  setSidebarCollapsed,
}) {
  return (
    <>
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-slate-900/25 backdrop-blur-sm z-40 lg:hidden transition-opacity"
        />
      )}

      <aside
        className={`fixed inset-y-3 left-3 z-50 h-[calc(100vh-1.5rem)] bg-white/85 backdrop-blur-2xl rounded-3xl border border-white/95 shadow-[0_12px_40px_rgba(15,23,42,0.12)] lg:shadow-[0_8px_32px_rgba(15,23,42,0.07)] flex flex-col shrink-0 transition-all duration-300 ease-out lg:sticky lg:top-3 lg:ml-3 lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0 opacity-100' : '-translate-x-[calc(100%+1.5rem)] opacity-0 lg:opacity-100'
        } ${sidebarCollapsed ? 'lg:w-20' : 'w-72 sm:w-64'}`}
      >
        <div
          className={`border-b border-slate-200/60 shrink-0 ${
            sidebarCollapsed
              ? 'lg:py-3.5 lg:px-2 flex items-center justify-between px-4 h-16 lg:h-auto lg:flex-col lg:gap-2.5'
              : 'h-16 px-4 flex items-center justify-between'
          }`}
        >
          <div className={`flex items-center ${sidebarCollapsed ? 'lg:flex-col lg:gap-2.5 gap-3' : 'gap-3 min-w-0'}`}>
            <button
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="hidden lg:flex w-9 h-9 items-center justify-center rounded-full text-slate-600 hover:bg-slate-900/5 hover:text-indigo-600 transition shrink-0"
            >
              {Icons.menu}
            </button>

            <div className="flex items-center gap-2.5 min-w-0">
              <BrandMark size="w-9 h-9" />
              {!sidebarCollapsed && (
                <div className="truncate">
                  <div className="font-bold text-base tracking-tight text-slate-800 leading-none">
                    Spend<span className="text-indigo-600">Flow</span>
                  </div>
                  <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider mt-1">
                    {user.role.replace('_', ' ')}
                  </div>
                </div>
              )}
            </div>
          </div>

          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden w-8 h-8 flex items-center justify-center text-slate-400 hover:text-slate-700 rounded-full bg-slate-900/5 hover:bg-slate-900/10 transition"
            aria-label="Close sidebar"
          >
            {Icons.close}
          </button>
        </div>

        <div className="px-3 py-4 space-y-2 flex-1 overflow-y-auto overscroll-contain">
          {!sidebarCollapsed && (
            <p className="px-3.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
              Workspace
            </p>
          )}
          {navItems.map((item) => {
            const isActive = activeNav === item.id;
            return (
              <button
                key={item.id}
                title={sidebarCollapsed ? `${item.label}${typeof item.count === 'number' ? ` (${item.count})` : ''}` : ''}
                onClick={() => {
                  setActiveNav(item.id);
                  setSidebarOpen(false);
                }}
                className={`relative flex items-center rounded-full text-sm transition-all ${
                  sidebarCollapsed
                    ? 'lg:w-11 lg:h-11 lg:mx-auto lg:justify-center lg:px-0 w-full justify-between px-4 py-2.5'
                    : 'w-full justify-between px-4 py-2.5'
                } ${
                  isActive
                    ? 'bg-indigo-500/12 text-indigo-600 font-semibold shadow-[inset_0_0_0_1px_rgba(99,102,241,0.22)]'
                    : 'text-slate-600 font-medium hover:bg-slate-900/5 hover:text-slate-900'
                }`}
              >
                <div className={`flex items-center ${sidebarCollapsed ? 'lg:justify-center gap-3 lg:gap-0' : 'gap-3 min-w-0'}`}>
                  <span className={`shrink-0 ${isActive ? 'text-indigo-600' : 'text-slate-400'}`}>{item.icon}</span>
                  <span className={`truncate ${sidebarCollapsed ? 'lg:hidden' : ''}`}>{item.label}</span>
                </div>

                {typeof item.count === 'number' && !sidebarCollapsed && (
                  <span
                    className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full shrink-0 ${
                      isActive ? 'bg-indigo-600 text-white shadow-xs' : 'bg-slate-900/5 text-slate-500'
                    }`}
                  >
                    {item.count}
                  </span>
                )}

                {typeof item.count === 'number' && sidebarCollapsed && (
                  <span
                    className={`hidden lg:flex absolute -top-0.5 -right-0.5 min-w-[17px] h-[17px] px-1 items-center justify-center rounded-full text-[9px] font-bold ring-2 ring-white ${
                      isActive ? 'bg-indigo-600 text-white' : 'bg-slate-700 text-white'
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {!sidebarCollapsed && (
          <div className="p-3 border-t border-slate-200/60 shrink-0">
            <div className="px-4 py-2.5 rounded-full bg-slate-900/[0.03] flex items-center justify-between text-[11px]">
              <span className="text-slate-400 font-medium">Session</span>
              <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-600">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                Encrypted
              </span>
            </div>
          </div>
        )}
      </aside>
    </>
  );
}