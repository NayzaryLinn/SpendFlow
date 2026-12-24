import { Icons, getAvatarColor, getInitials } from '../utils/uiHelpers';

export default function Header({
  user,
  currentPageTitle,
  setSidebarOpen,
  profileMenuOpen,
  setProfileMenuOpen,
  openAccountSettings,
  setLogoutConfirm,
}) {
  const roleBadgeClass =
    user.role === 'MANAGER'
      ? 'bg-sky-500/10 text-sky-600'
      : user.role === 'FINANCE_ADMIN'
      ? 'bg-slate-900/10 text-slate-800'
      : 'bg-indigo-500/10 text-indigo-600';

  return (
    <div className="sticky top-0 z-30 pt-3 px-4 sm:px-6 lg:px-8">
      <header className="max-w-6xl mx-auto h-16 bg-white/80 backdrop-blur-2xl rounded-3xl border border-white/95 shadow-[0_8px_28px_rgba(15,23,42,0.06)] px-4 sm:px-6 flex items-center justify-between">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden w-9 h-9 flex items-center justify-center rounded-full bg-slate-900/5 text-slate-600 hover:bg-slate-900/10 transition shrink-0"
            aria-label="Open menu"
          >
            {Icons.menu}
          </button>
          <div className="min-w-0">
            <h1 className="text-base sm:text-lg font-bold text-slate-800 leading-tight truncate">{currentPageTitle}</h1>
            <p className="text-[11px] text-slate-400 truncate hidden sm:block">
              {user.department || 'Workspace'} • Spring Security RBAC
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3.5 relative shrink-0">
          <div className="flex items-center gap-1.5 sm:gap-2 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-full backdrop-blur-md">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-[11px] sm:text-xs font-semibold text-emerald-700">
              <span className="sm:hidden">JWT</span>
              <span className="hidden sm:inline">JWT Active</span>
            </span>
          </div>

          <button
            onClick={() => setProfileMenuOpen(!profileMenuOpen)}
            title="Account & Security"
            className="group flex items-center gap-2 p-1 rounded-full hover:bg-slate-900/5 transition focus:outline-none"
          >
            <div className={`w-9 h-9 rounded-full bg-gradient-to-br ${getAvatarColor(user.role)} text-white flex items-center justify-center font-bold text-xs shadow-sm ring-2 ring-white group-hover:ring-slate-300 transition`}>
              {getInitials(user.fullName)}
            </div>
          </button>

          {profileMenuOpen && (
            <>
              <div onClick={() => setProfileMenuOpen(false)} className="fixed inset-0 z-40" />
              <div className="absolute right-0 top-13 w-72 max-w-[calc(100vw-2rem)] bg-white/95 backdrop-blur-2xl rounded-3xl shadow-2xl border border-white z-50 overflow-hidden">
                <div className="p-4 bg-slate-900/[0.02] border-b border-slate-200/60 flex items-center gap-3">
                  <div className={`w-11 h-11 rounded-full bg-gradient-to-br ${getAvatarColor(user.role)} text-white flex items-center justify-center font-bold text-sm shadow shrink-0`}>
                    {getInitials(user.fullName)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-slate-800 truncate">{user.fullName}</p>
                    <p className="text-xs text-indigo-600 font-medium truncate">{user.username}</p>
                    <p className="text-[11px] text-slate-400 truncate">{user.email}</p>
                  </div>
                </div>

                <div className="px-4 py-2.5 border-b border-slate-200/60 flex items-center justify-between text-xs">
                  <span className="text-slate-400">Role</span>
                  <span className={`font-bold px-2.5 py-0.5 rounded-full ${roleBadgeClass}`}>
                    {user.role}
                  </span>
                </div>

                <div className="p-2 space-y-1">
                  <button
                    onClick={() => openAccountSettings('profile')}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-full text-xs font-semibold text-slate-700 hover:bg-slate-900/5 transition"
                  >
                    <span className="text-slate-500">{Icons.edit}</span>
                    <span>Edit Profile</span>
                  </button>
                  <button
                    onClick={() => openAccountSettings('username')}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-full text-xs font-semibold text-slate-700 hover:bg-slate-900/5 transition"
                  >
                    <span className="text-indigo-500">{Icons.atSign}</span>
                    <span>Change Username</span>
                  </button>
                  <button
                    onClick={() => openAccountSettings('password')}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-full text-xs font-semibold text-slate-700 hover:bg-slate-900/5 transition"
                  >
                    <span className="text-amber-500">{Icons.key}</span>
                    <span>Change Password</span>
                  </button>
                  <div className="border-t border-slate-100 my-1"></div>
                  <button
                    onClick={() => {
                      setProfileMenuOpen(false);
                      setLogoutConfirm(true);
                    }}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-full text-xs font-semibold text-rose-600 hover:bg-rose-500/10 transition"
                  >
                    <span>{Icons.logout}</span>
                    <span>Log out</span>
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </header>
    </div>
  );
}