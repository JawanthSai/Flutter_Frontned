import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Globe2,
  Lock,
  Mail,
  Phone,
  Sparkles,
  User,
  UserPlus
} from 'lucide-react';
import { DEMO_USER } from '../data/demoData';
import { UI_COPY } from '../data/i18n';
import { Language, LocationSelection, UserProfile } from '../types/civic';
import { ChainedLocationPicker } from './ChainedLocationPicker';
import { Avatar, Badge, Button, Checkbox, Input } from './ui';

interface AuthScreensProps {
  mode: 'login' | 'register';
  language: Language;
  onToggleLanguage: () => void;
  onSwitchMode: (mode: 'login' | 'register') => void;
  onLoginSuccess: (user: UserProfile, rememberMe: boolean) => void;
  onDistrictHighlight: (districtId: string) => void;
  onToast: (msg: string) => void;
}

interface StoredAccount {
  email: string;
  password: string;
  profile: UserProfile;
}

const ACCOUNTS_KEY = 'sv_demo_accounts_v1';

function loadStoredAccounts(): StoredAccount[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    return raw ? (JSON.parse(raw) as StoredAccount[]) : [];
  } catch {
    return [];
  }
}

function saveStoredAccount(account: StoredAccount) {
  try {
    const existing = loadStoredAccounts().filter(
      (a) => a.email.toLowerCase() !== account.email.toLowerCase()
    );
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify([account, ...existing]));
  } catch {
    // Ignore storage errors
  }
}

function nameFromEmail(email: string): string {
  const local = email.split('@')[0] || 'Citizen';
  return local
    .replace(/[._-]+/g, ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase())
    .trim();
}

