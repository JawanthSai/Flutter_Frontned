import React, { useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Crown,
  Eye,
  EyeOff,
  Globe2,
  KeyRound,
  Landmark,
  Lock,
  LogIn,
  Mail,
  Phone,
  RotateCcw,
  Send,
  ShieldAlert,
  ShieldCheck,
  User,
  UserPlus
} from 'lucide-react';
import { CITIZEN_CATEGORIES, DEMO_ADMIN, DEMO_SUPER_ADMIN, DEMO_USER } from '../data/demoData';
import { UI_COPY } from '../data/i18n';
import { isFirebaseConfigured } from '../lib/firebase';
import {
  formatRoleLabel,
  loginWithRoleCredentials,
  registerCitizenSelf,
  sendCitizenPhoneOtp,
  sendFirebasePasswordReset,
  verifyCitizenPhoneOtp
} from '../services/civicBackend';
import { ChainedLocationPicker } from './ChainedLocationPicker';
import { Badge, Button, Card, Checkbox, Input, Select } from './ui';

const ROLE_CARDS = [
  {
    role: 'citizen',
    iconBg: 'bg-blue-50 text-blue-600 border-blue-200',
    badgeColor: 'primary',
    icon: <User className="size-5" />,
    titleEn: 'Citizen',
    titleTe: 'పౌరుడు',
    descEn: 'Submit complaints, track live status & view notifications',
    descTe: 'సమస్యలు నమోదు చేయండి & స్థితిని ట్రాక్ చేయండి',
    tagEn: 'Public',
    tagTe: 'పౌరులు'
  },
  {
    role: 'admin',
    iconBg: 'bg-sky-50 text-sky-600 border-sky-200',
    badgeColor: 'info',
    icon: <ShieldCheck className="size-5" />,
    titleEn: 'Government Administrator',
    titleTe: 'ప్రభుత్వ అడ్మిన్',
    descEn: 'District & department complaint verification and resolution',
    descTe: 'జిల్లా & శాఖ ఫిర్యాదుల పరిశీలన మరియు పరిష్కారం',
    tagEn: 'Officer',
    tagTe: 'అధికారి'
  },
  {
    role: 'super_admin',
    iconBg: 'bg-amber-50 text-amber-600 border-amber-200',
    badgeColor: 'warning',
    icon: <Crown className="size-5" />,
    titleEn: 'Super Admin',
    titleTe: 'సూపర్ అడ్మిన్',
    descEn: 'State-wide 28-district governance, registrations & analytics',
    descTe: '28 జిల్లాల రాష్ట్రవ్యాప్త పర్యవేక్షణ మరియు నియంత్రణ',
    tagEn: 'State',
    tagTe: 'రాష్ట్ర స్థాయి'
  }
];

