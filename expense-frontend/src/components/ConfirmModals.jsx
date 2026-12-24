import { useEffect } from 'react';
import { Icons } from '../utils/uiHelpers';

function useEscapeKey(active, onClose) {
  useEffect(() => {
    if (!active) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [active, onClose]);
}

export function LogoutConfirmModal({ open, onClose, onConfirm }) {
  useEscapeKey(open, onClose);
  if (!open) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 bg-slate-900/35 backdrop-blur-md z-[60] flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white/95 backdrop-blur-2xl rounded-3xl border border-white max-w-sm w-full p-6 shadow-2xl space-y-4"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
            {Icons.logout}
          </div>
          <div>
            <h3 className="font-bold text-slate-800 text-base">Are you sure you want to log out?</h3>
            <p className="text-xs text-slate-400">Your current session token will be revoked.</p>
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
            type="button"
            onClick={onConfirm}
            className="px-4 py-2 rounded-full text-xs font-semibold bg-rose-600 text-white hover:bg-rose-700 transition"
          >
            Yes, Log Out
          </button>
        </div>
      </div>
    </div>
  );
}

export function RoleChangeConfirmModal({ roleConfirm, onClose, onConfirm }) {
  useEscapeKey(Boolean(roleConfirm), onClose);
  if (!roleConfirm) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 bg-slate-900/35 backdrop-blur-md z-50 flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white/95 backdrop-blur-2xl rounded-3xl border border-white max-w-sm w-full p-6 shadow-2xl space-y-4"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
            {Icons.warning}
          </div>
          <div>
            <h3 className="font-bold text-slate-800 text-base">Are you sure you want to change role?</h3>
            <p className="text-xs text-slate-400">Permission level will be updated</p>
          </div>
        </div>

        <p className="text-sm text-slate-600 leading-relaxed">
          Are you sure you want to change <span className="font-bold text-slate-800">{roleConfirm.fullName}</span>{' '}
          <span className="text-indigo-600 font-medium">({roleConfirm.username})</span> from{' '}
          <span className="px-2.5 py-0.5 rounded-full bg-slate-100 font-semibold text-xs">{roleConfirm.currentRole}</span> to{' '}
          <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-bold text-xs">{roleConfirm.newRole}</span>?
        </p>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-full text-xs font-semibold bg-slate-100 text-slate-600 hover:bg-slate-200 transition"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-4 py-2 rounded-full text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 transition"
          >
            Yes, Change Role
          </button>
        </div>
      </div>
    </div>
  );
}

export function KickUserConfirmModal({ kickConfirm, onClose, onConfirm }) {
  useEscapeKey(Boolean(kickConfirm), onClose);
  if (!kickConfirm) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 bg-slate-900/35 backdrop-blur-md z-50 flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white/95 backdrop-blur-2xl rounded-3xl border border-white max-w-sm w-full p-6 shadow-2xl space-y-4"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
            {Icons.trash}
          </div>
          <div>
            <h3 className="font-bold text-slate-800 text-base">
              Are you sure you want to kick {kickConfirm.username}?
            </h3>
            <p className="text-xs text-slate-400">
              {kickConfirm.fullName} ({kickConfirm.department})
            </p>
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
            type="button"
            onClick={onConfirm}
            className="px-4 py-2 rounded-full text-xs font-semibold bg-rose-600 text-white hover:bg-rose-700 transition"
          >
            Kick
          </button>
        </div>
      </div>
    </div>
  );
}