import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  User,
  UserPlus
} from 'lucide-react';
import { DEMO_USER } from '../data/demoData';
import { UI_COPY } from '../data/i18n';
import { Language, LocationSelection, UserProfile } from '../types/civic';
import { ChainedLocationPicker } from './ChainedLocationPicker';
import { Badge, Button, Card, Input, Switch } from './ui';

interface AuthScreensProps {
  mode: 'login' | 'register';
  language: Language;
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
    if (!raw) return [];
    return JSON.parse(raw) as StoredAccount[];
  } catch {
    return [];
  }
}

function saveStoredAccount(account: StoredAccount) {
  try {
    const existing = loadStoredAccounts().filter(
      (a) => a.email.toLowerCase() !== account.email.toLowerCase()
    );
    localStorage.setItem(
      ACCOUNTS_KEY,
      JSON.stringify([account, ...existing])
    );
  } catch {
    // Ignore storage quota issues in demo mode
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

    // Demo login for any valid email + password entered by the end user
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
    <div className="grid grid-cols-1 items-center gap-8 pt-4 lg:grid-cols-12">
      <div className="space-y-5 lg:col-span-6">
        <Badge color="info" variant="soft" className="rounded-full px-3 py-1.5">
          <Sparkles className="size-3.5" />
          <span>
            {language === 'te'
              ? 'ఆంధ్రప్రదేశ్ పౌర సేవా పోర్టల్ · యానిమేటెడ్ మ్యాప్'
              : 'Andhra Pradesh Civic Portal · Animated Live Map'}
          </span>
        </Badge>

        <div>
          <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
            {t.appName}
          </h1>
          <p className="mt-2 text-lg font-semibold text-secondary-lighter">
            {t.tagline}
          </p>
        </div>

        <p className="max-w-xl text-sm leading-6 text-dark-100">
          {language === 'te'
            ? 'మీ ఈమెయిల్ ఐడి మరియు పాస్‌వర్డ్‌తో లాగిన్ అయ్యి మీ గ్రామం లేదా పట్టణంలోని ప్రజా సమస్యలను నమోదు చేయండి, ట్రాక్ చేయండి.'
            : 'Sign in with your Email ID and password to report rural or urban civic issues across Andhra Pradesh, follow official resolution timelines, and explore live district activity.'}
        </p>

        <div className="flex flex-wrap gap-2.5">
          <Badge color="primary" variant="outlined" className="px-3 py-1.5">
            <MapPin className="size-3.5" /> 26 Districts · Rural & Urban
          </Badge>
          <Badge color="success" variant="outlined" className="px-3 py-1.5">
            <ShieldCheck className="size-3.5" /> Email Auth & Official Timeline
          </Badge>
        </div>
      </div>

      <Card className="p-6 lg:col-span-6">
        {mode === 'login' ? (
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-white">{t.loginTitle}</h2>
                <p className="mt-1 text-xs text-dark-200">{t.loginSubtitle}</p>
              </div>
              <KeyRound className="size-5 shrink-0 text-info-lighter" />
            </div>

            {/* Login Method Tabs: Email & Password (default) vs Mobile OTP */}
            <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-dark-450/70 bg-dark-800/75 p-1">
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
                    <Button type="submit" color="primary" isGlow className="flex-1">
                      {language === 'te'
                        ? 'రీసెట్ లింక్ పంపండి'
                        : 'Send Reset Link'}
                    </Button>
                    <Button
                      color="neutral"
                      variant="outlined"
                      onClick={() => setForgotOpen(false)}
                    >
                      {language === 'te' ? 'రద్దు' : 'Back'}
                    </Button>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleEmailLogin} className="space-y-4">
                  <Input
                    label={t.emailLabel}
                    type="email"
                    autoComplete="email"
                    prefix={<Mail className="size-4" />}
                    placeholder="name@example.com"
                    value={email}
                    error={errors.email}
                    onChange={(e) => setEmail(e.target.value)}
                  />

                  <Input
                    label={t.passwordLabel}
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    prefix={<Lock className="size-4" />}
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
                    placeholder="••••••••"
                    value={password}
                    error={errors.password}
                    onChange={(e) => setPassword(e.target.value)}
                  />

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Switch
                      checked={rememberMe}
                      color="primary"
                      onChange={(e) => setRememberMe(e.target.checked)}
                      label={<span className="text-xs">{t.rememberMe}</span>}
                    />
                    <button
                      type="button"
                      className="text-xs font-semibold text-info-lighter hover:underline"
                      onClick={() => {
                        setResetEmail(email);
                        setForgotOpen(true);
                      }}
                    >
                      {t.forgotPassword}
                    </button>
                  </div>

                  <div className="flex flex-col gap-2.5 pt-1">
                    <Button
                      type="submit"
                      color="primary"
                      isGlow
                      className="w-full py-2.5"
                    >
                      <span>{t.signIn}</span>
                      <ArrowRight className="size-4" />
                    </Button>

                    <Button
                      color="secondary"
                      variant="soft"
                      className="w-full py-2 text-xs"
                      onClick={handleFillDemoAccount}
                    >
                      <Sparkles className="size-3.5" />
                      <span>{t.demoQuickLogin}</span>
                    </Button>

                    <Button
                      color="neutral"
                      variant="outlined"
                      className="w-full py-2"
                      onClick={() => {
                        setErrors({});
                        onSwitchMode('register');
                      }}
                    >
                      <UserPlus className="size-4" />
                      <span>{t.register}</span>
                    </Button>
                  </div>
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
                  prefix={
                    <span className="text-xs font-bold text-dark-100">+91</span>
                  }
                  value={phone}
                  error={errors.phone}
                  onChange={(e) =>
                    setPhone(e.target.value.replace(/[^0-9]/g, ''))
                  }
                  placeholder="8328427659"
                />

                {otpSent && (
                  <div className="space-y-2">
                    <Input
                      label={
                        language === 'te'
                          ? 'OTP నమోదు చేయండి (డెమో: 456789)'
                          : 'Enter 6-Digit OTP (Demo: 456789)'
                      }
                      maxLength={6}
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

                <div className="flex flex-col gap-2.5 pt-1">
                  <Button
                    type="submit"
                    color="primary"
                    isGlow
                    className="w-full py-2.5"
                  >
                    <span>{otpSent ? t.verifyOtp : t.sendOtp}</span>
                    <ArrowRight className="size-4" />
                  </Button>

                  <Button
                    color="neutral"
                    variant="outlined"
                    className="w-full py-2"
                    onClick={() => onSwitchMode('register')}
                  >
                    <UserPlus className="size-4" />
                    <span>{t.register}</span>
                  </Button>
                </div>
              </form>
            )}
          </div>
        ) : (
          <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-white">{t.register}</h2>
                <p className="mt-1 text-xs text-dark-200">
                  {language === 'te'
                    ? 'మీ ఈమెయిల్, పాస్‌వర్డ్ మరియు ప్రాంత వివరాలు నమోదు చేయండి'
                    : 'Set up your Email ID, password, and Rural/Urban location'}
                </p>
              </div>
              <UserPlus className="size-5 shrink-0 text-secondary-lighter" />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Input
                label={t.fullName}
                prefix={<User className="size-4" />}
                placeholder={language === 'te' ? 'ఉదా: K.J' : 'e.g. Jaswanth'}
                value={fullName}
                error={errors.fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
              <Input
                label={t.mobileLabel}
                type="tel"
                maxLength={10}
                prefix={
                  <span className="text-xs font-bold text-dark-100">+91</span>
                }
                placeholder="9876543210"
                value={regPhone}
                onChange={(e) =>
                  setRegPhone(e.target.value.replace(/[^0-9]/g, ''))
                }
              />
            </div>

            <Input
              label={t.emailLabel}
              type="email"
              prefix={<Mail className="size-4" />}
              placeholder="you@example.com"
              value={regEmail}
              error={errors.email}
              onChange={(e) => setRegEmail(e.target.value)}
            />

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Input
                label={t.passwordLabel}
                type={showRegPassword ? 'text' : 'password'}
                prefix={<Lock className="size-4" />}
                suffix={
                  <button
                    type="button"
                    aria-label="Toggle password visibility"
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
                placeholder="Min 6 chars"
                value={regPassword}
                error={errors.password}
                onChange={(e) => setRegPassword(e.target.value)}
              />
              <Input
                label={t.confirmPasswordLabel}
                type={showRegPassword ? 'text' : 'password'}
                prefix={<Lock className="size-4" />}
                placeholder="Re-enter password"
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

            <p className="text-xs text-dark-300">
              {language === 'te'
                ? 'గమనిక: వినియోగదారులు 18+ సంవత్సరాలు నిండి ఉండాలి మరియు ఇతరుల తరపున సమస్యలు వారి అనుమతితో మాత్రమే నమోదు చేయాలి.'
                : 'Note: Users must be 18+ and report third-party issues only with that person’s consent.'}
            </p>

            <div className="flex flex-col gap-2">
              <Button type="submit" color="primary" isGlow className="w-full py-2.5">
                <span>{t.completeRegistration}</span>
                <ArrowRight className="size-4" />
              </Button>
              <Button
                color="neutral"
                variant="flat"
                className="w-full"
                onClick={() => {
                  setErrors({});
                  onSwitchMode('login');
                }}
              >
                {language === 'te'
                  ? 'ఇప్పటికే ఖాతా ఉందా? సైన్ ఇన్ చేయండి'
                  : 'Already have an account? Sign In'}
              </Button>
            </div>
          </form>
        )}
      </Card>
    </div>
  );
};