export const AuthScreens = ({
  mode,
  language,
  allowSelfRegistration = true,
  onToggleLanguage,
  onSwitchMode,
  onLoginSuccess,
  onDistrictHighlight,
  onToast
}) => {
  const t = UI_COPY[language];
  const [selectedRole, setSelectedRole] = useState(null);
  const [loginMethod, setLoginMethod] = useState('email');
  const [submitting, setSubmitting] = useState(false);

  // Credentials state
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [authError, setAuthError] = useState('');
  const [errors, setErrors] = useState({});

  // Mobile OTP state (Citizen only)
  const [phone, setPhone] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');
  const otpConfirmationRef = useRef(null);

  // Citizen Self-Registration state
  const [fullName, setFullName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [citizenCategory, setCitizenCategory] = useState('General');
  const [regPassword, setRegPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [regLocation, setRegLocation] = useState({
    locationType: 'rural',
    stateId: 'state-ap',
    districtId: 'dist-ntr',
    mandalId: 'mnd-reddygudem',
    villageId: 'vlg-reddygudem',
    pincode: '521215'
  });

  const validateEmailFormat = (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());
  const activeRoleMeta = ROLE_CARDS.find((r) => r.role === selectedRole) ?? null;

  const handleSelectRole = (role) => {
    setSelectedRole(role);
    setLoginMethod('email');
    setForgotOpen(false);
    setIdentifier('');
    setPassword('');
    setAuthError('');
    setErrors({});
    setOtpSent(false);
    setOtp('');
    otpConfirmationRef.current = null;
  };

  const handleBackToRolePicker = () => {
    setSelectedRole(null);
    setForgotOpen(false);
    setAuthError('');
    setErrors({});
    onSwitchMode('login');
  };

  const handleCredentialLogin = async (e) => {
    e.preventDefault();
    if (!selectedRole) return;

    const nextErrors = {};
    const cleanId = identifier.trim();

    if (!cleanId) {
      nextErrors.identifier =
        selectedRole === 'citizen'
          ? 'Please enter your Email ID or Username'
          : 'Please enter your official Username';
    } else if (selectedRole !== 'citizen' && cleanId.includes('@')) {
      nextErrors.identifier =
        'Super Admin and Government Admin must sign in using their Username (not Email).';
    }

    if (password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setAuthError('');
    setSubmitting(true);

    try {
      const profile = await loginWithRoleCredentials({
        identifier: cleanId,
        password,
        expectedRole: selectedRole,
        language
      });
      onToast(`Welcome, ${profile.name} (${formatRoleLabel(selectedRole, language)})`);
      onLoginSuccess(profile, rememberMe);
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Sign in failed. Please check your credentials.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleFillDemoAccount = () => {
    if (!selectedRole) return;
    if (selectedRole === 'super_admin') {
      setIdentifier(DEMO_SUPER_ADMIN.username);
    } else if (selectedRole === 'admin') {
      setIdentifier(DEMO_ADMIN.username);
    } else {
      setIdentifier(DEMO_USER.email);
    }
    setPassword('Swayam@123');
    setAuthError('');
    setErrors({});
    onToast(`${formatRoleLabel(selectedRole, language)} credentials filled — click Sign In`);
  };

  const handleSendResetLink = async (e) => {
    e.preventDefault();
    if (!validateEmailFormat(resetEmail)) {
      onToast('Enter a valid email address to reset password');
      return;
    }
    if (isFirebaseConfigured) {
      setSubmitting(true);
      try {
        await sendFirebasePasswordReset(resetEmail);
        setForgotOpen(false);
        onToast(`Password reset email sent to ${resetEmail}`);
        setResetEmail('');
      } catch (err) {
        setAuthError(err instanceof Error ? err.message : 'Unable to send reset email.');
      } finally {
        setSubmitting(false);
      }
      return;
    }
    setForgotOpen(false);
    onToast(`Password reset request recorded for ${resetEmail}`);
    setResetEmail('');
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.length !== 10) {
      setErrors({ phone: 'Please enter a valid 10-digit mobile number' });
      return;
    }
    setErrors({});
    setAuthError('');
    setSubmitting(true);
    try {
      const result = await sendCitizenPhoneOtp({
        phone: cleaned,
        recaptchaContainerId: 'firebase-recaptcha-container'
      });
      otpConfirmationRef.current = result.confirmationResult;
      setOtpSent(true);
      if (result.mode === 'demo') {
        setOtp('456789');
        onToast(`Demo OTP 456789 ready for +91 ${cleaned}`);
      } else {
        setOtp('');
        onToast(`SMS OTP sent to ${result.e164Phone}. Please check your phone.`);
      }
    } catch (err) {
      otpConfirmationRef.current = null;
      setOtpSent(false);
      setAuthError(
        err instanceof Error ? err.message : 'Unable to send OTP SMS. Please check Firebase Phone Auth settings.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (otp.replace(/\D/g, '').length !== 6) {
      setErrors({ otp: 'Please enter the 6-digit verification OTP' });
      return;
    }
    setErrors({});
    setAuthError('');
    setSubmitting(true);
    try {
      const profile = await verifyCitizenPhoneOtp({
        confirmationResult: otpConfirmationRef.current,
        otp,
        phone,
        language
      });
      otpConfirmationRef.current = null;
      onToast(`Welcome, ${profile.name}! Mobile OTP verified.`);
      onLoginSuccess(profile, rememberMe);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'OTP verification failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!fullName.trim()) nextErrors.fullName = 'Full name is required';
    if (!validateEmailFormat(regEmail)) nextErrors.email = 'Valid Email ID is required';
    if (regPassword.length < 6) nextErrors.password = 'Password must be at least 6 characters';
    if (regPassword !== confirmPassword) nextErrors.confirmPassword = 'Passwords do not match';

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    if (!regLocation.districtId) {
      onToast('Please select your district');
      return;
    }

    setErrors({});
    setAuthError('');
    setSubmitting(true);
    try {
      const created = await registerCitizenSelf({
        name: fullName.trim(),
        phone: `+91 ${regPhone.replace(/\D/g, '') || '9876543210'}`,
        email: regEmail.trim(),
        password: regPassword,
        location: regLocation,
        citizenCategory,
        language
      });
      onToast(`Welcome ${created.name}! Account created and signed in.`);
      onLoginSuccess(created, true);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to register citizen account.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative z-10 flex min-h-screen w-full flex-col">
      {/* DigiLocker-style Top Government Strip */}
      <div className="flex h-8 shrink-0 items-center justify-between bg-[#0f3460] px-4 text-[11px] font-medium text-white sm:px-8">
        <div className="flex items-center gap-2">
          <span className="inline-block size-2 rounded-full bg-[#00c2cb]" />
          <span>Government of Andhra Pradesh · Official Civic Governance Portal</span>
        </div>
        <span className="hidden sm:inline text-sky-200">
          Helpline: 1902 · 28 Districts
        </span>
      </div>

      <main className="flex w-full flex-1">
      {/* Left Light-Theme Civic Stage */}
      <div className="relative hidden flex-1 flex-col justify-between p-8 lg:flex xl:p-12">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-xl bg-blue-600 text-white shadow-md shadow-blue-600/20">
              <Landmark className="size-6" />
            </div>
            <div>
              <p className="text-lg font-bold tracking-tight text-slate-900">
                {t.appName}
              </p>
              <p className="text-xs font-medium text-slate-600">
                Government of Andhra Pradesh · Civic Governance
              </p>
            </div>
          </div>

          <Badge color="primary" variant="soft" className="rounded-full px-3 py-1">
            <span>28 Districts · Unified Administration</span>
          </Badge>
        </div>

        <div className="max-w-md rounded-xl border border-slate-200 bg-white/95 p-5 shadow-soft backdrop-blur-md">
          <p className="text-xs font-bold tracking-wider text-blue-600 uppercase">
            28 Districts · Rural & Urban Civic Services
          </p>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
            Unified State Governance Portal connecting Citizens, District & Department
            Administrators, and State Super Administrators with real-time tracking.
          </p>
        </div>
      </div>

      {/* Right Light Auth Panel */}
      <div className="flex w-full flex-col justify-between border-l border-slate-200 bg-white px-5 py-6 shadow-sm sm:px-8 lg:max-w-[450px]">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 lg:hidden">
            <div className="flex size-8 items-center justify-center rounded-lg bg-blue-600 text-white">
              <Landmark className="size-4" />
            </div>
            <span className="text-sm font-bold text-slate-900">{t.appName}</span>
          </div>

          <div className="ml-auto flex items-center gap-2">
            <Button
              color="neutral"
              variant="outlined"
              className="px-2.5 py-1 text-xs"
              onClick={onToggleLanguage}
            >
              <Globe2 className="size-3.5" />
              <span>{language === 'en' ? 'తెలుగు' : 'English'}</span>
            </Button>
          </div>
        </div>

        <div className="mx-auto flex w-full max-w-[26rem] grow flex-col justify-center py-6">
          {mode === 'register' ? (
            <div>
              <div className="mb-4 flex items-center justify-between">
                <Button
                  color="neutral"
                  variant="flat"
                  className="px-2.5 py-1.5 text-xs"
                  onClick={() => {
                    setErrors({});
                    setSelectedRole('citizen');
                    onSwitchMode('login');
                  }}
                >
                  <ArrowLeft className="size-4" />
                  <span>Back to Citizen Login</span>
                </Button>
                <Badge color="primary" variant="soft">
                  <User className="size-3" />
                  <span>{t.citizen}</span>
                </Badge>
              </div>

              <div className="text-center">
                <h2 className="text-2xl font-bold text-slate-900">{t.register}</h2>
                <p className="mt-1 text-xs text-slate-500">
                  Register your Citizen profile with district & location details
                </p>
              </div>

              <Card className="mt-5 p-5 sm:p-6">
                <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
                  {authError && (
                    <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                      {authError}
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <Input
                      label={t.fullName}
                      prefix={<User className="size-4" />}
                      placeholder="e.g. Jaswanth Sai"
                      value={fullName}
                      error={errors.fullName}
                      onChange={(e) => setFullName(e.target.value)}
                    />
                    <Input
                      label={t.mobileLabel}
                      type="tel"
                      maxLength={10}
                      prefix={<Phone className="size-4" />}
                      placeholder="9876543210"
                      value={regPhone}
                      onChange={(e) => setRegPhone(e.target.value.replace(/[^0-9]/g, ''))}
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <Input
                      label={t.emailLabel}
                      type="email"
                      prefix={<Mail className="size-4" />}
                      placeholder="you@example.com"
                      value={regEmail}
                      error={errors.email}
                      onChange={(e) => setRegEmail(e.target.value)}
                    />
                    <Select
                      label="Citizen Category"
                      value={citizenCategory}
                      onChange={(e) => setCitizenCategory(e.target.value)}
                    >
                      {CITIZEN_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </Select>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <Input
                      label={t.passwordLabel}
                      type={showRegPassword ? 'text' : 'password'}
                      prefix={<Lock className="size-4" />}
                      suffix={
                        <button
                          type="button"
                          aria-label="Toggle registration password"
                          className="pointer-events-auto text-slate-400 hover:text-slate-700"
                          onClick={() => setShowRegPassword((v) => !v)}
                        >
                          {showRegPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                        </button>
                      }
                      placeholder="Min 6 chars"
                      value={regPassword}
                      error={errors.password}
                      onChange={(e) => setRegPassword(e.target.value)}
                    />
                    <Input
                      label={t.confirmPasswordLabel}
                      type={showRegPassword ? 'text' : 'password'}
                      prefix={<Lock className="size-4" />}
                      placeholder="Confirm"
                      value={confirmPassword}
                      error={errors.confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                    />
                  </div>

                  <ChainedLocationPicker
                    language={language}
                    value={regLocation}
                    onChange={setRegLocation}
                    onDistrictHighlight={onDistrictHighlight}
                  />

                  <Button
                    type="submit"
                    color="primary"
                    disabled={submitting}
                    className="h-10 w-full"
                  >
                    <UserPlus className="size-4" />
                    <span>{submitting ? 'Creating Account...' : t.completeRegistration}</span>
                  </Button>
                </form>
              </Card>
            </div>
          ) : selectedRole === null ? (
            /* Step 1: Separate "Login As" Portal Picker */
            <div>
              <div className="text-center">
                <div className="mx-auto flex size-14 items-center justify-center rounded-2xl border border-blue-200 bg-blue-50 text-blue-600">
                  <LogIn className="size-7" />
                </div>
                <div className="mt-4">
                  <h2 className="text-2xl font-bold text-slate-900">{t.loginAsTitle}</h2>
                  <p className="mt-1 text-xs text-slate-500">{t.loginAsSubtitle}</p>
                </div>
              </div>

              <Card className="mt-5 p-5 sm:p-6">
                <div className="space-y-3">
                  {ROLE_CARDS.map((item) => (
                    <Button
                      key={item.role}
                      unstyled
                      className="group flex w-full items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-left transition-all hover:border-blue-400 hover:bg-blue-50/40"
                      onClick={() => handleSelectRole(item.role)}
                    >
                      <div className="flex items-center gap-3.5">
                        <div
                          className={`flex size-10 shrink-0 items-center justify-center rounded-lg border ${item.iconBg}`}
                        >
                          {item.icon}
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-semibold text-slate-900">
                              {language === 'te' ? item.titleTe : item.titleEn}
                            </span>
                            <Badge color={item.badgeColor} variant="soft">
                              {language === 'te' ? item.tagTe : item.tagEn}
                            </Badge>
                          </div>
                          <p className="mt-0.5 text-xs font-normal text-slate-500">
                            {language === 'te' ? item.descTe : item.descEn}
                          </p>
                        </div>
                      </div>
                      <ArrowRight className="size-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-blue-600" />
                    </Button>
                  ))}
                </div>
              </Card>
            </div>
          ) : (
            /* Step 2: Role-Specific Login Screen */
            <div>
              <div className="mb-4 flex items-center justify-between gap-2">
                <Button
                  color="neutral"
                  variant="flat"
                  className="px-2.5 py-1.5 text-xs"
                  onClick={handleBackToRolePicker}
                >
                  <ArrowLeft className="size-4" />
                  <span>{t.switchRole}</span>
                </Button>

                {activeRoleMeta && (
                  <Badge color={activeRoleMeta.badgeColor} variant="soft">
                    {activeRoleMeta.icon}
                    <span>
                      {language === 'te' ? activeRoleMeta.titleTe : activeRoleMeta.titleEn}
                    </span>
                  </Badge>
                )}
              </div>

              <div className="text-center">
                <div
                  className={`mx-auto flex size-14 items-center justify-center rounded-2xl border ${activeRoleMeta?.iconBg || 'border-blue-200 bg-blue-50 text-blue-600'}`}
                >
                  {activeRoleMeta?.icon}
                </div>
                <div className="mt-3">
                  <h2 className="text-2xl font-bold text-slate-900">
                    {selectedRole === 'super_admin'
                      ? 'Super Admin Sign In'
                      : selectedRole === 'admin'
                        ? 'Government Admin Sign In'
                        : 'Citizen Sign In'}
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    {selectedRole === 'super_admin'
                      ? 'Authenticate with your Super Admin username and password'
                      : selectedRole === 'admin'
                        ? 'Authenticate with your Government Admin username and password'
                        : 'Sign in with your Email/Username & password, or Mobile OTP'}
                  </p>
                </div>
              </div>

              <Card className="mt-5 p-5 sm:p-6">
                {selectedRole === 'citizen' && (
                  <div className="mb-5 grid grid-cols-2 gap-1.5 rounded-lg border border-slate-200 bg-slate-100 p-1">
                    <Button
                      variant={loginMethod === 'email' ? 'filled' : 'flat'}
                      color={loginMethod === 'email' ? 'primary' : 'neutral'}
                      className="py-1.5 text-xs"
                      onClick={() => {
                        setLoginMethod('email');
                        setErrors({});
                        setAuthError('');
                      }}
                    >
                      <Mail className="size-3.5" />
                      <span>Email & Password</span>
                    </Button>
                    <Button
                      variant={loginMethod === 'otp' ? 'filled' : 'flat'}
                      color={loginMethod === 'otp' ? 'primary' : 'neutral'}
                      className="py-1.5 text-xs"
                      onClick={() => {
                        setLoginMethod('otp');
                        setErrors({});
                        setAuthError('');
                      }}
                    >
                      <Phone className="size-3.5" />
                      <span>{t.otpTab}</span>
                    </Button>
                  </div>
                )}

                {selectedRole === 'admin' && (
                  <div className="mb-4 flex items-start gap-2.5 rounded-lg border border-sky-200 bg-sky-50 p-3 text-xs text-sky-800">
                    <Building2 className="mt-0.5 size-4 shrink-0 text-sky-600" />
                    <span>
                      Government Administrator access is restricted to your assigned district and
                      department. Login requires your official username and password.
                    </span>
                  </div>
                )}

                {selectedRole === 'super_admin' && (
                  <div className="mb-4 flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                    <ShieldAlert className="mt-0.5 size-4 shrink-0 text-amber-600" />
                    <span>
                      State Super Admin access requires username and password authentication. All
                      administrative actions are recorded in Audit Logs.
                    </span>
                  </div>
                )}

                {authError && (
                  <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                    {authError}
                  </div>
                )}

                {selectedRole !== 'citizen' || loginMethod === 'email' ? (
                  forgotOpen ? (
                    <form onSubmit={handleSendResetLink} className="space-y-4">
                      <Input
                        label={t.emailLabel}
                        type="email"
                        prefix={<Mail className="size-4" />}
                        placeholder="you@example.com"
                        value={resetEmail}
                        onChange={(e) => setResetEmail(e.target.value)}
                      />
                      <div className="flex gap-2">
                        <Button
                          type="submit"
                          color="primary"
                          disabled={submitting}
                          className="h-10 flex-1"
                        >
                          <Send className="size-4" />
                          <span>Send Reset Link</span>
                        </Button>
                        <Button
                          color="neutral"
                          variant="outlined"
                          onClick={() => setForgotOpen(false)}
                        >
                          <RotateCcw className="size-4" />
                          <span>Back</span>
                        </Button>
                      </div>
                    </form>
                  ) : (
                    <form onSubmit={handleCredentialLogin} className="space-y-4">
                      <Input
                        label={selectedRole === 'citizen' ? 'Email ID or Username' : 'Username'}
                        type="text"
                        autoComplete="username"
                        prefix={<User className="size-4" />}
                        placeholder={
                          selectedRole === 'super_admin'
                            ? 'superadmin'
                            : selectedRole === 'admin'
                              ? 'admin_ntr'
                              : 'kj.citizen@apcivic.demo'
                        }
                        value={identifier}
                        error={errors.identifier}
                        onChange={(e) => setIdentifier(e.target.value)}
                      />

                      <Input
                        label={t.passwordLabel}
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        prefix={<Lock className="size-4" />}
                        suffix={
                          <Button
                            isIcon
                            unstyled
                            type="button"
                            aria-label="Toggle password visibility"
                            className="pointer-events-auto text-slate-400 hover:text-slate-700"
                            onClick={() => setShowPassword((v) => !v)}
                          >
                            {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                          </Button>
                        }
                        placeholder="Enter Password"
                        value={password}
                        error={errors.password}
                        onChange={(e) => setPassword(e.target.value)}
                      />

                      <div className="flex items-center justify-between gap-2 pt-0.5">
                        <Checkbox
                          checked={rememberMe}
                          color="primary"
                          onChange={(e) => setRememberMe(e.target.checked)}
                          label={t.rememberMe}
                        />
                        {selectedRole === 'citizen' && (
                          <Button
                            variant="flat"
                            color="neutral"
                            className="px-2 py-1 text-xs"
                            onClick={() => {
                              setResetEmail(identifier.includes('@') ? identifier : '');
                              setForgotOpen(true);
                            }}
                          >
                            <KeyRound className="size-3.5" />
                            <span>{t.forgotPassword}</span>
                          </Button>
                        )}
                      </div>

                      <Button
                        type="submit"
                        color="primary"
                        disabled={submitting}
                        className="mt-2 h-10 w-full"
                      >
                        <LogIn className="size-4" />
                        <span>{submitting ? 'Signing In...' : t.signIn}</span>
                      </Button>
                    </form>
                  )
                ) : (
                  <form
                    onSubmit={otpSent ? handleVerifyOtp : handleSendOtp}
                    className="space-y-4"
                  >
                    <Input
                      label={t.mobileLabel}
                      type="tel"
                      maxLength={10}
                      disabled={otpSent || submitting}
                      prefix={<Phone className="size-4" />}
                      value={phone}
                      error={errors.phone}
                      onChange={(e) => setPhone(e.target.value.replace(/[^0-9]/g, ''))}
                      placeholder="8328427659"
                    />

                    {otpSent && (
                      <div className="space-y-1.5">
                        <Input
                          label={isFirebaseConfigured ? 'Enter 6-Digit SMS OTP' : 'Enter 6-Digit OTP (456789)'}
                          maxLength={6}
                          prefix={<KeyRound className="size-4" />}
                          value={otp}
                          error={errors.otp}
                          onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, ''))}
                          placeholder={isFirebaseConfigured ? 'Enter SMS code' : '456789'}
                        />
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <div className="flex items-center gap-1.5 text-emerald-600">
                            <CheckCircle2 className="size-3.5" />
                            <span>
                              {isFirebaseConfigured
                                ? `SMS OTP sent to +91 ${phone}.`
                                : 'Demo OTP filled for local mode.'}
                            </span>
                          </div>
                          <button
                            type="button"
                            disabled={submitting}
                            onClick={() => {
                              setOtpSent(false);
                              setOtp('');
                              setAuthError('');
                              setErrors({});
                              otpConfirmationRef.current = null;
                            }}
                            className="font-medium text-blue-600 hover:underline"
                          >
                            Change / Resend
                          </button>
                        </div>
                      </div>
                    )}

                    <div id="firebase-recaptcha-container" />

                    <Button type="submit" color="primary" disabled={submitting} className="h-10 w-full">
                      {otpSent ? <CheckCircle2 className="size-4" /> : <Send className="size-4" />}
                      <span>
                        {submitting
                          ? otpSent
                            ? 'Verifying OTP...'
                            : 'Sending SMS OTP...'
                          : otpSent
                            ? t.verifyOtp
                            : t.sendOtp}
                      </span>
                    </Button>
                  </form>
                )}

                {selectedRole === 'citizen' && allowSelfRegistration && (
                  <div className="mt-4 flex items-center justify-center gap-1.5 text-xs">
                    <span className="text-slate-500">Don&apos;t have an account?</span>
                    <Button
                      variant="flat"
                      color="primary"
                      className="px-2 py-1 text-xs"
                      onClick={() => {
                        setErrors({});
                        setAuthError('');
                        onSwitchMode('register');
                      }}
                    >
                      <UserPlus className="size-3.5" />
                      <span>{t.register}</span>
                    </Button>
                  </div>
                )}

                {!isFirebaseConfigured && (
                  <>
                    <div className="my-5 flex items-center text-[11px] text-slate-400">
                      <div className="h-px flex-1 bg-slate-200" />
                      <span className="mx-3">QUICK FILL</span>
                      <div className="h-px flex-1 bg-slate-200" />
                    </div>
                    <Button
                      color="neutral"
                      variant="outlined"
                      className="h-9 w-full text-xs"
                      onClick={handleFillDemoAccount}
                    >
                      {activeRoleMeta?.icon}
                      <span>
                        {selectedRole === 'super_admin'
                          ? 'Fill Super Admin (superadmin)'
                          : selectedRole === 'admin'
                            ? 'Fill NTR Admin (admin_ntr)'
                            : 'Fill Citizen (kj.citizen@apcivic.demo)'}
                      </span>
                    </Button>
                  </>
                )}
              </Card>
            </div>
          )}
        </div>

        <div className="flex justify-center text-xs text-slate-400">
          <span>Privacy Notice</span>
          <div className="mx-2.5 my-0.5 w-px bg-slate-200" />
          <span>Terms of Service</span>
        </div>
      </div>
      </main>
    </div>
  );
};
