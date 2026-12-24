import { useEffect } from 'react';
import { EyeIcon, PW_SHORT_LABELS, getCooldownStatus, getInitials, getPwRules } from '../utils/uiHelpers';

export default function AccountSettingsModal({
  open,
  onClose,
  user,
  accountTab,
  setAccountTab,
  profileForm,
  setProfileForm,
  handleUpdateProfile,
  usernameForm,
  setUsernameForm,
  handleUpdateUsername,
  pwChangeForm,
  setPwChangeForm,
  handleUpdatePassword,
  showChangePw,
  setShowChangePw,
}) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open || !user) return null;

  const usernameStatus = getCooldownStatus(user.lastUsernameChangedAt, 7);
  const passwordStatus = getCooldownStatus(user.lastPasswordChangedAt, 60);

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 bg-slate-900/35 backdrop-blur-md z-50 flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white/95 backdrop-blur-2xl rounded-3xl border border-white max-w-md w-full p-6 shadow-2xl space-y-5"
      >
        <div className="flex justify-between items-start">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-white flex items-center justify-center font-bold text-lg shadow">
              {getInitials(user.fullName)}
            </div>
            <div>
              <h3 className="font-bold text-slate-800 text-base leading-tight">Account & Security</h3>
              <p className="text-xs text-indigo-600 font-medium">{user.username}</p>
              <p className="text-xs text-slate-400">{user.email}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 text-xl leading-none transition"
            aria-label="Close modal"
          >
            &times;
          </button>
        </div>

        <div className="grid grid-cols-3 bg-slate-900/5 p-1 rounded-full text-xs font-semibold">
          {['profile', 'username', 'password'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setAccountTab(tab)}
              className={`py-2 rounded-full capitalize transition ${
                accountTab === tab ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {accountTab === 'profile' && (
          <form onSubmit={handleUpdateProfile} className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1 ml-1">Full Name</label>
              <input
                type="text"
                required
                value={profileForm.fullName}
                onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
                placeholder="Enter your full name"
                className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1 ml-1">
                  Department / Team <span className="text-[10px] font-normal text-slate-400">(Admin managed)</span>
                </label>
                <input
                  type="text"
                  disabled
                  value={profileForm.department}
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 bg-slate-100 text-slate-500 text-sm cursor-not-allowed outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1 ml-1">Job Title</label>
                <input
                  type="text"
                  value={profileForm.jobTitle}
                  onChange={(e) => setProfileForm({ ...profileForm, jobTitle: e.target.value })}
                  placeholder="Enter job title"
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-full text-xs font-semibold bg-slate-100 text-slate-600 hover:bg-slate-200 transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-full text-xs bg-indigo-600 text-white font-semibold hover:bg-indigo-700 transition"
              >
                Save Profile
              </button>
            </div>
          </form>
        )}

        {accountTab === 'username' && (
          <form onSubmit={handleUpdateUsername} className="space-y-3.5">
            <div
              className={`px-4 py-3 rounded-2xl text-xs border ${
                usernameStatus.locked
                  ? 'bg-amber-50 border-amber-200 text-amber-800'
                  : 'bg-indigo-50/70 border-indigo-200/70 text-indigo-800'
              }`}
            >
              <p className="font-bold">7-Day Username Policy</p>
              <p className="mt-0.5 text-[11px]">{usernameStatus.label}</p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1 ml-1">New Username</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 text-sm font-semibold pointer-events-none">
                  @
                </span>
                <input
                  type="text"
                  required
                  disabled={usernameStatus.locked}
                  value={usernameForm.replace(/^@+/, '')}
                  onChange={(e) => setUsernameForm(e.target.value.replace(/^@+/, ''))}
                  placeholder="new_username"
                  className="w-full pl-7 pr-4 py-2.5 rounded-2xl border border-slate-200 text-sm outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-slate-100 disabled:text-slate-400"
                />
              </div>
              <p className="text-[11px] text-slate-400 mt-1 ml-1">Use 3–25 lowercase letters, numbers, or underscores.</p>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-full text-xs font-semibold bg-slate-100 text-slate-600 hover:bg-slate-200 transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={usernameStatus.locked}
                className="px-5 py-2 rounded-full text-xs bg-indigo-600 disabled:opacity-50 text-white font-semibold hover:bg-indigo-700 transition"
              >
                Update Username
              </button>
            </div>
          </form>
        )}

        {accountTab === 'password' && (
          <form onSubmit={handleUpdatePassword} className="space-y-3">
            <div
              className={`px-4 py-3 rounded-2xl text-xs border ${
                passwordStatus.locked
                  ? 'bg-amber-50 border-amber-200 text-amber-800'
                  : 'bg-emerald-50/70 border-emerald-200/70 text-emerald-800'
              }`}
            >
              <p className="font-bold">60-Day Password Security Policy</p>
              <p className="mt-0.5 text-[11px]">{passwordStatus.label}</p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1 ml-1">Current Password</label>
              <div className="relative">
                <input
                  type={showChangePw?.old ? 'text' : 'password'}
                  required
                  disabled={passwordStatus.locked}
                  value={pwChangeForm.oldPassword}
                  onChange={(e) => setPwChangeForm({ ...pwChangeForm, oldPassword: e.target.value })}
                  placeholder="Enter current password"
                  className="w-full px-4 py-2.5 pr-10 rounded-2xl border border-slate-200 text-sm outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-slate-100"
                />
                <button
                  type="button"
                  onClick={() => setShowChangePw({ ...showChangePw, old: !showChangePw?.old })}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600"
                >
                  <EyeIcon visible={showChangePw?.old} />
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1 ml-1">New Password</label>
              <div className="relative">
                <input
                  type={showChangePw?.new ? 'text' : 'password'}
                  required
                  disabled={passwordStatus.locked}
                  value={pwChangeForm.newPassword}
                  onChange={(e) => setPwChangeForm({ ...pwChangeForm, newPassword: e.target.value })}
                  placeholder="Enter new password"
                  className="w-full px-4 py-2.5 pr-10 rounded-2xl border border-slate-200 text-sm outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-slate-100"
                />
                <button
                  type="button"
                  onClick={() => setShowChangePw({ ...showChangePw, new: !showChangePw?.new })}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600"
                >
                  <EyeIcon visible={showChangePw?.new} />
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1 ml-1">Confirm New Password</label>
              <div className="relative">
                <input
                  type={showChangePw?.confirm ? 'text' : 'password'}
                  required
                  disabled={passwordStatus.locked}
                  value={pwChangeForm.confirmPassword}
                  onChange={(e) => setPwChangeForm({ ...pwChangeForm, confirmPassword: e.target.value })}
                  placeholder="Confirm new password"
                  className="w-full px-4 py-2.5 pr-10 rounded-2xl border border-slate-200 text-sm outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-slate-100"
                />
                <button
                  type="button"
                  onClick={() => setShowChangePw({ ...showChangePw, confirm: !showChangePw?.confirm })}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600"
                >
                  <EyeIcon visible={showChangePw?.confirm} />
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between gap-1.5 pt-0.5">
              {getPwRules(pwChangeForm.newPassword).map((r, i) => (
                <span
                  key={i}
                  className={`flex-1 inline-flex items-center justify-center gap-1 px-2 py-1 rounded-full text-[11px] font-medium border whitespace-nowrap transition-colors ${
                    r.ok
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-slate-50 text-slate-400 border-slate-200/80'
                  }`}
                >
                  <span>{r.ok ? '✓' : '○'}</span>
                  <span>{PW_SHORT_LABELS[i] || r.label}</span>
                </span>
              ))}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-full text-xs font-semibold bg-slate-100 text-slate-600 hover:bg-slate-200 transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={passwordStatus.locked}
                className="px-5 py-2 rounded-full text-xs bg-indigo-600 disabled:opacity-50 text-white font-semibold hover:bg-indigo-700 transition"
              >
                Change Password
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}