export const AuthScreens: React.FC<AuthScreensProps> = ({
  mode,
  language,
  onToggleLanguage,
  onSwitchMode,
  onLoginSuccess,
  onDistrictHighlight,
  onToast
}) => {
  const t = UI_COPY[language];
  const [loginMethod, setLoginMethod] = useState<'email' | 'otp'>('email');

  // Email & Password Login State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [errors, setErrors] = useState<{
    email?: string;
    password?: string;
    confirmPassword?: string;
    fullName?: string;
    phone?: string;
  }>({});

  // Mobile OTP State
  const [phone, setPhone] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');

  // Register State
  const [fullName, setFullName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [regLocation, setRegLocation] = useState<LocationSelection>({
    locationType: 'rural',
    stateId: 'state-ap',
    districtId: 'dist-ntr',
    mandalId: 'mnd-reddygudem',
    villageId: 'vlg-reddygudem',
    pincode: '521215'
  });

  const validateEmailFormat = (val: string) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());

  const handleEmailLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: typeof errors = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail || !validateEmailFormat(trimmedEmail)) {
      nextErrors.email =
        language === 'te'
          ? 'సరైన ఈమెయిల్ ఐడి నమోదు చేయండి'
          : 'Please enter a valid email address';
    }
    if (password.length < 6) {
      nextErrors.password =
        language === 'te'
          ? 'పాస్‌వర్డ్ కనీసం 6 అక్షరాలు ఉండాలి'
          : 'Password must be at least 6 characters';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    setErrors({});

    const stored = loadStoredAccounts().find(
      (a) => a.email.toLowerCase() === trimmedEmail.toLowerCase()
    );

    if (stored) {
      if (stored.password !== password) {
        setErrors({
          password:
            language === 'te'
              ? 'పాస్‌వర్డ్ సరిపోలలేదు. దయచేసి మళ్ళీ ప్రయత్నించండి.'
              : 'Incorrect password for this registered account.'
        });
        return;
      }
      onToast(
        language === 'te'
          ? `తిరిగి స్వాగతం, ${stored.profile.name}!`
          : `Welcome back, ${stored.profile.name}!`
      );
      onLoginSuccess(stored.profile, rememberMe);
      return;
    }

    const isDefaultDemo =
      trimmedEmail.toLowerCase() === (DEMO_USER.email || '').toLowerCase();
    const userProfile: UserProfile = isDefaultDemo
      ? { ...DEMO_USER, language }
      : {
          ...DEMO_USER,
          id: `usr-${trimmedEmail.toLowerCase()}`,
          name: nameFromEmail(trimmedEmail),
          email: trimmedEmail,
          language
        };

    onToast(
      language === 'te'
        ? `స్వాగతం ${userProfile.name}! విజయవంతంగా లాగిన్ అయ్యారు.`
        : `Signed in as ${userProfile.email}`
    );
    onLoginSuccess(userProfile, rememberMe);
  };

  const handleFillDemoAccount = () => {
    setEmail(DEMO_USER.email || 'kj.citizen@apcivic.demo');
    setPassword('Swayam@123');
    setErrors({});
    onToast(
      language === 'te'
        ? 'డెమో ఈమెయిల్ & పాస్‌వర్డ్ నింపబడ్డాయి — సైన్ ఇన్ నొక్కండి'
        : 'Demo email & password filled — click Sign In'
    );
  };

  const handleSendResetLink = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateEmailFormat(resetEmail)) {
      onToast(
        language === 'te'
          ? 'సరైన ఈమెయిల్ నమోదు చేయండి'
          : 'Enter a valid email address to reset'
      );
      return;
    }
    setForgotOpen(false);
    onToast(
      language === 'te'
        ? `${resetEmail} కు పాస్‌వర్డ్ రీసెట్ లింక్ పంపబడింది (డెమో)`
        : `Password reset link sent to ${resetEmail} (demo)`
    );
    setResetEmail('');
  };

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.length !== 10) {
      setErrors({
        phone:
          language === 'te'
            ? '10 అంకెల మొబైల్ నంబర్ నమోదు చేయండి'
            : 'Please enter a valid 10-digit mobile number'
      });
      return;
    }
    setErrors({});
    setOtpSent(true);
    setOtp('456789');
    onToast(
      language === 'te'
        ? 'డెమో OTP 456789 పంపబడింది'
        : `Demo OTP 456789 sent to +91 ${cleaned}`
    );
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.trim().length < 4) {
      onToast(
        language === 'te' ? 'సరైన OTP నమోదు చేయండి' : 'Enter the 6-digit demo OTP'
      );
      return;
    }
    const cleaned = phone.replace(/\D/g, '') || '8328427659';
    onToast(
      language === 'te'
        ? 'OTP విజయవంతంగా ధృవీకరించబడింది!'
        : 'OTP verified successfully!'
    );
    onLoginSuccess(
      {
        ...DEMO_USER,
        phone: `+91 ${cleaned}`,
        language
      },
      rememberMe
    );
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: typeof errors = {};
    if (!fullName.trim()) {
      nextErrors.fullName =
        language === 'te' ? 'పూర్తి పేరు అవసరం' : 'Full name is required';
    }
    if (!validateEmailFormat(regEmail)) {
      nextErrors.email =
        language === 'te'
          ? 'సరైన ఈమెయిల్ ఐడి నమోదు చేయండి'
          : 'Valid Email ID is required';
    }
    if (regPassword.length < 6) {
      nextErrors.password =
        language === 'te'
          ? 'పాస్‌వర్డ్ కనీసం 6 అక్షరాలు ఉండాలి'
          : 'Password must be at least 6 characters';
    }
    if (regPassword !== confirmPassword) {
      nextErrors.confirmPassword =
        language === 'te'
          ? 'పాస్‌వర్డ్‌లు సరిపోలలేదు'
          : 'Passwords do not match';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    if (!regLocation.districtId) {
      onToast(
        language === 'te'
          ? 'దయచేసి జిల్లాను ఎంచుకోండి'
          : 'Please select your district'
      );
      return;
    }

    setErrors({});
    const newUser: UserProfile = {
      id: `usr-${Date.now()}`,
      name: fullName.trim(),
      phone: `+91 ${regPhone.replace(/\D/g, '') || '9876543210'}`,
      email: regEmail.trim(),
      role: 'citizen',
      userType: regLocation.locationType,
      language,
      location: regLocation
    };

    saveStoredAccount({
      email: regEmail.trim(),
      password: regPassword,
      profile: newUser
    });

    onToast(
      language === 'te'
        ? `స్వాగతం ${newUser.name}! ఖాతా సృష్టించబడింది.`
        : `Welcome ${newUser.name}! Account created and signed in.`
    );
    onLoginSuccess(newUser, true);
  };

  return (
    <main className="relative z-10 flex min-h-screen w-full">
      {/* Left Stage: Tailux SignInV2 style over unobstructed Animated AP Map */}
      <div className="relative hidden flex-1 flex-col justify-between p-8 lg:flex xl:p-12">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Avatar name="AP" size={11} initialColor="primary" />
            <div>
              <p className="text-lg font-bold tracking-tight text-white">
                {t.appName}
              </p>
              <p className="text-xs text-dark-200">{t.tagline}</p>
            </div>
          </div>

          <Badge color="info" variant="soft" className="rounded-full px-3 py-1">
            <Sparkles className="size-3.5" />
            <span>
              {language === 'te'
                ? 'లైవ్ యానిమేటెడ్ ఆంధ్రప్రదేశ్ మ్యాప్'
                : 'Live Animated Andhra Pradesh Map'}
            </span>
          </Badge>
        </div>

        {/* Bottom subtle overlay so the glowing AP Map stays completely clear in the center */}
        <div className="max-w-md rounded-xl border border-dark-450/60 bg-dark-800/75 p-4 backdrop-blur-md">
          <p className="text-xs font-semibold tracking-wider text-info-lighter uppercase">
            {language === 'te'
              ? '26 జిల్లాలు · గ్రామీణ & పట్టణ పౌర వేదిక'
              : '26 Districts · Rural & Urban Civic Portal'}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-dark-100">
            {language === 'te'
              ? 'మీ ఈమెయిల్ ఐడి & పాస్‌వర్డ్‌తో లాగిన్ అయ్యి ప్రజా సమస్యలను నమోదు చేయండి మరియు అధికారిక పరిష్కార పురోగతిని ట్రాక్ చేయండి.'
              : 'Sign in with your Email ID & password to report civic issues, route automatically to Mandal or Municipal authorities, and track real-time timelines.'}
          </p>
        </div>
      </div>

      {/* Right Panel: Tailux SignInV2 Auth Sidebar */}
      <div className="flex w-full flex-col justify-between border-l border-dark-600/80 bg-dark-750/92 px-6 py-6 backdrop-blur-xl sm:px-10 lg:max-w-[460px]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 lg:hidden">
            <Avatar name="AP" size={8} initialColor="primary" />
            <span className="text-sm font-bold text-white">{t.appName}</span>
          </div>
          <div className="ml-auto flex items-center gap-2 pr-6">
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

        <div className="mx-auto flex w-full max-w-sm grow flex-col justify-center py-6">
          {mode === 'login' ? (
            <>
              <div className="text-center">
                <h2 className="text-2xl font-bold text-dark-50">
                  {language === 'te' ? 'తిరిగి స్వాగతం' : 'Welcome Back'}
                </h2>
                <p className="mt-1 text-xs text-dark-300">{t.loginSubtitle}</p>
              </div>

              {/* Clean Tailux Segmented Switch */}
              <div className="mt-6 grid grid-cols-2 gap-1.5 rounded-lg border border-dark-500 bg-dark-900 p-1">
                <Button
                  variant={loginMethod === 'email' ? 'filled' : 'flat'}
                  color={loginMethod === 'email' ? 'primary' : 'neutral'}
                  className="py-1.5 text-xs"
                  onClick={() => {
                    setLoginMethod('email');
                    setErrors({});
                  }}
                >
                  <Mail className="size-3.5" />
                  <span>{t.emailTab}</span>
                </Button>
                <Button
                  variant={loginMethod === 'otp' ? 'filled' : 'flat'}
                  color={loginMethod === 'otp' ? 'primary' : 'neutral'}
                  className="py-1.5 text-xs"
                  onClick={() => {
                    setLoginMethod('otp');
                    setErrors({});
                  }}
                >
                  <Phone className="size-3.5" />
                  <span>{t.otpTab}</span>
                </Button>
              </div>

              {loginMethod === 'email' ? (
                forgotOpen ? (
                  <form onSubmit={handleSendResetLink} className="mt-6 space-y-4">
                    <Input
                      unstyled
                      label={t.emailLabel}
                      type="email"
                      prefix={<Mail className="size-4.5" />}
                      className="rounded-lg bg-dark-900 px-3 py-2.5 text-dark-50 transition-colors placeholder:text-dark-300 focus:ring-2 focus:ring-primary-500/60"
                      placeholder="you@example.com"
                      value={resetEmail}
                      onChange={(e) => setResetEmail(e.target.value)}
                    />
                    <div className="flex gap-2">
                      <Button
                        type="submit"
                        color="primary"
                        className="h-10 flex-1"
                      >
                        {language === 'te'
                          ? 'రీసెట్ లింక్ పంపండి'
                          : 'Send Reset Link'}
                      </Button>
                      <Button
                        color="neutral"
                        variant="outlined"
                        onClick={() => setForgotOpen(false)}
                      >
                        {language === 'te' ? 'వెనుకకు' : 'Back'}
                      </Button>
                    </div>
                  </form>
                ) : (
                  <form onSubmit={handleEmailLogin} className="mt-6 space-y-4">
                    <Input
                      unstyled
                      label={t.emailLabel}
                      type="email"
                      autoComplete="email"
                      prefix={<Mail className="size-4.5" />}
                      className="rounded-lg bg-dark-900 px-3 py-2.5 text-dark-50 transition-colors placeholder:text-dark-300 focus:ring-2 focus:ring-primary-500/60"
                      placeholder="name@example.com"
                      value={email}
                      error={errors.email}
                      onChange={(e) => setEmail(e.target.value)}
                    />

                    <Input
                      unstyled
                      label={t.passwordLabel}
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      prefix={<Lock className="size-4.5" />}
                      suffix={
                        <button
                          type="button"
                          aria-label="Toggle password visibility"
                          className="pointer-events-auto text-dark-300 hover:text-white"
                          onClick={() => setShowPassword((v) => !v)}
                        >
                          {showPassword ? (
                            <EyeOff className="size-4" />
                          ) : (
                            <Eye className="size-4" />
                          )}
                        </button>
                      }
                      className="rounded-lg bg-dark-900 px-3 py-2.5 text-dark-50 transition-colors placeholder:text-dark-300 focus:ring-2 focus:ring-primary-500/60"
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
                      <button
                        type="button"
                        className="text-xs text-dark-300 transition-colors hover:text-dark-50"
                        onClick={() => {
                          setResetEmail(email);
                          setForgotOpen(true);
                        }}
                      >
                        {t.forgotPassword}
                      </button>
                    </div>

                    <Button
                      type="submit"
                      color="primary"
                      isGlow
                      className="mt-2 h-10 w-full"
                    >
                      <span>{t.signIn}</span>
                      <ArrowRight className="size-4" />
                    </Button>
                  </form>
                )
              ) : (
                <form
                  onSubmit={otpSent ? handleVerifyOtp : handleSendOtp}
                  className="mt-6 space-y-4"
                >
                  <Input
                    unstyled
                    label={t.mobileLabel}
                    type="tel"
                    maxLength={10}
                    prefix={
                      <span className="text-xs font-bold text-dark-200">+91</span>
                    }
                    className="rounded-lg bg-dark-900 px-3 py-2.5 text-dark-50 transition-colors placeholder:text-dark-300 focus:ring-2 focus:ring-primary-500/60"
                    value={phone}
                    error={errors.phone}
                    onChange={(e) =>
                      setPhone(e.target.value.replace(/[^0-9]/g, ''))
                    }
                    placeholder="8328427659"
                  />

                  {otpSent && (
                    <div className="space-y-1.5">
                      <Input
                        unstyled
                        label={
                          language === 'te'
                            ? 'OTP నమోదు చేయండి (డెమో: 456789)'
                            : 'Enter 6-Digit OTP (Demo: 456789)'
                        }
                        maxLength={6}
                        className="rounded-lg bg-dark-900 px-3 py-2.5 text-dark-50 transition-colors placeholder:text-dark-300 focus:ring-2 focus:ring-primary-500/60"
                        value={otp}
                        onChange={(e) =>
                          setOtp(e.target.value.replace(/[^0-9]/g, ''))
                        }
                        placeholder="456789"
                      />
                      <div className="flex items-center gap-1.5 text-xs text-success-lighter">
                        <CheckCircle2 className="size-3.5" />
                        <span>
                          {language === 'te'
                            ? 'మీ మొబైల్‌కు డెమో OTP పంపబడింది'
                            : 'Demo OTP sent to your mobile.'}
                        </span>
                      </div>
                    </div>
                  )}

                  <Button
                    type="submit"
                    color="primary"
                    isGlow
                    className="h-10 w-full"
                  >
                    <span>{otpSent ? t.verifyOtp : t.sendOtp}</span>
                    <ArrowRight className="size-4" />
                  </Button>
                </form>
              )}

              <div className="mt-4 text-center text-xs">
                <span className="text-dark-300">
                  {language === 'te' ? 'ఖాతా లేదా?' : "Don't have an account?"}{' '}
                </span>
                <button
                  type="button"
                  className="font-semibold text-primary-400 transition-colors hover:text-primary-300"
                  onClick={() => {
                    setErrors({});
                    onSwitchMode('register');
                  }}
                >
                  {t.register}
                </button>
              </div>

              <div className="my-5 flex items-center text-[11px] text-dark-300">
                <div className="h-px flex-1 bg-dark-500" />
                <span className="mx-3">OR</span>
                <div className="h-px flex-1 bg-dark-500" />
              </div>

              <Button
                color="neutral"
                variant="outlined"
                className="h-10 w-full text-xs"
                onClick={handleFillDemoAccount}
              >
                <Sparkles className="size-3.5 text-secondary-lighter" />
                <span>{t.demoQuickLogin}</span>
              </Button>
            </>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
              <div className="text-center">
                <h2 className="text-xl font-bold text-dark-50">{t.register}</h2>
                <p className="mt-0.5 text-xs text-dark-300">
                  {language === 'te'
                    ? 'మీ ఈమెయిల్, పాస్‌వర్డ్ మరియు ప్రాంత వివరాలు నమోదు చేయండి'
                    : 'Set up your Email ID, password, and Rural/Urban location'}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Input
                  unstyled
                  label={t.fullName}
                  prefix={<User className="size-4" />}
                  className="rounded-lg bg-dark-900 px-3 py-2 text-dark-50 focus:ring-2 focus:ring-primary-500/60"
                  placeholder={language === 'te' ? 'ఉదా: K.J' : 'e.g. Jaswanth'}
                  value={fullName}
                  error={errors.fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
                <Input
                  unstyled
                  label={t.mobileLabel}
                  type="tel"
                  maxLength={10}
                  prefix={
                    <span className="text-xs font-bold text-dark-200">+91</span>
                  }
                  className="rounded-lg bg-dark-900 px-3 py-2 text-dark-50 focus:ring-2 focus:ring-primary-500/60"
                  placeholder="9876543210"
                  value={regPhone}
                  onChange={(e) =>
                    setRegPhone(e.target.value.replace(/[^0-9]/g, ''))
                  }
                />
              </div>

              <Input
                unstyled
                label={t.emailLabel}
                type="email"
                prefix={<Mail className="size-4" />}
                className="rounded-lg bg-dark-900 px-3 py-2 text-dark-50 focus:ring-2 focus:ring-primary-500/60"
                placeholder="you@example.com"
                value={regEmail}
                error={errors.email}
                onChange={(e) => setRegEmail(e.target.value)}
              />

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Input
                  unstyled
                  label={t.passwordLabel}
                  type={showRegPassword ? 'text' : 'password'}
                  prefix={<Lock className="size-4" />}
                  suffix={
                    <button
                      type="button"
                      className="pointer-events-auto text-dark-300 hover:text-white"
                      onClick={() => setShowRegPassword((v) => !v)}
                    >
                      {showRegPassword ? (
                        <EyeOff className="size-4" />
                      ) : (
                        <Eye className="size-4" />
                      )}
                    </button>
                  }
                  className="rounded-lg bg-dark-900 px-3 py-2 text-dark-50 focus:ring-2 focus:ring-primary-500/60"
                  placeholder="Min 6 chars"
                  value={regPassword}
                  error={errors.password}
                  onChange={(e) => setRegPassword(e.target.value)}
                />
                <Input
                  unstyled
                  label={t.confirmPasswordLabel}
                  type={showRegPassword ? 'text' : 'password'}
                  prefix={<Lock className="size-4" />}
                  className="rounded-lg bg-dark-900 px-3 py-2 text-dark-50 focus:ring-2 focus:ring-primary-500/60"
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

              <Button type="submit" color="primary" isGlow className="h-10 w-full">
                <UserPlus className="size-4" />
                <span>{t.completeRegistration}</span>
              </Button>

              <div className="text-center text-xs">
                <button
                  type="button"
                  className="font-semibold text-primary-400 hover:text-primary-300"
                  onClick={() => {
                    setErrors({});
                    onSwitchMode('login');
                  }}
                >
                  {language === 'te'
                    ? 'ఇప్పటికే ఖాతా ఉందా? సైన్ ఇన్ చేయండి'
                    : 'Already have an account? Sign In'}
                </button>
              </div>
            </form>
          )}
        </div>

        <div className="flex justify-center text-xs text-dark-300">
          <span>Privacy Notice</span>
          <div className="mx-2.5 my-0.5 w-px bg-dark-500" />
          <span>Terms of Service</span>
        </div>
      </div>
    </main>
  );
};
