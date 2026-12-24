import { useState, useEffect, useRef, useMemo } from 'react';
import api from './api/axios';
import { BrandMark, Icons, formatMMK } from './utils/uiHelpers';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import NewClaimModal from './components/NewClaimModal';
import AccountSettingsModal from './components/AccountSettingsModal';
import { LogoutConfirmModal, RoleChangeConfirmModal, KickUserConfirmModal } from './components/ConfirmModals';
import AuthPage from './pages/AuthPage';
import EmployeeDashboard from './pages/EmployeeDashboard';
import ManagerDashboard from './pages/ManagerDashboard';
import AdminDashboard from './pages/AdminDashboard';
import ErrorPage from './pages/ErrorPage';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const STRONG_PW_REGEX = /^(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

const getValidStoredUser = () => {
  try {
    const savedUser = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    if (!savedUser || !token) return null;

    const payload = JSON.parse(atob(token.split('.')[1]));
    if (payload.exp && payload.exp * 1000 < Date.now()) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      return null;
    }
    return JSON.parse(savedUser);
  } catch {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    return null;
  }
};

export default function App() {
  const initialUser = useMemo(() => getValidStoredUser(), []);
  const [user, setUser] = useState(initialUser);
  const [verifying, setVerifying] = useState(Boolean(initialUser));

  const [authMode, setAuthMode] = useState('login');
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const [loggingIn, setLoggingIn] = useState(false);
  const [registering, setRegistering] = useState(false);

  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [profileEditOpen, setProfileEditOpen] = useState(false);
  const [accountTab, setAccountTab] = useState('profile');
  const [logoutConfirm, setLogoutConfirm] = useState(false);

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeNav, setActiveNav] = useState('');

  const [showLoginPw, setShowLoginPw] = useState(false);
  const [showRegPw, setShowRegPw] = useState(false);
  const [showForgotPw, setShowForgotPw] = useState(false);
  const [showChangePw, setShowChangePw] = useState({
    old: false,
    new: false,
    confirm: false,
  });

  const [loginData, setLoginData] = useState({ identifier: '', password: '' });
  const [regData, setRegData] = useState({
    fullName: '',
    username: '',
    email: '',
    department: 'Engineering Team',
    role: 'EMPLOYEE',
    password: '',
  });

  const [forgotStep, setForgotStep] = useState(1);
  const [forgotData, setForgotData] = useState({
    email: '',
    otp: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [sendingOtp, setSendingOtp] = useState(false);
  const [verifyingOtp, setVerifyingOtp] = useState(false);
  const [resettingPw, setResettingPw] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);

  const [profileForm, setProfileForm] = useState({ fullName: '', department: '', jobTitle: '' });
  const [usernameForm, setUsernameForm] = useState('');
  const [pwChangeForm, setPwChangeForm] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [claims, setClaims] = useState([]);
  const [departmentClaims, setDepartmentClaims] = useState([]);
  const [allClaims, setAllClaims] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [remarks, setRemarks] = useState({});

  const [claimStatusFilter, setClaimStatusFilter] = useState('ALL');
  const [claimSearch, setClaimSearch] = useState('');
  const [logFilter, setLogFilter] = useState('ALL');
  const [logSearch, setLogSearch] = useState('');

  const [roleConfirm, setRoleConfirm] = useState(null);
  const [roleNotice, setRoleNotice] = useState(null);

  const [roleAvailability, setRoleAvailability] = useState({
    adminExists: false,
    takenManagerDepartments: [],
  });
  const [kickConfirm, setKickConfirm] = useState(null);

  const [newClaimModalOpen, setNewClaimModalOpen] = useState(false);
  const [submittingClaim, setSubmittingClaim] = useState(false);
  const [newClaim, setNewClaim] = useState({ title: '', category: 'TRAVEL', amount: '', description: '' });
  const [receiptFile, setReceiptFile] = useState(null);

  const showToast = (msg, isError = false) => {
    setToast({ msg, isError });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 5000);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const getErrMsg = (err) => err.response?.data?.message || err.response?.data?.error || err.message;

  const extractBlobError = async (err, fallbackMsg) => {
    let msg = getErrMsg(err) || fallbackMsg;
    if (err.response?.data instanceof Blob) {
      try {
        const text = await err.response.data.text();
        const parsed = JSON.parse(text);
        msg = parsed.message || parsed.error || msg;
      } catch {
        // Keep default message if blob isn't JSON
      }
    }
    return msg;
  };

  useEffect(() => {
    if (resendTimer <= 0) return;
    const timer = setInterval(() => {
      setResendTimer((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendTimer]);

  const loadRoleAvailability = async () => {
    try {
      const { data } = await api.get('/auth/availability');
      setRoleAvailability(data);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    if (!user) {
      loadRoleAvailability();
    }
  }, [user, authMode]);

  useEffect(() => {
    if (!user) {
      setVerifying(false);
      return;
    }

    const syncUserAndLoadData = async () => {
      try {
        const { data: freshUser } = await api.get('/users/me');
        const mergedUser = { ...user, ...freshUser };

        if (freshUser.role !== user.role || freshUser.username !== user.username) {
          localStorage.setItem('user', JSON.stringify(mergedUser));
          setUser(mergedUser);
          return;
        }

        if (freshUser.role === 'EMPLOYEE') {
          setActiveNav('my-claims');
          await loadMyClaims();
        } else if (freshUser.role === 'MANAGER') {
          setActiveNav('pending');
          await Promise.all([loadPendingClaims(), loadDepartmentClaims()]);
        } else if (freshUser.role === 'FINANCE_ADMIN') {
          setActiveNav('payouts');
          await Promise.all([loadApprovedClaims(), loadAllClaims(), loadUsers(), loadAuditLogs()]);
        }
      } catch (err) {
        if (err.response?.status === 401 || err.response?.status === 403) {
          localStorage.clear();
          setUser(null);
          showToast('Session expired. Please sign in again.', true);
        }
      } finally {
        setVerifying(false);
      }
    };

    syncUserAndLoadData();
  }, [user?.token, user?.role]);

  // --- JASPER PDF REPORT EXPORT ---
  const handleExportReport = async (endpoint, label = 'Report') => {
    try {
      showToast(`Generating ${label}...`);
      const response = await api.get(`/reports/${endpoint}`, { responseType: 'blob' });
      const pdfBlob = new Blob([response.data], { type: 'application/pdf' });
      const pdfUrl = URL.createObjectURL(pdfBlob);
      const win = window.open(pdfUrl, '_blank', 'noopener,noreferrer');
      if (!win) {
        const link = document.createElement('a');
        link.href = pdfUrl;
        link.download = `${label.replace(/[^a-zA-Z0-9_-]/g, '_')}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
      setTimeout(() => URL.revokeObjectURL(pdfUrl), 600000);
    } catch (err) {
      const msg = await extractBlobError(err, `Failed to generate ${label}.`);
      showToast(msg, true);
    }
  };

  // --- AUTH HANDLERS ---
  const handleLogin = async (e) => {
    e.preventDefault();
    if (loggingIn) return;
    try {
      setLoggingIn(true);
      const { data } = await api.post('/auth/login', {
        identifier: loginData.identifier.trim(),
        password: loginData.password,
      });
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data));
      setUser(data);
      setShowLoginPw(false);
      if (data.roleChangeNotice) setRoleNotice(data.roleChangeNotice);
      showToast(`Welcome back, ${data.fullName}!`);
    } catch (err) {
      showToast(getErrMsg(err), true);
    } finally {
      setLoggingIn(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (registering) return;

    const cleanFullName = regData.fullName.trim();
    const cleanEmail = regData.email.trim().toLowerCase();
    let cleanUser = regData.username.trim().toLowerCase();

    if (!cleanFullName) {
      return showToast('Full name is required.', true);
    }

    if (cleanUser) {
      const rawHandle = cleanUser.startsWith('@') ? cleanUser.slice(1) : cleanUser;
      if (!/^[a-z0-9_]{3,25}$/.test(rawHandle)) {
        return showToast('Invalid username format! Use 3–25 lowercase letters, numbers, or underscores.', true);
      }
      cleanUser = '@' + rawHandle;
    }

    if (!EMAIL_REGEX.test(cleanEmail)) {
      return showToast('Invalid email format! Please enter a valid email address.', true);
    }

    if (!STRONG_PW_REGEX.test(regData.password)) {
      return showToast('Invalid password format! Must have 8+ chars, 1 uppercase letter, 1 number & 1 special character.', true);
    }

    try {
      setRegistering(true);
      const { data } = await api.post('/auth/register', {
        ...regData,
        fullName: cleanFullName,
        username: cleanUser,
        email: cleanEmail,
      });
      setLoginData({ identifier: data.username || cleanEmail, password: '' });
      setRegData({ fullName: '', username: '', email: '', department: 'Engineering Team', role: 'EMPLOYEE', password: '' });
      setShowRegPw(false);
      setAuthMode('login');
      await loadRoleAvailability();
      showToast(data.message || 'Account created! Welcome email sent.');
    } catch (err) {
      showToast(getErrMsg(err), true);
    } finally {
      setRegistering(false);
    }
  };

  const handleSendOtp = async (e) => {
    if (e) e.preventDefault();
    if (sendingOtp || resendTimer > 0) return;

    const cleanEmail = forgotData.email.trim().toLowerCase();
    if (!EMAIL_REGEX.test(cleanEmail)) {
      return showToast('Please enter a valid email address.', true);
    }

    try {
      setSendingOtp(true);
      const { data } = await api.post('/auth/forgot-password', { email: cleanEmail });
      setForgotData({ ...forgotData, email: cleanEmail, otp: '', newPassword: '', confirmPassword: '' });
      setForgotStep(2);
      setResendTimer(data.cooldownSeconds || 30);
      showToast(data.message || '6-digit OTP sent to your email!');
    } catch (err) {
      if (err.response?.data?.remainingSeconds) {
        setForgotData((prev) => ({ ...prev, email: cleanEmail }));
        setForgotStep(2);
        setResendTimer(err.response.data.remainingSeconds);
      }
      showToast(getErrMsg(err), true);
    } finally {
      setSendingOtp(false);
    }
  };

  const handleVerifyOtpStep = async (e) => {
    e.preventDefault();
    if (verifyingOtp) return;
    if (forgotData.otp.trim().length !== 6) {
      return showToast('Please enter the 6-digit OTP code from your email.', true);
    }
    try {
      setVerifyingOtp(true);
      const { data } = await api.post('/auth/verify-otp', {
        email: forgotData.email,
        otp: forgotData.otp.trim(),
      });
      setForgotStep(3);
      showToast(data.message || 'OTP verified! Enter your new password.');
    } catch (err) {
      showToast(getErrMsg(err), true);
    } finally {
      setVerifyingOtp(false);
    }
  };

  const handleResetPasswordFinal = async (e) => {
    e.preventDefault();
    if (resettingPw) return;
    if (forgotData.newPassword !== forgotData.confirmPassword) {
      return showToast('New password and Confirm password do not match!', true);
    }
    if (!STRONG_PW_REGEX.test(forgotData.newPassword)) {
      return showToast('Password must have 8+ chars, 1 uppercase letter, 1 number & 1 special character.', true);
    }

    try {
      setResettingPw(true);
      const { data } = await api.post('/auth/reset-password', {
        email: forgotData.email,
        otp: forgotData.otp.trim(),
        newPassword: forgotData.newPassword,
        confirmPassword: forgotData.confirmPassword,
      });
      setLoginData({ identifier: forgotData.email, password: '' });
      setForgotData({ email: '', otp: '', newPassword: '', confirmPassword: '' });
      setForgotStep(1);
      setResendTimer(0);
      setShowForgotPw(false);
      setAuthMode('login');
      showToast(data.message || 'Password reset successfully!');
    } catch (err) {
      showToast(getErrMsg(err), true);
    } finally {
      setResettingPw(false);
    }
  };

  const handleLogout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // Ignore if token expired
    }
    setLogoutConfirm(false);
    setProfileMenuOpen(false);
    setProfileEditOpen(false);
    setNewClaimModalOpen(false);
    setSidebarOpen(false);
    setRoleNotice(null);
    setShowLoginPw(false);
    setShowRegPw(false);
    setShowChangePw({ old: false, new: false, confirm: false });
    localStorage.clear();
    setUser(null);
    setClaims([]);
    setDepartmentClaims([]);
    setAllClaims([]);
    setUsersList([]);
    setAuditLogs([]);
    setRemarks({});
    showToast('Logged out & session token revoked.');
  };

  // --- ACCOUNT SETTINGS ---
  const openAccountSettings = (initialTab = 'profile') => {
    setProfileMenuOpen(false);
    setAccountTab(initialTab);
    setProfileForm({
      fullName: user.fullName || '',
      department: user.department || '',
      jobTitle: user.jobTitle || '',
    });
    setUsernameForm(user.username || '');
    setPwChangeForm({ oldPassword: '', newPassword: '', confirmPassword: '' });
    setShowChangePw({ old: false, new: false, confirm: false });
    setProfileEditOpen(true);
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.put('/users/profile', profileForm);
      const updatedUser = { ...user, ...data };
      localStorage.setItem('user', JSON.stringify(updatedUser));
      setUser(updatedUser);
      setProfileEditOpen(false);
      showToast('Profile updated!');
    } catch (err) {
      showToast(getErrMsg(err), true);
    }
  };

  const handleUpdateUsername = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.put('/users/username', { newUsername: usernameForm });
      if (data.token) localStorage.setItem('token', data.token);
      const updatedUser = { ...user, ...data };
      localStorage.setItem('user', JSON.stringify(updatedUser));
      setUser(updatedUser);
      setProfileEditOpen(false);
      showToast(`Username updated to ${data.username}! (Next change available in 7 days)`);
    } catch (err) {
      showToast(getErrMsg(err), true);
    }
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    if (pwChangeForm.newPassword !== pwChangeForm.confirmPassword) {
      return showToast('New password and Confirm password do not match!', true);
    }
    try {
      const { data } = await api.put('/users/password', pwChangeForm);
      const updatedUser = { ...user, ...data };
      localStorage.setItem('user', JSON.stringify(updatedUser));
      setUser(updatedUser);
      setPwChangeForm({ oldPassword: '', newPassword: '', confirmPassword: '' });
      setShowChangePw({ old: false, new: false, confirm: false });
      setProfileEditOpen(false);
      showToast(data.message || 'Password changed successfully!');
    } catch (err) {
      showToast(getErrMsg(err), true);
    }
  };

  // --- CLAIMS & ADMIN API ---
  const loadMyClaims = async () => {
    const { data } = await api.get('/claims/my');
    setClaims(data);
  };

  const openNewClaimModal = () => {
    setNewClaim({ title: '', category: 'TRAVEL', amount: '', description: '' });
    setReceiptFile(null);
    setNewClaimModalOpen(true);
  };

  const handleCreateClaim = async (e) => {
    e.preventDefault();
    if (submittingClaim) return;
    try {
      setSubmittingClaim(true);
      const formData = new FormData();
      formData.append('title', newClaim.title);
      formData.append('category', newClaim.category);
      formData.append('amount', parseFloat(newClaim.amount));
      formData.append('description', newClaim.description || '');
      if (receiptFile) formData.append('receipt', receiptFile);

      await api.post('/claims', formData, { headers: { 'Content-Type': undefined } });

      setNewClaim({ title: '', category: 'TRAVEL', amount: '', description: '' });
      setReceiptFile(null);
      setNewClaimModalOpen(false);
      showToast(receiptFile ? 'Expense claim & receipt sent for approval!' : 'Expense claim sent for approval!');
      await loadMyClaims();
      setActiveNav('my-claims');
    } catch (err) {
      showToast(getErrMsg(err), true);
    } finally {
      setSubmittingClaim(false);
    }
  };

  const handleViewReceipt = async (claimId) => {
    try {
      const response = await api.get(`/claims/${claimId}/receipt`, { responseType: 'blob' });
      const fileBlob = new Blob([response.data], { type: response.headers['content-type'] });
      const fileUrl = URL.createObjectURL(fileBlob);
      window.open(fileUrl, '_blank', 'noopener,noreferrer');
      setTimeout(() => URL.revokeObjectURL(fileUrl), 600000);
    } catch (err) {
      const msg = await extractBlobError(err, 'Failed to load receipt.');
      showToast(msg, true);
    }
  };

  const handleDeleteClaim = async (id) => {
    try {
      await api.delete(`/claims/${id}`);
      showToast('Claim deleted.');
      loadMyClaims();
    } catch (err) {
      showToast(getErrMsg(err), true);
    }
  };

  const loadPendingClaims = async () => {
    const { data } = await api.get('/claims/pending');
    setClaims(data);
  };

  const loadDepartmentClaims = async () => {
    const { data } = await api.get('/claims/department');
    setDepartmentClaims(data);
  };

  const handleReviewClaim = async (id, approved) => {
    try {
      await api.put(`/claims/${id}/review`, { approved, remark: remarks[id] || '' });
      showToast(`Claim ${approved ? 'Approved' : 'Rejected'}!`);
      await Promise.all([loadPendingClaims(), loadDepartmentClaims()]);
    } catch (err) {
      showToast(getErrMsg(err), true);
    }
  };

  const loadApprovedClaims = async () => {
    const { data } = await api.get('/claims/approved');
    setClaims(data);
  };

  const loadAllClaims = async () => {
    const { data } = await api.get('/claims/all');
    setAllClaims(data);
  };

  const handleMarkPaid = async (id) => {
    try {
      await api.put(`/claims/${id}/pay`);
      showToast('Marked as PAID!');
      loadApprovedClaims();
      loadAllClaims();
      loadAuditLogs();
    } catch (err) {
      showToast(getErrMsg(err), true);
    }
  };

  const loadUsers = async () => {
    const { data } = await api.get('/users');
    setUsersList(data);
  };

  const handleChangeRole = async (userId, role) => {
    try {
      await api.put(`/users/${userId}/role`, { role });
      showToast(`Role updated to ${role}`);
      loadUsers();
      loadAuditLogs();
    } catch (err) {
      showToast(getErrMsg(err), true);
    }
  };

  const handleKickUser = async (userId) => {
    try {
      await api.delete(`/users/${userId}`);
      showToast('User kicked out successfully.');
      await Promise.all([loadUsers(), loadAuditLogs(), loadRoleAvailability()]);
    } catch (err) {
      showToast(getErrMsg(err), true);
    }
  };

  const loadAuditLogs = async () => {
    const { data } = await api.get('/admin/audit-logs');
    setAuditLogs(data);
  };

  const totalAmount = useMemo(
    () => claims.reduce((sum, c) => sum + Number(c.amount || 0), 0),
    [claims]
  );

  const navItems = useMemo(() => {
    if (!user) return [];
    if (user.role === 'EMPLOYEE') {
      return [{ id: 'my-claims', label: 'My Expense History', icon: Icons.expenseHistory, count: claims.length }];
    }
    if (user.role === 'MANAGER') {
      return [
        { id: 'pending', label: 'Pending Approvals', icon: Icons.pendingQueue, count: claims.length },
        { id: 'history', label: 'Team History', icon: Icons.expenseHistory, count: departmentClaims.length },
      ];
    }
    if (user.role === 'FINANCE_ADMIN') {
      return [
        { id: 'payouts', label: 'Approved Payouts', icon: Icons.payouts, count: claims.length },
        { id: 'history', label: 'All Claims History', icon: Icons.expenseHistory, count: allClaims.length },
        { id: 'users', label: 'Staff & Roles', icon: Icons.users, count: usersList.length },
        { id: 'logs', label: 'Security Audit Logs', icon: Icons.shield, count: auditLogs.length },
      ];
    }
    return [];
  }, [user, claims.length, departmentClaims.length, allClaims.length, usersList.length, auditLogs.length]);

  const currentPageTitle = navItems.find((n) => n.id === activeNav)?.label || 'Workspace';

  // --- ERROR & INVALID ROUTE HANDLING ---
  const currentPath = window.location.pathname;
  const errorMatch = currentPath.match(/^\/error\/(\d+)$/);

  if (errorMatch) {
    return (
      <ErrorPage
        code={Number(errorMatch[1])}
        onGoHome={() => {
          window.location.href = '/';
        }}
      />
    );
  }

  if (currentPath !== '/' && currentPath !== '/login') {
    return (
      <ErrorPage
        code={404}
        onGoHome={() => {
          window.location.href = '/';
        }}
      />
    );
  }

  if (verifying) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-slate-100 via-indigo-50/40 to-sky-50/50 text-slate-500 text-sm font-medium">
        <BrandMark size="w-11 h-11" />
        <span>Verifying session...</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-indigo-50/40 to-sky-50/50 text-slate-800 font-sans">
      {toast && (
        <div className={`fixed bottom-4 left-4 right-4 sm:left-auto sm:right-5 sm:bottom-5 z-[70] px-5 py-3.5 rounded-full shadow-xl backdrop-blur-md text-white text-sm font-medium sm:max-w-md text-center sm:text-left ${toast.isError ? 'bg-rose-600/95' : 'bg-emerald-600/95'}`}>
          {toast.msg}
        </div>
      )}

      {!user ? (
        <AuthPage
          authMode={authMode}
          setAuthMode={setAuthMode}
          loggingIn={loggingIn}
          registering={registering}
          showLoginPw={showLoginPw}
          setShowLoginPw={setShowLoginPw}
          showRegPw={showRegPw}
          setShowRegPw={setShowRegPw}
          showForgotPw={showForgotPw}
          setShowForgotPw={setShowForgotPw}
          loginData={loginData}
          setLoginData={setLoginData}
          handleLogin={handleLogin}
          regData={regData}
          setRegData={setRegData}
          handleRegister={handleRegister}
          forgotStep={forgotStep}
          setForgotStep={setForgotStep}
          forgotData={forgotData}
          setForgotData={setForgotData}
          sendingOtp={sendingOtp}
          verifyingOtp={verifyingOtp}
          resettingPw={resettingPw}
          resendTimer={resendTimer}
          setResendTimer={setResendTimer}
          handleSendOtp={handleSendOtp}
          handleVerifyOtpStep={handleVerifyOtpStep}
          handleResetPasswordFinal={handleResetPasswordFinal}
          roleAvailability={roleAvailability}
        />
      ) : (
        <div className="min-h-screen flex">
          <Sidebar
            user={user}
            navItems={navItems}
            activeNav={activeNav}
            setActiveNav={setActiveNav}
            sidebarOpen={sidebarOpen}
            setSidebarOpen={setSidebarOpen}
            sidebarCollapsed={sidebarCollapsed}
            setSidebarCollapsed={setSidebarCollapsed}
          />

          <div className="flex-1 flex flex-col min-w-0">
            <Header
              user={user}
              currentPageTitle={currentPageTitle}
              setSidebarOpen={setSidebarOpen}
              profileMenuOpen={profileMenuOpen}
              setProfileMenuOpen={setProfileMenuOpen}
              openAccountSettings={openAccountSettings}
              setLogoutConfirm={setLogoutConfirm}
            />

            <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6 space-y-5 sm:space-y-6">
              {roleNotice && (
                <div className="bg-indigo-50/90 backdrop-blur-md border border-indigo-200 text-indigo-900 px-4 sm:px-5 py-3.5 rounded-3xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-indigo-600 text-white flex items-center justify-center shrink-0">
                      {Icons.bell}
                    </div>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">Role Updated Notification</p>
                      <p className="text-sm font-medium">{roleNotice}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setRoleNotice(null)}
                    className="self-end sm:self-auto text-xs font-semibold px-4 py-2 rounded-full bg-indigo-600 text-white hover:bg-indigo-700 transition"
                  >
                    Got it
                  </button>
                </div>
              )}

              {/* KPI CARDS */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="bg-white/80 backdrop-blur-xl p-5 rounded-3xl border border-white shadow-sm flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">
                      {user.role === 'FINANCE_ADMIN' ? 'Pending Payouts' : 'Total Claims Shown'}
                    </p>
                    <p className="text-2xl font-bold text-slate-800 mt-1">{claims.length}</p>
                  </div>
                  <div className="w-11 h-11 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                    {Icons.expenseHistory}
                  </div>
                </div>

                <div className="bg-white/80 backdrop-blur-xl p-5 rounded-3xl border border-white shadow-sm flex items-center justify-between">
                  <div className="min-w-0 pr-2">
                    <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">
                      {user.role === 'FINANCE_ADMIN' ? 'Ready for Payout Amount' : 'Total Amount'}
                    </p>
                    <p className="text-xl sm:text-2xl font-bold text-indigo-600 mt-1 truncate">{formatMMK(totalAmount)}</p>
                  </div>
                  <div className="w-11 h-11 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                    {Icons.currency}
                  </div>
                </div>

                <div className="bg-white/80 backdrop-blur-xl p-5 rounded-3xl border border-white shadow-sm flex items-center justify-between sm:col-span-2 lg:col-span-1">
                  <div>
                    <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">Active Role</p>
                    <div className="flex flex-wrap items-center gap-2 mt-1.5">
                      <span className="text-sm font-bold text-slate-700">{user.role}</span>
                      <span className="text-[11px] bg-emerald-50 text-emerald-700 font-medium px-2.5 py-0.5 rounded-full">Verified</span>
                    </div>
                  </div>
                  <div className="w-11 h-11 rounded-full bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
                    {Icons.badgeCheck}
                  </div>
                </div>
              </div>

              {user.role === 'EMPLOYEE' && (
                <EmployeeDashboard
                  claims={claims}
                  openNewClaimModal={openNewClaimModal}
                  handleDeleteClaim={handleDeleteClaim}
                  handleViewReceipt={handleViewReceipt}
                  handleExportReport={handleExportReport}
                />
              )}

              {user.role === 'MANAGER' && (
                <ManagerDashboard
                  activeNav={activeNav}
                  claims={claims}
                  departmentClaims={departmentClaims}
                  remarks={remarks}
                  setRemarks={setRemarks}
                  handleReviewClaim={handleReviewClaim}
                  handleViewReceipt={handleViewReceipt}
                  handleExportReport={handleExportReport}
                />
              )}

              {user.role === 'FINANCE_ADMIN' && (
                <AdminDashboard
                  activeNav={activeNav}
                  claims={claims}
                  allClaims={allClaims}
                  usersList={usersList}
                  auditLogs={auditLogs}
                  claimStatusFilter={claimStatusFilter}
                  setClaimStatusFilter={setClaimStatusFilter}
                  claimSearch={claimSearch}
                  setClaimSearch={setClaimSearch}
                  logFilter={logFilter}
                  setLogFilter={setLogFilter}
                  logSearch={logSearch}
                  setLogSearch={setLogSearch}
                  handleMarkPaid={handleMarkPaid}
                  handleViewReceipt={handleViewReceipt}
                  handleExportReport={handleExportReport}
                  setRoleConfirm={setRoleConfirm}
                  setKickConfirm={setKickConfirm}
                />
              )}
            </main>
          </div>
        </div>
      )}

      <NewClaimModal
        open={newClaimModalOpen && user?.role === 'EMPLOYEE'}
        onClose={() => setNewClaimModalOpen(false)}
        submittingClaim={submittingClaim}
        newClaim={newClaim}
        setNewClaim={setNewClaim}
        receiptFile={receiptFile}
        setReceiptFile={setReceiptFile}
        onSubmit={handleCreateClaim}
      />

      <AccountSettingsModal
        open={profileEditOpen}
        onClose={() => setProfileEditOpen(false)}
        user={user}
        accountTab={accountTab}
        setAccountTab={setAccountTab}
        profileForm={profileForm}
        setProfileForm={setProfileForm}
        handleUpdateProfile={handleUpdateProfile}
        usernameForm={usernameForm}
        setUsernameForm={setUsernameForm}
        handleUpdateUsername={handleUpdateUsername}
        pwChangeForm={pwChangeForm}
        setPwChangeForm={setPwChangeForm}
        handleUpdatePassword={handleUpdatePassword}
        showChangePw={showChangePw}
        setShowChangePw={setShowChangePw}
      />

      <LogoutConfirmModal
        open={logoutConfirm}
        onClose={() => setLogoutConfirm(false)}
        onConfirm={handleLogout}
      />

      <RoleChangeConfirmModal
        roleConfirm={roleConfirm}
        onClose={() => setRoleConfirm(null)}
        onConfirm={async () => {
          await handleChangeRole(roleConfirm.userId, roleConfirm.newRole);
          setRoleConfirm(null);
        }}
      />

      <KickUserConfirmModal
        kickConfirm={kickConfirm}
        onClose={() => setKickConfirm(null)}
        onConfirm={async () => {
          await handleKickUser(kickConfirm.id);
          setKickConfirm(null);
        }}
      />
    </div>
  );
}