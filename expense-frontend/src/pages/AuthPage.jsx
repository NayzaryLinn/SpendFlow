import {
  BrandMark,
  DEPARTMENT_OPTIONS,
  EyeIcon,
  Icons,
  PW_SHORT_LABELS,
  Spinner,
  formatCooldown,
  getPwRules,
} from '../utils/uiHelpers';
import CustomSelect from '../components/CustomSelect';

export default function AuthPage({
  authMode,
  setAuthMode,
  loggingIn,
  registering,
  showLoginPw,
  setShowLoginPw,
  showRegPw,
  setShowRegPw,
  showForgotPw,
  setShowForgotPw,
  loginData,
  setLoginData,
  handleLogin,
  regData,
  setRegData,
  handleRegister,
  forgotStep,
  setForgotStep,
  forgotData,
  setForgotData,
  sendingOtp,
  verifyingOtp,
  resettingPw,
  resendTimer,
  setResendTimer,
  handleSendOtp,
  handleVerifyOtpStep,
  handleResetPasswordFinal,
  roleAvailability = { adminExists: false, takenManagerDepartments: [] },
}) {
  const isManagerTakenForDept = roleAvailability.takenManagerDepartments?.includes(regData.department);

  const availableRoleOptions = [
    { value: 'EMPLOYEE', label: 'EMPLOYEE' },
    ...(!isManagerTakenForDept ? [{ value: 'MANAGER', label: 'MANAGER' }] : []),
    ...(!roleAvailability.adminExists ? [{ value: 'FINANCE_ADMIN', label: 'FINANCE_ADMIN' }] : []),
  ];

  const handleDepartmentChange = (newDept) => {
    const deptHasManager = roleAvailability.takenManagerDepartments?.includes(newDept);
    const nextRole = deptHasManager && regData.role === 'MANAGER' ? 'EMPLOYEE' : regData.role;
    setRegData({ ...regData, department: newDept, role: nextRole });
  };

  const handleRoleChange = (newRole) => {
    if (newRole === 'FINANCE_ADMIN') {
      setRegData({ ...regData, role: newRole, department: 'All Departments' });
    } else {
      const nextDept =
        regData.department === 'All Departments' ? 'Engineering Team' : regData.department;
      setRegData({ ...regData, role: newRole, department: nextDept });
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <div className="pt-3 px-4 sm:px-6 lg:px-8">
        <nav className="max-w-6xl mx-auto bg-white/80 backdrop-blur-2xl rounded-3xl border border-white/95 shadow-[0_8px_28px_rgba(15,23,42,0.06)] px-5 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BrandMark size="w-9 h-9" />
            <div className="flex items-center gap-2.5">
              <span className="font-bold text-lg tracking-tight text-slate-800">
                Spend<span className="text-indigo-600">Flow</span>
              </span>
              <span className="hidden sm:inline-block text-xs bg-slate-900/5 text-slate-500 px-3 py-0.5 rounded-full font-medium">
                React • Spring Security
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium bg-slate-900/[0.03] px-3 py-1.5 rounded-full">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            <span>Secure Portal</span>
          </div>
        </nav>
      </div>

      <div className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <div className="bg-white/85 backdrop-blur-2xl w-full max-w-md rounded-3xl shadow-[0_20px_50px_rgba(15,23,42,0.08)] border border-white p-6 sm:p-8">
          {authMode === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="text-center mb-6">
                <div className="flex justify-center mb-3">
                  <BrandMark size="w-12 h-12" />
                </div>
                <h2 className="text-xl font-bold text-slate-800">Welcome back</h2>
                <p className="text-xs text-slate-400 mt-1">
                  Sign in with your <span className="font-semibold text-slate-600">@username</span> or <span className="font-semibold text-slate-600">email</span>
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500 mb-1.5 ml-1">Username or Email</label>
                <input
                  type="text"
                  required
                  disabled={loggingIn}
                  value={loginData.identifier}
                  onChange={(e) => setLoginData({ ...loginData, identifier: e.target.value })}
                  className="w-full px-4 py-3 rounded-2xl border border-slate-200/90 bg-white/90 focus:ring-2 focus:ring-indigo-500 outline-none text-sm transition disabled:opacity-60"
                  placeholder="Enter your email or @username"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5 px-1">
                  <label className="block text-xs font-semibold uppercase text-slate-500">Password</label>
                  <button
                    type="button"
                    disabled={loggingIn}
                    onClick={() => {
                      setForgotStep(1);
                      setResendTimer(0);
                      setForgotData({ email: '', otp: '', newPassword: '', confirmPassword: '' });
                      setAuthMode('forgot');
                    }}
                    className="text-xs font-semibold text-indigo-600 hover:underline disabled:opacity-50"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={showLoginPw ? 'text' : 'password'}
                    required
                    disabled={loggingIn}
                    value={loginData.password}
                    onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                    className="w-full px-4 py-3 pr-11 rounded-2xl border border-slate-200/90 bg-white/90 focus:ring-2 focus:ring-indigo-500 outline-none text-sm transition disabled:opacity-60"
                    placeholder="Enter your password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPw(!showLoginPw)}
                    aria-label={showLoginPw ? 'Hide password' : 'Show password'}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600"
                  >
                    <EyeIcon visible={showLoginPw} />
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loggingIn}
                className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-full shadow-md shadow-indigo-500/20 transition text-sm mt-2 flex items-center justify-center gap-2"
              >
                {loggingIn ? (
                  <>
                    <Spinner />
                    <span>Signing In...</span>
                  </>
                ) : (
                  'Sign In'
                )}
              </button>

              <p className="text-center text-xs text-slate-500 pt-2">
                Don't have an account?
                <button
                  type="button"
                  disabled={loggingIn}
                  onClick={() => {
                    setShowLoginPw(false);
                    setAuthMode('register');
                  }}
                  className="text-indigo-600 font-semibold hover:underline ml-1 disabled:opacity-50"
                >
                  Create account
                </button>
              </p>
            </form>
          )}

          {authMode === 'register' && (
            <form onSubmit={handleRegister} noValidate className="space-y-3.5">
              <div className="text-center mb-4">
                <h2 className="text-xl font-bold text-slate-800">Create an account</h2>
                <p className="text-xs text-slate-400 mt-1">A welcome confirmation will be sent to your inbox</p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1 ml-1">Full Name</label>
                <input
                  type="text"
                  required
                  disabled={registering}
                  value={regData.fullName}
                  onChange={(e) => setRegData({ ...regData, fullName: e.target.value })}
                  placeholder="Enter your full name"
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-200/90 bg-white/90 text-sm outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-60"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1 ml-1">
                    Username <span className="text-[11px] font-normal text-slate-400">(Optional)</span>
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 text-sm font-semibold pointer-events-none">
                      @
                    </span>
                    <input
                      type="text"
                      disabled={registering}
                      value={regData.username.replace(/^@+/, '')}
                      onChange={(e) =>
                        setRegData({ ...regData, username: e.target.value.replace(/^@+/, '') })
                      }
                      placeholder="username"
                      className="w-full pl-7 pr-4 py-2.5 rounded-2xl border border-slate-200/90 bg-white/90 text-sm outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-60"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1 ml-1">Email Address</label>
                  <input
                    type="email"
                    required
                    disabled={registering}
                    value={regData.email}
                    onChange={(e) => setRegData({ ...regData, email: e.target.value })}
                    placeholder="Enter your email"
                    className="w-full px-4 py-2.5 rounded-2xl border border-slate-200/90 bg-white/90 text-sm outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-60"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <CustomSelect
                  label="Department / Team"
                  options={
                    regData.role === 'FINANCE_ADMIN'
                      ? [{ value: 'All Departments', label: 'All Departments' }]
                      : DEPARTMENT_OPTIONS
                  }
                  value={regData.role === 'FINANCE_ADMIN' ? 'All Departments' : regData.department}
                  disabled={registering || regData.role === 'FINANCE_ADMIN'}
                  onChange={handleDepartmentChange}
                />
                <CustomSelect
                  label="Role"
                  options={availableRoleOptions}
                  value={regData.role}
                  disabled={registering}
                  onChange={handleRoleChange}
                />
              </div>

              {(isManagerTakenForDept || roleAvailability.adminExists) && (
                <p className="text-[11px] text-slate-500 ml-1 -mt-1 leading-relaxed">
                  {isManagerTakenForDept && `* Manager role is already assigned for ${regData.department}. `}
                  {roleAvailability.adminExists && '* Finance Admin slot is already taken.'}
                </p>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1 ml-1">Password</label>
                <div className="relative">
                  <input
                    type={showRegPw ? 'text' : 'password'}
                    required
                    disabled={registering}
                    value={regData.password}
                    onChange={(e) => setRegData({ ...regData, password: e.target.value })}
                    placeholder="Enter your password"
                    className="w-full px-4 py-2.5 pr-10 rounded-2xl border border-slate-200/90 bg-white/90 text-sm outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-60"
                  />
                  <button
                    type="button"
                    onClick={() => setShowRegPw(!showRegPw)}
                    aria-label={showRegPw ? 'Hide password' : 'Show password'}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600"
                  >
                    <EyeIcon visible={showRegPw} />
                  </button>
                </div>

                <div className="flex items-center justify-between gap-1.5 mt-2">
                  {getPwRules(regData.password).map((r, i) => (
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
              </div>

              <button
                type="submit"
                disabled={registering}
                className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-full shadow-md shadow-indigo-500/20 transition text-sm flex items-center justify-center gap-2"
              >
                {registering ? (
                  <>
                    <Spinner />
                    <span>Creating Account...</span>
                  </>
                ) : (
                  'Create Account'
                )}
              </button>

              <p className="text-center text-xs text-slate-500 pt-1">
                Already have an account?
                <button
                  type="button"
                  disabled={registering}
                  onClick={() => {
                    setShowRegPw(false);
                    setAuthMode('login');
                  }}
                  className="text-indigo-600 font-semibold hover:underline ml-1 disabled:opacity-50"
                >
                  Sign in
                </button>
              </p>
            </form>
          )}

          {authMode === 'forgot' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  disabled={sendingOtp || verifyingOtp || resettingPw}
                  onClick={() => {
                    if (forgotStep > 1) {
                      setForgotStep(forgotStep - 1);
                    } else {
                      setAuthMode('login');
                    }
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-indigo-600 transition disabled:opacity-50"
                >
                  {Icons.arrowLeft}
                  <span>{forgotStep > 1 ? 'Previous step' : 'Back to Sign In'}</span>
                </button>

                <div className="flex items-center gap-1.5">
                  {[1, 2, 3].map((step) => (
                    <span
                      key={step}
                      className={`h-1.5 rounded-full transition-all ${
                        forgotStep === step
                          ? 'w-5 bg-indigo-600'
                          : forgotStep > step
                          ? 'w-2 bg-emerald-500'
                          : 'w-2 bg-slate-200'
                      }`}
                    />
                  ))}
                </div>
              </div>

              {forgotStep === 1 && (
                <form onSubmit={handleSendOtp} className="space-y-4 pt-1">
                  <div className="text-center">
                    <div className="w-11 h-11 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-2.5">
                      {Icons.mail}
                    </div>
                    <h2 className="text-xl font-bold text-slate-800">Forgot Password</h2>
                    <p className="text-xs text-slate-400 mt-1">
                      Enter your registered email to receive a 6-digit OTP
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase text-slate-500 mb-1.5 ml-1">Registered Email</label>
                    <input
                      type="email"
                      required
                      disabled={sendingOtp}
                      value={forgotData.email}
                      onChange={(e) => setForgotData({ ...forgotData, email: e.target.value })}
                      placeholder="Enter your email"
                      className="w-full px-4 py-3 rounded-2xl border border-slate-200/90 bg-white/90 focus:ring-2 focus:ring-indigo-500 outline-none text-sm disabled:opacity-60"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={sendingOtp}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-semibold py-3 rounded-full shadow-md shadow-indigo-500/20 transition text-sm flex items-center justify-center gap-2"
                  >
                    {sendingOtp ? (
                      <>
                        <Spinner />
                        <span>Sending OTP...</span>
                      </>
                    ) : (
                      'Send OTP Code'
                    )}
                  </button>
                </form>
              )}

              {forgotStep === 2 && (
                <form onSubmit={handleVerifyOtpStep} className="space-y-4 pt-1">
                  <div className="text-center">
                    <div className="w-11 h-11 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-2.5">
                      {Icons.shieldCheck}
                    </div>
                    <h2 className="text-xl font-bold text-slate-800">Verify OTP</h2>
                    <p className="text-xs text-slate-400 mt-1">
                      We sent a 6-digit verification code to <br />
                      <span className="font-semibold text-slate-700">{forgotData.email}</span>
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1.5 text-center uppercase">
                      Enter 6-Digit Code
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      required
                      autoFocus
                      disabled={verifyingOtp}
                      value={forgotData.otp}
                      onChange={(e) => setForgotData({ ...forgotData, otp: e.target.value.replace(/\D/g, '') })}
                      placeholder="• • • • • •"
                      className="w-full px-4 py-3.5 rounded-2xl border border-slate-200/90 bg-white/90 text-center font-mono text-xl tracking-[0.5em] font-bold outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-60"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={verifyingOtp || forgotData.otp.length !== 6}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold py-3 rounded-full shadow-md shadow-indigo-500/20 transition text-sm flex items-center justify-center gap-2"
                  >
                    {verifyingOtp ? (
                      <>
                        <Spinner />
                        <span>Verifying...</span>
                      </>
                    ) : (
                      'Verify OTP'
                    )}
                  </button>

                  <div className="text-center pt-1">
                    <p className="text-xs text-slate-400">
                      Didn't receive the OTP in your inbox or spam?{' '}
                      {resendTimer > 0 ? (
                        <span className="font-semibold text-slate-500">Resend in {formatCooldown(resendTimer)}</span>
                      ) : (
                        <button
                          type="button"
                          disabled={sendingOtp}
                          onClick={() => handleSendOtp()}
                          className="font-semibold text-indigo-600 hover:underline disabled:opacity-50"
                        >
                          {sendingOtp ? 'Sending...' : 'Resend OTP'}
                        </button>
                      )}
                    </p>
                  </div>
                </form>
              )}

              {forgotStep === 3 && (
                <form onSubmit={handleResetPasswordFinal} className="space-y-3.5 pt-1">
                  <div className="text-center">
                    <div className="w-11 h-11 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-2.5">
                      {Icons.key}
                    </div>
                    <h2 className="text-xl font-bold text-slate-800">Set New Password</h2>
                    <p className="text-xs text-emerald-600 font-medium mt-1">
                      ✓ OTP Verified for {forgotData.email}
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1 ml-1">New Password</label>
                    <div className="relative">
                      <input
                        type={showForgotPw ? 'text' : 'password'}
                        required
                        autoFocus
                        disabled={resettingPw}
                        value={forgotData.newPassword}
                        onChange={(e) => setForgotData({ ...forgotData, newPassword: e.target.value })}
                        placeholder="Enter your new password"
                        className="w-full px-4 py-2.5 pr-10 rounded-2xl border border-slate-200/90 bg-white/90 text-sm outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-60"
                      />
                      <button
                        type="button"
                        onClick={() => setShowForgotPw(!showForgotPw)}
                        className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600"
                      >
                        <EyeIcon visible={showForgotPw} />
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1 ml-1">Confirm New Password</label>
                    <input
                      type={showForgotPw ? 'text' : 'password'}
                      required
                      disabled={resettingPw}
                      value={forgotData.confirmPassword}
                      onChange={(e) => setForgotData({ ...forgotData, confirmPassword: e.target.value })}
                      placeholder="Confirm your new password"
                      className="w-full px-4 py-2.5 rounded-2xl border border-slate-200/90 bg-white/90 text-sm outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-60"
                    />
                  </div>

                  <div className="flex items-center justify-between gap-1.5">
                    {getPwRules(forgotData.newPassword).map((r, i) => (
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

                  <button
                    type="submit"
                    disabled={resettingPw}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-semibold py-3 rounded-full shadow-md shadow-indigo-500/20 transition text-sm flex items-center justify-center gap-2"
                  >
                    {resettingPw ? (
                      <>
                        <Spinner />
                        <span>Updating Password...</span>
                      </>
                    ) : (
                      'Update Password'
                    )}
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}