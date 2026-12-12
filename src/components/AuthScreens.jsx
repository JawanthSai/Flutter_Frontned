import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Building2, CheckCircle2, Crown, Eye, EyeOff, Globe2, KeyRound, Lock, LogIn, Mail, Phone, RotateCcw, Send, ShieldAlert, ShieldCheck, Sparkles, User, UserPlus } from 'lucide-react';
import { DEMO_ADMIN, DEMO_SUPER_ADMIN, DEMO_USER } from '../data/demoData';
import { UI_COPY } from '../data/i18n';
import { isFirebaseConfigured } from '../lib/firebase';
import { formatRoleLabel, loginWithFirebaseRole, registerCitizenInFirebase, sendFirebasePasswordReset } from '../services/civicBackend';
import { ChainedLocationPicker } from './ChainedLocationPicker';
import { Avatar, Badge, Button, Card, Checkbox, Input } from './ui';
const ACCOUNTS_KEY = 'sv_demo_accounts_v1';
function loadStoredAccounts() {
    try {
        const raw = localStorage.getItem(ACCOUNTS_KEY);
        return raw ? JSON.parse(raw) : [];
    }
    catch {
        return [];
    }
}
function saveStoredAccount(account) {
    try {
        const existing = loadStoredAccounts().filter((a) => a.email.toLowerCase() !== account.email.toLowerCase());
        localStorage.setItem(ACCOUNTS_KEY, JSON.stringify([account, ...existing]));
    }
    catch {
        // Ignore storage errors
    }
}
function nameFromEmail(email, fallback) {
    const local = email.split('@')[0] || fallback;
    return local
        .replace(/[._-]+/g, ' ')
        .replace(/\b\w/g, (ch) => ch.toUpperCase())
        .trim();
}
const ROLE_CARDS = [
    {
        role: 'citizen',
        iconBg: 'bg-primary-500/15 text-primary-400 border-primary-500/30',
        badgeColor: 'primary',
        icon: <User className="size-5"/>,
        titleEn: 'Citizen',
        titleTe: 'పౌరుడు',
        descEn: 'Report civic issues & track resolution progress',
        descTe: 'సమస్యలు నమోదు చేయండి & పురోగతిని ట్రాక్ చేయండి',
        tagEn: 'Public',
        tagTe: 'పౌరులు'
    },
    {
        role: 'admin',
        iconBg: 'bg-info/15 text-info-lighter border-info/30',
        badgeColor: 'info',
        icon: <ShieldCheck className="size-5"/>,
        titleEn: 'Admin',
        titleTe: 'అడ్మిన్',
        descEn: 'Mandal & municipal officer verification desk',
        descTe: 'మండల & మున్సిపల్ అధికారి పరిశీలన డెస్క్',
        tagEn: 'Officer',
        tagTe: 'అధికారి'
    },
    {
        role: 'super_admin',
        iconBg: 'bg-warning/15 text-warning-lighter border-warning/30',
        badgeColor: 'warning',
        icon: <Crown className="size-5"/>,
        titleEn: 'Super Admin',
        titleTe: 'సూపర్ అడ్మిన్',
        descEn: 'State-wide 26-district oversight & escalations',
        descTe: '26 జిల్లాల రాష్ట్రవ్యాప్త పర్యవేక్షణ',
        tagEn: 'State',
        tagTe: 'రాష్ట్ర స్థాయి'
    }
];
export const AuthScreens = ({ mode, language, onToggleLanguage, onSwitchMode, onLoginSuccess, onDistrictHighlight, onToast }) => {
    const t = UI_COPY[language];
    // Separate "Login as" selector vs role-specific login screen
    const [selectedRole, setSelectedRole] = useState(null);
    const [loginMethod, setLoginMethod] = useState('email');
    const [submitting, setSubmitting] = useState(false);
    // Email & Password Login State
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [rememberMe, setRememberMe] = useState(true);
    const [forgotOpen, setForgotOpen] = useState(false);
    const [resetEmail, setResetEmail] = useState('');
    const [authError, setAuthError] = useState('');
    const [errors, setErrors] = useState({});
    // Mobile OTP State (Citizen only)
    const [phone, setPhone] = useState('');
    const [otpSent, setOtpSent] = useState(false);
    const [otp, setOtp] = useState('');
    // Citizen Register State
    const [fullName, setFullName] = useState('');
    const [regEmail, setRegEmail] = useState('');
    const [regPhone, setRegPhone] = useState('');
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
        setEmail('');
        setPassword('');
        setAuthError('');
        setErrors({});
        setOtpSent(false);
        setOtp('');
    };
    const handleBackToRolePicker = () => {
        setSelectedRole(null);
        setForgotOpen(false);
        setAuthError('');
        setErrors({});
        onSwitchMode('login');
    };
    const handleEmailLogin = async (e) => {
        e.preventDefault();
        if (!selectedRole)
            return;
        const nextErrors = {};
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
        setAuthError('');
        if (isFirebaseConfigured) {
            setSubmitting(true);
            try {
                const profile = await loginWithFirebaseRole(trimmedEmail, password, selectedRole, language);
                onToast(language === 'te'
                    ? `${formatRoleLabel(selectedRole, language)} గా స్వాగతం, ${profile.name}!`
                    : `Welcome, ${profile.name} (${formatRoleLabel(selectedRole, language)})`);
                onLoginSuccess(profile, rememberMe);
            }
            catch (err) {
                const msg = err instanceof Error
                    ? err.message
                    : language === 'te'
                        ? 'లాగిన్ విఫలమైంది. దయచేసి మళ్ళీ ప్రయత్నించండి.'
                        : 'Sign in failed. Please check your credentials.';
                setAuthError(msg);
            }
            finally {
                setSubmitting(false);
            }
            return;
        }
        // Local / Demo fallback when Firebase keys are not yet added to .env.local
        const stored = loadStoredAccounts().find((a) => a.email.toLowerCase() === trimmedEmail.toLowerCase());
        if (stored) {
            if (stored.password !== password) {
                setErrors({
                    password: language === 'te'
                        ? 'పాస్‌వర్డ్ సరిపోలలేదు. దయచేసి మళ్ళీ ప్రయత్నించండి.'
                        : 'Incorrect password for this registered account.'
                });
                return;
            }
            if (stored.profile.role !== selectedRole) {
                setAuthError(language === 'te'
                    ? `ఈ ఖాతా '${formatRoleLabel(stored.profile.role, language)}' కు చెందినది.`
                    : `This account is registered as ${formatRoleLabel(stored.profile.role, language)}.`);
                return;
            }
            onToast(language === 'te'
                ? `తిరిగి స్వాగతం, ${stored.profile.name}!`
                : `Welcome back, ${stored.profile.name}!`);
            onLoginSuccess(stored.profile, rememberMe);
            return;
        }
        const baseDemo = selectedRole === 'super_admin'
            ? DEMO_SUPER_ADMIN
            : selectedRole === 'admin'
                ? DEMO_ADMIN
                : DEMO_USER;
        const isDefaultDemo = trimmedEmail.toLowerCase() === (baseDemo.email || '').toLowerCase();
        const userProfile = isDefaultDemo
            ? { ...baseDemo, role: selectedRole, language }
            : {
                ...baseDemo,
                id: `${selectedRole}-${trimmedEmail.toLowerCase()}`,
                name: nameFromEmail(trimmedEmail, formatRoleLabel(selectedRole, language)),
                email: trimmedEmail,
                role: selectedRole,
                language
            };
        onToast(language === 'te'
            ? `${formatRoleLabel(selectedRole, language)} గా లాగిన్ అయ్యారు`
            : `Signed in as ${formatRoleLabel(selectedRole, language)}: ${userProfile.email}`);
        onLoginSuccess(userProfile, rememberMe);
    };
    const handleFillDemoAccount = () => {
        if (!selectedRole)
            return;
        const demoAccount = selectedRole === 'super_admin'
            ? DEMO_SUPER_ADMIN
            : selectedRole === 'admin'
                ? DEMO_ADMIN
                : DEMO_USER;
        setEmail(demoAccount.email || '');
        setPassword('Swayam@123');
        setAuthError('');
        setErrors({});
        onToast(language === 'te'
            ? `${formatRoleLabel(selectedRole, language)} డెమో వివరాలు నింపబడ్డాయి — సైన్ ఇన్ నొక్కండి`
            : `${formatRoleLabel(selectedRole, language)} demo credentials filled — click Sign In`);
    };
    const handleSendResetLink = async (e) => {
        e.preventDefault();
        if (!validateEmailFormat(resetEmail)) {
            onToast(language === 'te'
                ? 'సరైన ఈమెయిల్ నమోదు చేయండి'
                : 'Enter a valid email address to reset');
            return;
        }
        if (isFirebaseConfigured) {
            setSubmitting(true);
            try {
                await sendFirebasePasswordReset(resetEmail);
                setForgotOpen(false);
                onToast(language === 'te'
                    ? `${resetEmail} కు పాస్‌వర్డ్ రీసెట్ లింక్ పంపబడింది`
                    : `Password reset email sent to ${resetEmail}`);
                setResetEmail('');
            }
            catch (err) {
                setAuthError(err instanceof Error ? err.message : 'Unable to send reset email.');
            }
            finally {
                setSubmitting(false);
            }
            return;
        }
        setForgotOpen(false);
        onToast(language === 'te'
            ? `${resetEmail} కు పాస్‌వర్డ్ రీసెట్ లింక్ పంపబడింది (డెమో)`
            : `Password reset link sent to ${resetEmail} (demo)`);
        setResetEmail('');
    };
    const handleSendOtp = (e) => {
        e.preventDefault();
        const cleaned = phone.replace(/\D/g, '');
        if (cleaned.length !== 10) {
            setErrors({
                phone: language === 'te'
                    ? '10 అంకెల మొబైల్ నంబర్ నమోదు చేయండి'
                    : 'Please enter a valid 10-digit mobile number'
            });
            return;
        }
        setErrors({});
        setOtpSent(true);
        setOtp('456789');
        onToast(language === 'te'
            ? 'డెమో OTP 456789 పంపబడింది'
            : `Demo OTP 456789 sent to +91 ${cleaned}`);
    };
    const handleVerifyOtp = (e) => {
        e.preventDefault();
        if (otp.trim().length < 4) {
            onToast(language === 'te' ? 'సరైన OTP నమోదు చేయండి' : 'Enter the 6-digit demo OTP');
            return;
        }
        const cleaned = phone.replace(/\D/g, '') || '8328427659';
        onToast(language === 'te'
            ? 'OTP విజయవంతంగా ధృవీకరించబడింది!'
            : 'OTP verified successfully!');
        onLoginSuccess({
            ...DEMO_USER,
            role: 'citizen',
            phone: `+91 ${cleaned}`,
            language
        }, rememberMe);
    };
    const handleRegisterSubmit = async (e) => {
        e.preventDefault();
        const nextErrors = {};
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
            onToast(language === 'te'
                ? 'దయచేసి జిల్లాను ఎంచుకోండి'
                : 'Please select your district');
            return;
        }
        setErrors({});
        setAuthError('');
        if (isFirebaseConfigured) {
            setSubmitting(true);
            try {
                const created = await registerCitizenInFirebase({
                    name: fullName.trim(),
                    phone: `+91 ${regPhone.replace(/\D/g, '') || '9876543210'}`,
                    email: regEmail.trim(),
                    password: regPassword,
                    location: regLocation,
                    language
                });
                onToast(language === 'te'
                    ? `స్వాగతం ${created.name}! Firebase లో ఖాతా సృష్టించబడింది.`
                    : `Welcome ${created.name}! Citizen account created in Firebase.`);
                onLoginSuccess(created, true);
            }
            catch (err) {
                setAuthError(err instanceof Error
                    ? err.message
                    : 'Unable to register account in Firebase.');
            }
            finally {
                setSubmitting(false);
            }
            return;
        }
        const newUser = {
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
        onToast(language === 'te'
            ? `స్వాగతం ${newUser.name}! ఖాతా సృష్టించబడింది.`
            : `Welcome ${newUser.name}! Citizen account created and signed in.`);
        onLoginSuccess(newUser, true);
    };
    return (<main className="relative z-10 flex min-h-screen w-full">
      {/* Left Stage: Tailux SignInV2 Split Layout over Animated AP Map */}
      <div className="relative hidden flex-1 flex-col justify-between p-8 lg:flex xl:p-12">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Avatar name="Swayam Vikasam" size={11} initialColor="primary"/>
            <div>
              <p className="text-lg font-bold tracking-tight text-white">
                {t.appName}
              </p>
              <p className="text-xs text-dark-200">{t.tagline}</p>
            </div>
          </div>

          <Badge color="info" variant="soft" className="rounded-full px-3 py-1">
            <Sparkles className="size-3.5"/>
            <span>
              {language === 'te'
            ? 'ఆంధ్రప్రదేశ్ పౌర సేవా పోర్టల్'
            : 'Andhra Pradesh Civic Portal'}
            </span>
          </Badge>
        </div>

        <div className="max-w-md rounded-xl border border-dark-450/60 bg-dark-800/75 p-4 backdrop-blur-md">
          <p className="text-xs font-semibold tracking-wider text-info-lighter uppercase">
            {language === 'te'
            ? '26 జిల్లాలు · గ్రామీణ & పట్టణ సేవలు'
            : '26 Districts · Rural & Urban Civic Services'}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-dark-100">
            {language === 'te'
            ? 'ప్రజా సమస్యలను నమోదు చేయండి, స్థానిక అధికారులకు తక్షణమే పంపండి మరియు పరిష్కార పురోగతిని ట్రాక్ చేయండి.'
            : 'Report local civic issues, route them automatically to Mandal or Municipal authorities, and track every update live.'}
          </p>
        </div>
      </div>

      {/* Right Panel: Tailux Auth / SignIn Card Panel */}
      <div className="flex w-full flex-col justify-between border-l border-dark-600/80 bg-dark-800/92 px-5 py-6 backdrop-blur-xl sm:px-8 lg:max-w-[440px]">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 lg:hidden">
            <Avatar name="Swayam Vikasam" size={8} initialColor="primary"/>
            <span className="text-sm font-bold text-white">{t.appName}</span>
          </div>

          <div className="ml-auto flex items-center gap-2">
            <Button color="neutral" variant="outlined" className="px-2.5 py-1 text-xs" onClick={onToggleLanguage}>
              <Globe2 className="size-3.5"/>
              <span>{language === 'en' ? 'తెలుగు' : 'English'}</span>
            </Button>
          </div>
        </div>

        <div className="mx-auto flex w-full max-w-[26rem] grow flex-col justify-center py-6">
          {mode === 'register' ? (
        /* Screen 3: Citizen Registration Screen (Tailux Card Style) */
        <div>
              <div className="mb-4 flex items-center justify-between">
                <Button color="neutral" variant="flat" className="px-2.5 py-1.5 text-xs" onClick={() => {
                setErrors({});
                setSelectedRole('citizen');
                onSwitchMode('login');
            }}>
                  <ArrowLeft className="size-4"/>
                  <span>
                    {language === 'te' ? 'పౌరుడు లాగిన్‌కు వెళ్ళండి' : 'Back to Citizen Login'}
                  </span>
                </Button>
                <Badge color="info" variant="soft">
                  <User className="size-3"/>
                  <span>{t.citizen}</span>
                </Badge>
              </div>

              <div className="text-center">
                <h2 className="text-2xl font-semibold text-dark-50">
                  {t.register}
                </h2>
                <p className="mt-1 text-xs text-dark-300">
                  {language === 'te'
                ? 'మీ ఈమెయిల్, పాస్‌వర్డ్ మరియు ప్రాంత వివరాలు నమోదు చేయండి'
                : 'Set up your Citizen Email ID, password, and Rural/Urban location'}
                </p>
              </div>

              <Card skin="bordered" className="mt-5 rounded-xl border-dark-500/80 bg-dark-750/90 p-5 shadow-soft-dark sm:p-6">
                <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
                  {authError && (<div className="rounded-lg border border-error/40 bg-error/15 px-3 py-2 text-xs text-error-lighter">
                      {authError}
                    </div>)}

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <Input unstyled label={t.fullName} prefix={<User className="size-4"/>} className="rounded-lg bg-dark-900 px-3 py-2 text-dark-50 focus:ring-2 focus:ring-primary-500/60" placeholder={language === 'te' ? 'ఉదా: K.J' : 'e.g. Jaswanth'} value={fullName} error={errors.fullName} onChange={(e) => setFullName(e.target.value)}/>
                    <Input unstyled label={t.mobileLabel} type="tel" maxLength={10} prefix={<Phone className="size-4"/>} className="rounded-lg bg-dark-900 px-3 py-2 text-dark-50 focus:ring-2 focus:ring-primary-500/60" placeholder="9876543210" value={regPhone} onChange={(e) => setRegPhone(e.target.value.replace(/[^0-9]/g, ''))}/>
                  </div>

                  <Input unstyled label={t.emailLabel} type="email" prefix={<Mail className="size-4"/>} className="rounded-lg bg-dark-900 px-3 py-2 text-dark-50 focus:ring-2 focus:ring-primary-500/60" placeholder="you@example.com" value={regEmail} error={errors.email} onChange={(e) => setRegEmail(e.target.value)}/>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <Input unstyled label={t.passwordLabel} type={showRegPassword ? 'text' : 'password'} prefix={<Lock className="size-4"/>} suffix={<button type="button" aria-label="Toggle registration password" className="pointer-events-auto text-dark-300 hover:text-white" onClick={() => setShowRegPassword((v) => !v)}>
                          {showRegPassword ? (<EyeOff className="size-4"/>) : (<Eye className="size-4"/>)}
                        </button>} className="rounded-lg bg-dark-900 px-3 py-2 text-dark-50 focus:ring-2 focus:ring-primary-500/60" placeholder="Min 6 chars" value={regPassword} error={errors.password} onChange={(e) => setRegPassword(e.target.value)}/>
                    <Input unstyled label={t.confirmPasswordLabel} type={showRegPassword ? 'text' : 'password'} prefix={<Lock className="size-4"/>} className="rounded-lg bg-dark-900 px-3 py-2 text-dark-50 focus:ring-2 focus:ring-primary-500/60" placeholder="Confirm" value={confirmPassword} error={errors.confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)}/>
                  </div>

                  <ChainedLocationPicker language={language} value={regLocation} onChange={setRegLocation} onDistrictHighlight={onDistrictHighlight}/>

                  <Button type="submit" color="primary" isGlow disabled={submitting} className="h-10 w-full">
                    <UserPlus className="size-4"/>
                    <span>
                      {submitting
                ? language === 'te'
                    ? 'నమోదు అవుతోంది...'
                    : 'Creating Account...'
                : t.completeRegistration}
                    </span>
                  </Button>
                </form>
              </Card>
            </div>) : selectedRole === null ? (
        /* Screen 1: Separate "Login As" Role Selector Screen (Tailux Card) */
        <div>
              <div className="text-center">
                <div className="mx-auto flex size-14 items-center justify-center rounded-2xl border border-primary-500/40 bg-primary-500/15 text-primary-400 shadow-soft-dark">
                  <LogIn className="size-7"/>
                </div>
                <div className="mt-4">
                  <h2 className="text-2xl font-semibold text-dark-50">
                    {t.loginAsTitle}
                  </h2>
                  <p className="mt-1 text-xs text-dark-300">
                    {t.loginAsSubtitle}
                  </p>
                </div>
              </div>

              <Card skin="bordered" className="mt-5 rounded-xl border-dark-500/80 bg-dark-750/90 p-5 shadow-soft-dark sm:p-6">
                <div className="space-y-3">
                  {ROLE_CARDS.map((item) => (<Button key={item.role} unstyled className="group flex w-full items-center justify-between gap-3 rounded-xl border border-dark-500/80 bg-dark-900/75 p-3.5 text-left transition-all hover:border-primary-500/70 hover:bg-dark-800/90" onClick={() => handleSelectRole(item.role)}>
                      <div className="flex items-center gap-3.5">
                        <div className={`flex size-10 shrink-0 items-center justify-center rounded-lg border ${item.iconBg}`}>
                          {item.icon}
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-semibold text-white">
                              {language === 'te' ? item.titleTe : item.titleEn}
                            </span>
                            <Badge color={item.badgeColor} variant="soft">
                              {language === 'te' ? item.tagTe : item.tagEn}
                            </Badge>
                          </div>
                          <p className="mt-0.5 text-xs font-normal text-dark-300">
                            {language === 'te' ? item.descTe : item.descEn}
                          </p>
                        </div>
                      </div>
                      <ArrowRight className="size-4 shrink-0 text-dark-300 transition-transform group-hover:translate-x-0.5 group-hover:text-primary-400"/>
                    </Button>))}
                </div>
              </Card>
            </div>) : (
        /* Screen 2: Dedicated Role-Specific Login Screen (Citizen OR Admin OR Super Admin) */
        <div>
              <div className="mb-4 flex items-center justify-between gap-2">
                <Button color="neutral" variant="flat" className="px-2.5 py-1.5 text-xs" onClick={handleBackToRolePicker}>
                  <ArrowLeft className="size-4"/>
                  <span>{t.switchRole}</span>
                </Button>

                {activeRoleMeta && (<Badge color={activeRoleMeta.badgeColor} variant="soft">
                    {activeRoleMeta.icon}
                    <span>
                      {language === 'te'
                    ? activeRoleMeta.titleTe
                    : activeRoleMeta.titleEn}
                    </span>
                  </Badge>)}
              </div>

              <div className="text-center">
                <div className="mx-auto flex size-14 items-center justify-center rounded-2xl border border-dark-500 bg-dark-750 text-primary-400 shadow-soft-dark">
                  {activeRoleMeta?.icon}
                </div>
                <div className="mt-3">
                  <h2 className="text-2xl font-semibold text-dark-50">
                    {selectedRole === 'super_admin'
                ? language === 'te'
                    ? 'సూపర్ అడ్మిన్ లాగిన్'
                    : 'Super Admin Sign In'
                : selectedRole === 'admin'
                    ? language === 'te'
                        ? 'అడ్మిన్ లాగిన్'
                        : 'Admin Sign In'
                    : language === 'te'
                        ? 'పౌరుడు లాగిన్'
                        : 'Citizen Sign In'}
                  </h2>
                  <p className="mt-1 text-xs text-dark-300">
                    {selectedRole === 'super_admin'
                ? language === 'te'
                    ? 'రాష్ట్ర నియంత్రణ & పర్యవేక్షణ ఖాతాతో కొనసాగండి'
                    : 'Sign in with your State Command Super Admin credentials'
                : selectedRole === 'admin'
                    ? language === 'te'
                        ? 'మండల / మున్సిపల్ అడ్మిన్ ఖాతాతో కొనసాగండి'
                        : 'Sign in with your Department or Mandal Admin credentials'
                    : t.loginSubtitle}
                  </p>
                </div>
              </div>

              <Card skin="bordered" className="mt-5 rounded-xl border-dark-500/80 bg-dark-750/90 p-5 shadow-soft-dark sm:p-6">
                {/* Citizen supports Email/Password or Mobile OTP */}
                {selectedRole === 'citizen' && (<div className="mb-5 grid grid-cols-2 gap-1.5 rounded-lg border border-dark-500 bg-dark-900 p-1">
                    <Button variant={loginMethod === 'email' ? 'filled' : 'flat'} color={loginMethod === 'email' ? 'primary' : 'neutral'} className="py-1.5 text-xs" onClick={() => {
                    setLoginMethod('email');
                    setErrors({});
                    setAuthError('');
                }}>
                      <Mail className="size-3.5"/>
                      <span>{t.emailTab}</span>
                    </Button>
                    <Button variant={loginMethod === 'otp' ? 'filled' : 'flat'} color={loginMethod === 'otp' ? 'primary' : 'neutral'} className="py-1.5 text-xs" onClick={() => {
                    setLoginMethod('otp');
                    setErrors({});
                    setAuthError('');
                }}>
                      <Phone className="size-3.5"/>
                      <span>{t.otpTab}</span>
                    </Button>
                  </div>)}

                {selectedRole === 'admin' && (<div className="mb-4 flex items-start gap-2.5 rounded-lg border border-secondary/30 bg-secondary/10 p-3 text-xs text-dark-100">
                    <Building2 className="mt-0.5 size-4 shrink-0 text-secondary-lighter"/>
                    <span>
                      {language === 'te'
                    ? 'మండల మరియు మున్సిపల్ అధికారుల కోసం మాత్రమే ఈ ప్రత్యేక లాగిన్.'
                    : 'Dedicated portal for Mandal & Municipal Admins. Role is verified per account.'}
                    </span>
                  </div>)}

                {selectedRole === 'super_admin' && (<div className="mb-4 flex items-start gap-2.5 rounded-lg border border-warning/35 bg-warning/10 p-3 text-xs text-warning-lighter">
                    <ShieldAlert className="mt-0.5 size-4 shrink-0"/>
                    <span>
                      {language === 'te'
                    ? 'రాష్ట్ర స్థాయి సూపర్ అడ్మిన్ ప్రవేశం — అన్ని చర్యలు నమోదు చేయబడతాయి.'
                    : 'Restricted State-Level Super Admin portal. All governance actions are audited.'}
                    </span>
                  </div>)}

                {authError && (<div className="mb-4 rounded-lg border border-error/45 bg-error/15 px-3 py-2 text-xs text-error-lighter">
                    {authError}
                  </div>)}

                {selectedRole !== 'citizen' || loginMethod === 'email' ? (forgotOpen ? (<form onSubmit={handleSendResetLink} className="space-y-4">
                      <Input unstyled label={t.emailLabel} type="email" prefix={<Mail className="size-4.5"/>} className="rounded-lg bg-dark-900 px-3 py-2.5 text-dark-50 transition-colors placeholder:text-dark-300 focus:ring-2 focus:ring-primary-500/60" placeholder="you@example.com" value={resetEmail} onChange={(e) => setResetEmail(e.target.value)}/>
                      <div className="flex gap-2">
                        <Button type="submit" color="primary" disabled={submitting} className="h-10 flex-1">
                          <Send className="size-4"/>
                          <span>
                            {language === 'te'
                    ? 'రీసెట్ లింక్ పంపండి'
                    : 'Send Reset Link'}
                          </span>
                        </Button>
                        <Button color="neutral" variant="outlined" onClick={() => setForgotOpen(false)}>
                          <RotateCcw className="size-4"/>
                          <span>{language === 'te' ? 'వెనుకకు' : 'Back'}</span>
                        </Button>
                      </div>
                    </form>) : (<form onSubmit={handleEmailLogin} className="space-y-4">
                      <Input unstyled label={t.emailLabel} type="email" autoComplete="email" prefix={<Mail className="size-4.5"/>} className="rounded-lg bg-dark-900 px-3 py-2.5 text-dark-50 transition-colors placeholder:text-dark-300 focus:ring-2 focus:ring-primary-500/60" placeholder={selectedRole === 'super_admin'
                    ? 'superadmin@apcivic.gov.in'
                    : selectedRole === 'admin'
                        ? 'admin@apcivic.gov.in'
                        : 'citizen@example.com'} value={email} error={errors.email} onChange={(e) => setEmail(e.target.value)}/>

                      <Input unstyled label={t.passwordLabel} type={showPassword ? 'text' : 'password'} autoComplete="current-password" prefix={<Lock className="size-4.5"/>} suffix={<Button isIcon unstyled type="button" aria-label="Toggle password visibility" className="pointer-events-auto text-dark-300 hover:text-white" onClick={() => setShowPassword((v) => !v)}>
                            {showPassword ? (<EyeOff className="size-4"/>) : (<Eye className="size-4"/>)}
                          </Button>} className="rounded-lg bg-dark-900 px-3 py-2.5 text-dark-50 transition-colors placeholder:text-dark-300 focus:ring-2 focus:ring-primary-500/60" placeholder="Enter Password" value={password} error={errors.password} onChange={(e) => setPassword(e.target.value)}/>

                      <div className="flex items-center justify-between gap-2 pt-0.5">
                        <Checkbox checked={rememberMe} color="primary" onChange={(e) => setRememberMe(e.target.checked)} label={t.rememberMe}/>
                        <Button variant="flat" color="neutral" className="px-2 py-1 text-xs" onClick={() => {
                    setResetEmail(email);
                    setForgotOpen(true);
                }}>
                          <KeyRound className="size-3.5"/>
                          <span>{t.forgotPassword}</span>
                        </Button>
                      </div>

                      <Button type="submit" color="primary" isGlow disabled={submitting} className="mt-2 h-10 w-full">
                        <LogIn className="size-4"/>
                        <span>
                          {submitting
                    ? language === 'te'
                        ? 'సైన్ ఇన్ అవుతోంది...'
                        : 'Signing In...'
                    : t.signIn}
                        </span>
                      </Button>
                    </form>)) : (<form onSubmit={otpSent ? handleVerifyOtp : handleSendOtp} className="space-y-4">
                    <Input unstyled label={t.mobileLabel} type="tel" maxLength={10} prefix={<Phone className="size-4"/>} className="rounded-lg bg-dark-900 px-3 py-2.5 text-dark-50 transition-colors placeholder:text-dark-300 focus:ring-2 focus:ring-primary-500/60" value={phone} error={errors.phone} onChange={(e) => setPhone(e.target.value.replace(/[^0-9]/g, ''))} placeholder="8328427659"/>

                    {otpSent && (<div className="space-y-1.5">
                        <Input unstyled label={language === 'te'
                        ? 'OTP నమోదు చేయండి (డెమో: 456789)'
                        : 'Enter 6-Digit OTP (Demo: 456789)'} maxLength={6} prefix={<KeyRound className="size-4"/>} className="rounded-lg bg-dark-900 px-3 py-2.5 text-dark-50 transition-colors placeholder:text-dark-300 focus:ring-2 focus:ring-primary-500/60" value={otp} onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, ''))} placeholder="456789"/>
                        <div className="flex items-center gap-1.5 text-xs text-success-lighter">
                          <CheckCircle2 className="size-3.5"/>
                          <span>
                            {language === 'te'
                        ? 'మీ మొబైల్‌కు డెమో OTP పంపబడింది'
                        : 'Demo OTP sent to your mobile.'}
                          </span>
                        </div>
                      </div>)}

                    <Button type="submit" color="primary" isGlow className="h-10 w-full">
                      {otpSent ? (<CheckCircle2 className="size-4"/>) : (<Send className="size-4"/>)}
                      <span>{otpSent ? t.verifyOtp : t.sendOtp}</span>
                    </Button>
                  </form>)}

                {/* Only Citizens can self-register */}
                {selectedRole === 'citizen' && (<div className="mt-4 flex items-center justify-center gap-1.5 text-xs">
                    <span className="text-dark-300">
                      {language === 'te' ? 'ఖాతా లేదా?' : "Don't have an account?"}
                    </span>
                    <Button variant="flat" color="primary" className="px-2 py-1 text-xs" onClick={() => {
                    setErrors({});
                    setAuthError('');
                    onSwitchMode('register');
                }}>
                      <UserPlus className="size-3.5"/>
                      <span>{t.register}</span>
                    </Button>
                  </div>)}

                {/* Demo quick-fill only when Firebase Web keys are not yet populated */}
                {!isFirebaseConfigured && (<>
                    <div className="my-5 flex items-center text-[11px] text-dark-300">
                      <div className="h-px flex-1 bg-dark-500"/>
                      <span className="mx-3">OR</span>
                      <div className="h-px flex-1 bg-dark-500"/>
                    </div>

                    <Button color="neutral" variant="outlined" className="h-10 w-full text-xs" onClick={handleFillDemoAccount}>
                      {selectedRole === 'super_admin' ? (<Crown className="size-3.5 text-warning-lighter"/>) : selectedRole === 'admin' ? (<ShieldCheck className="size-3.5 text-secondary-lighter"/>) : (<Sparkles className="size-3.5 text-primary-400"/>)}
                      <span>
                        {selectedRole === 'super_admin'
                    ? language === 'te'
                        ? 'డెమో సూపర్ అడ్మిన్ ఖాతా నింపండి'
                        : 'Use Demo Super Admin (superadmin@apcivic.gov.in)'
                    : selectedRole === 'admin'
                        ? language === 'te'
                            ? 'డెమో అడ్మిన్ ఖాతా నింపండి'
                            : 'Use Demo Admin (admin.ntr@apcivic.gov.in)'
                        : t.demoQuickLogin}
                      </span>
                    </Button>
                  </>)}
              </Card>
            </div>)}
        </div>

        <div className="flex justify-center text-xs text-dark-300">
          <span>Privacy Notice</span>
          <div className="mx-2.5 my-0.5 w-px bg-dark-500"/>
          <span>Terms of Service</span>
        </div>
      </div>
    </main>);
};
