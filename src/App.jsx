import React, { useEffect, useMemo, useState } from 'react';
import { Compass, Crown, FilePlus2, Globe2, Home, ListChecks, LogOut, Menu, Plus, Search, ShieldCheck, User, UserCircle2, X } from 'lucide-react';
import { Toaster, toast } from 'sonner';
import { AndhraPradeshMapBackground } from './components/AndhraPradeshMapBackground';
import { AuthScreens } from './components/AuthScreens';
import { HomeScreen } from './components/HomeScreen';
import { IssueDetailScreen } from './components/IssueDetailScreen';
import { IssuesScreen } from './components/IssuesScreen';
import { ProfileScreen } from './components/ProfileScreen';
import { ReportIssueScreen } from './components/ReportIssueScreen';
import { Avatar, Badge, Button, Card } from './components/ui';
import { getLocationName } from './data/apLocations';
import { DEMO_USER, INITIAL_ISSUES } from './data/demoData';
import { STATUS_META, UI_COPY } from './data/i18n';
import { isFirebaseConfigured } from './lib/firebase';
import { addCommentInFirebase, createIssueInFirebase, formatRoleLabel, signOutFirebase, subscribeFirebaseAuth, subscribeIssuesFromFirebase, toggleSupportInFirebase, updateIssueStatusInFirebase, updateUserProfileLocationInFirebase } from './services/civicBackend';
const SESSION_KEY = 'sv_session_v1';
function loadSavedSession() {
    try {
        const raw = localStorage.getItem(SESSION_KEY);
        return raw ? JSON.parse(raw) : null;
    }
    catch {
        return null;
    }
}
export function App() {
    const initialSession = useMemo(() => loadSavedSession(), []);
    const [language, setLanguage] = useState(initialSession?.language ?? 'en');
    const [user, setUser] = useState(initialSession ?? DEMO_USER);
    const [isAuthenticated, setIsAuthenticated] = useState(Boolean(initialSession));
    const [screen, setScreen] = useState(initialSession ? 'home' : 'login');
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
    const [interactiveMapMode, setInteractiveMapMode] = useState(false);
    const [issues, setIssues] = useState(INITIAL_ISSUES);
    const [selectedIssueId, setSelectedIssueId] = useState(INITIAL_ISSUES[0].id);
    const [focusedDistrictId, setFocusedDistrictId] = useState((initialSession ?? DEMO_USER).location.districtId);
    const [districtFilter, setDistrictFilter] = useState('all');
    const t = UI_COPY[language];
    const showToast = (msg) => {
        toast.success(msg);
    };
    useEffect(() => {
        if (!isFirebaseConfigured)
            return;
        const unsub = subscribeFirebaseAuth((fbProfile) => {
            if (fbProfile) {
                setUser(fbProfile);
                setFocusedDistrictId(fbProfile.location.districtId);
                setIsAuthenticated(true);
                setScreen((curr) => curr === 'login' || curr === 'register' ? 'home' : curr);
            }
        });
        return unsub;
    }, []);
    useEffect(() => {
        if (!isFirebaseConfigured || !isAuthenticated)
            return;
        const unsub = subscribeIssuesFromFirebase(user.id, (remoteIssues) => {
            if (remoteIssues.length > 0) {
                setIssues(remoteIssues);
            }
        });
        return unsub;
    }, [isAuthenticated, user.id]);
    const roleIcon = (role) => {
        if (role === 'super_admin')
            return <Crown className="size-3.5"/>;
        if (role === 'admin')
            return <ShieldCheck className="size-3.5"/>;
        return <User className="size-3.5"/>;
    };
    const roleBadgeColor = (role) => {
        if (role === 'super_admin')
            return 'warning';
        if (role === 'admin')
            return 'secondary';
        return 'info';
    };
    const isCitizen = user.role === 'citizen';
    const scopedIssues = useMemo(() => {
        if (user.role === 'admin') {
            if (user.location.locationType === 'rural' && user.location.mandalId) {
                return issues.filter((i) => i.location.mandalId === user.location.mandalId);
            }
            if (user.location.locationType === 'urban' && user.location.cityId) {
                return issues.filter((i) => i.location.cityId === user.location.cityId);
            }
            return issues.filter((i) => i.location.districtId === user.location.districtId);
        }
        return issues;
    }, [issues, user.role, user.location.locationType, user.location.mandalId, user.location.cityId, user.location.districtId]);
    const selectedIssue = useMemo(() => scopedIssues.find((i) => i.id === selectedIssueId) ??
        issues.find((i) => i.id === selectedIssueId) ??
        scopedIssues[0] ??
        issues[0], [scopedIssues, issues, selectedIssueId]);
    const persistIfRemembered = (updated) => {
        try {
            if (localStorage.getItem(SESSION_KEY)) {
                localStorage.setItem(SESSION_KEY, JSON.stringify(updated));
            }
        }
        catch {
            // Ignore storage errors
        }
    };
    const handleLoginSuccess = (loggedInUser, rememberMe) => {
        setUser(loggedInUser);
        if (loggedInUser.role === 'super_admin') {
            setFocusedDistrictId(null);
            setDistrictFilter('all');
        }
        else {
            setFocusedDistrictId(loggedInUser.location.districtId);
            setDistrictFilter(loggedInUser.role === 'admin' ? loggedInUser.location.districtId : 'all');
        }
        if (rememberMe) {
            try {
                localStorage.setItem(SESSION_KEY, JSON.stringify(loggedInUser));
            }
            catch {
                // Ignore storage errors
            }
        }
        else {
            localStorage.removeItem(SESSION_KEY);
        }
        setIsAuthenticated(true);
        setScreen('home');
    };
    const handleLogout = async () => {
        localStorage.removeItem(SESSION_KEY);
        if (isFirebaseConfigured) {
            await signOutFirebase();
        }
        setIsAuthenticated(false);
        setInteractiveMapMode(false);
        setMobileDrawerOpen(false);
        setScreen('login');
        showToast(language === 'te' ? 'లాగ్ అవుట్ అయింది' : 'Signed out');
    };
    const handleSupportIssue = (issueId) => {
        const target = issues.find((i) => i.id === issueId);
        if (isFirebaseConfigured && target) {
            void toggleSupportInFirebase(target, user.id);
        }
        setIssues((prev) => prev.map((issue) => {
            if (issue.id !== issueId)
                return issue;
            const already = Boolean(issue.supportedByMe);
            return {
                ...issue,
                supportedByMe: !already,
                supportCount: already
                    ? Math.max(0, issue.supportCount - 1)
                    : issue.supportCount + 1
            };
        }));
        showToast(language === 'te'
            ? 'మీ మద్దతు నమోదు చేయబడింది'
            : 'Issue support count updated');
    };
    const handleCreateIssue = async (newIssue) => {
        if (isFirebaseConfigured) {
            try {
                const remoteId = await createIssueInFirebase(newIssue);
                if (remoteId) {
                    const saved = { ...newIssue, id: remoteId };
                    setIssues((prev) => [saved, ...prev]);
                    setSelectedIssueId(remoteId);
                    setScreen('detail');
                    showToast(language === 'te'
                        ? 'ప్రజా సమస్య Firebase లో నమోదు చేయబడింది!'
                        : 'Public issue saved to Firebase and routed!');
                    return;
                }
            }
            catch {
                // Fallback to local state if Firestore write fails
            }
        }
        setIssues((prev) => [newIssue, ...prev]);
        setSelectedIssueId(newIssue.id);
        setScreen('detail');
        showToast(language === 'te'
            ? 'ప్రజా సమస్య విజయవంతంగా నమోదు చేయబడింది!'
            : 'Public issue submitted and routed to local authority!');
    };
    const handleAddComment = (issueId, text) => {
        const comment = {
            id: `cmt-${Date.now()}`,
            userId: user.id,
            authorName: user.name,
            authorRole: user.role,
            text,
            createdAt: 'Just now'
        };
        if (isFirebaseConfigured) {
            void addCommentInFirebase(issueId, comment);
        }
        setIssues((prev) => prev.map((issue) => {
            if (issue.id !== issueId)
                return issue;
            return {
                ...issue,
                comments: [...issue.comments, comment]
            };
        }));
        showToast(language === 'te' ? 'వ్యాఖ్య జోడించబడింది' : 'Comment added');
    };
    const handleUpdateStatus = (issueId, nextStatus, note) => {
        const updateEntry = {
            id: `upd-${Date.now()}`,
            status: nextStatus,
            note,
            changedBy: `${user.name} (${formatRoleLabel(user.role, language)})`,
            changedByRole: user.role,
            changedAt: 'Just now'
        };
        if (isFirebaseConfigured) {
            void updateIssueStatusInFirebase(issueId, nextStatus, updateEntry);
        }
        setIssues((prev) => prev.map((issue) => {
            if (issue.id !== issueId)
                return issue;
            return {
                ...issue,
                status: nextStatus,
                updatedAt: 'Just now',
                updates: [...issue.updates, updateEntry]
            };
        }));
        showToast(`${language === 'te' ? 'స్థితి మార్చబడింది:' : 'Status updated:'} ${language === 'te'
            ? STATUS_META[nextStatus].te
            : STATUS_META[nextStatus].en}`);
    };
    const handleUpdateLocation = (location) => {
        if (isFirebaseConfigured) {
            void updateUserProfileLocationInFirebase(user.id, location);
        }
        setUser((prev) => {
            const next = {
                ...prev,
                userType: location.locationType,
                location
            };
            persistIfRemembered(next);
            return next;
        });
        if (location.districtId) {
            setFocusedDistrictId(location.districtId);
        }
    };
    const handleMapDistrictSelect = (districtId) => {
        setFocusedDistrictId(districtId);
        if (districtId) {
            setDistrictFilter(districtId);
            showToast(`${getLocationName(districtId, language)} · ${language === 'te' ? 'జిల్లా ఎంచుకోబడింది' : 'District focused on AP Map'}`);
        }
        else {
            setDistrictFilter('all');
        }
    };
    const navItems = useMemo(() => {
        const items = [
            { id: 'home', label: t.home, icon: <Home className="size-4.5"/> },
            {
                id: 'issues',
                label: user.role === 'admin'
                    ? language === 'te'
                        ? 'మండల సమస్యలు'
                        : 'Mandal Issues'
                    : user.role === 'super_admin'
                        ? language === 'te'
                            ? 'రాష్ట్ర సమస్యలు'
                            : 'State Issues'
                        : t.issues,
                icon: <ListChecks className="size-4.5"/>
            }
        ];
        if (isCitizen) {
            items.push({
                id: 'report',
                label: t.reportIssue,
                icon: <FilePlus2 className="size-4.5"/>
            });
        }
        items.push({
            id: 'profile',
            label: t.profile,
            icon: <UserCircle2 className="size-4.5"/>
        });
        return items;
    }, [t.home, t.issues, t.reportIssue, t.profile, user.role, language, isCitizen]);
    const activeScreenTitle = screen === 'detail'
        ? selectedIssue?.id || t.details
        : navItems.find((n) => n.id === screen)?.label || t.home;
    return (<div className="relative min-h-screen overflow-x-hidden">
      <Toaster theme="dark" position="bottom-center" richColors/>

      {/* Animated Andhra Pradesh Map Background */}
      <AndhraPradeshMapBackground language={language} issues={scopedIssues} selectedDistrictId={focusedDistrictId} interactiveMode={interactiveMapMode} splitAuthView={!isAuthenticated} onSelectDistrict={handleMapDistrictSelect}/>

      {/* Unauthenticated: Tailux SignInV2 Split Layout */}
      {!isAuthenticated ? (<AuthScreens mode={screen === 'register' ? 'register' : 'login'} language={language} onToggleLanguage={() => setLanguage((l) => (l === 'en' ? 'te' : 'en'))} onSwitchMode={(m) => setScreen(m)} onLoginSuccess={handleLoginSuccess} onDistrictHighlight={(id) => setFocusedDistrictId(id)} onToast={showToast}/>) : (
        /* Authenticated: Tailux MainLayout (Sidebar + Header + Content Grid) */
        <div className="relative z-10 flex min-h-screen">
          {/* Desktop Persistent Sidebar (matches demo2-main MainLayout/Sidebar) */}
          {sidebarOpen && !interactiveMapMode && (<aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-dark-600/80 bg-dark-900/90 backdrop-blur-xl lg:flex">
              <div>
                <div className="flex h-[65px] cursor-pointer items-center gap-3 border-b border-dark-600/70 px-5" onClick={() => setScreen('home')}>
                  <Avatar name="Swayam Vikasam" size={9} initialColor="primary"/>
                  <div>
                    <div className="text-sm font-bold text-white">
                      {t.appName}
                    </div>
                    <div className="text-[11px] text-dark-300">{t.tagline}</div>
                  </div>
                </div>

                <div className="px-3 py-4">
                  <div className="px-3 pb-2 text-[11px] font-semibold tracking-wider text-dark-300 uppercase">
                    {language === 'te' ? 'నావిగేషన్' : 'Navigation'}
                  </div>
                  <nav className="space-y-1">
                    {navItems.map((item) => {
                    const active = screen === item.id;
                    return (<Button key={item.id} color={active ? 'primary' : 'neutral'} variant={active ? 'soft' : 'flat'} className="w-full justify-start px-3 py-2.5 text-sm" onClick={() => setScreen(item.id)}>
                          {item.icon}
                          <span>{item.label}</span>
                        </Button>);
                })}
                    <Button color={interactiveMapMode ? 'info' : 'neutral'} variant={interactiveMapMode ? 'soft' : 'flat'} className="w-full justify-start px-3 py-2.5 text-sm" onClick={() => setInteractiveMapMode(true)}>
                      <Compass className="size-4.5"/>
                      <span>
                        {language === 'te' ? 'లైవ్ AP మ్యాప్' : 'Live AP Map'}
                      </span>
                    </Button>
                  </nav>
                </div>
              </div>

              {/* Sidebar Bottom Profile Card */}
              <div className="border-t border-dark-600/70 p-4">
                <div className="flex items-center gap-2.5">
                  <Avatar name={user.name} size={9} initialColor="secondary"/>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-xs font-bold text-white">
                      {user.name}
                    </div>
                    <div className="truncate text-[11px] text-dark-300">
                      {user.email || user.phone}
                    </div>
                  </div>
                  <Button isIcon color="error" variant="flat" className="size-8 shrink-0" title={t.logout} onClick={handleLogout}>
                    <LogOut className="size-4"/>
                  </Button>
                </div>
                <div className="mt-2.5 flex items-center justify-between text-[11px]">
                  <Badge color="info" variant="soft">
                    {focusedDistrictId
                    ? getLocationName(focusedDistrictId, language)
                    : t.allDistricts}
                  </Badge>
                  <Badge color={roleBadgeColor(user.role)} variant="outlined">
                    {roleIcon(user.role)}
                    <span>{formatRoleLabel(user.role, language)}</span>
                  </Badge>
                </div>
              </div>
            </aside>)}

          {/* Mobile Drawer */}
          {mobileDrawerOpen && (<div className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs lg:hidden" onClick={() => setMobileDrawerOpen(false)}>
              <aside className="flex h-full w-72 flex-col justify-between border-r border-dark-600/80 bg-dark-900/95 p-5" onClick={(e) => e.stopPropagation()}>
                <div>
                  <div className="flex items-center justify-between border-b border-dark-600/70 pb-4">
                    <div className="flex items-center gap-2.5">
                      <Avatar name="Swayam Vikasam" size={8} initialColor="primary"/>
                      <div>
                        <strong className="block text-sm text-white">
                          {t.appName}
                        </strong>
                        <small className="text-xs text-dark-300">
                          {t.tagline}
                        </small>
                      </div>
                    </div>
                    <Button isIcon variant="flat" className="size-8" onClick={() => setMobileDrawerOpen(false)}>
                      <X className="size-4"/>
                    </Button>
                  </div>

                  <nav className="mt-4 flex flex-col gap-1.5">
                    {navItems.map((item) => (<Button key={item.id} color={screen === item.id ? 'primary' : 'neutral'} variant={screen === item.id ? 'soft' : 'flat'} className="w-full justify-start" onClick={() => {
                        setScreen(item.id);
                        setInteractiveMapMode(false);
                        setMobileDrawerOpen(false);
                    }}>
                        {item.icon}
                        <span>{item.label}</span>
                      </Button>))}
                  </nav>
                </div>

                <Button color="error" variant="soft" onClick={handleLogout}>
                  <LogOut className="size-4"/>
                  <span>{t.logout}</span>
                </Button>
              </aside>
            </div>)}

          {/* Right Main Column: Header + Content */}
          <div className="flex min-w-0 flex-1 flex-col">
            {/* Tailux MainLayout Sticky Header */}
            <header className="sticky top-0 z-20 flex h-[65px] shrink-0 items-center justify-between gap-3 border-b border-dark-600/80 bg-dark-900/80 px-4 backdrop-blur-md sm:px-6">
              <div className="flex items-center gap-3">
                <Button isIcon variant="flat" className="size-9 lg:hidden" aria-label="Open menu" onClick={() => setMobileDrawerOpen(true)}>
                  <Menu className="size-5"/>
                </Button>
                <Button isIcon variant="flat" className="hidden size-9 lg:inline-flex" aria-label="Toggle sidebar" onClick={() => setSidebarOpen((s) => !s)}>
                  <Menu className="size-5"/>
                </Button>

                <span className="text-sm font-semibold text-white">
                  {activeScreenTitle}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {/* Tailux-style pill Search button */}
                <button type="button" onClick={() => {
                setInteractiveMapMode(false);
                setScreen('issues');
            }} className="hidden h-8 w-56 items-center justify-between gap-2 rounded-full border border-dark-500 px-3 text-xs text-dark-300 transition hover:border-dark-400 md:flex">
                  <span className="flex items-center gap-2">
                    <Search className="size-3.5"/>
                    <span>
                      {language === 'te' ? 'సమస్యలు వెతకండి...' : 'Search issues...'}
                    </span>
                  </span>
                  <span className="rounded bg-dark-700 px-1.5 py-0.5 text-[10px] text-dark-200">
                    /
                  </span>
                </button>

                <Button color={interactiveMapMode ? 'info' : 'neutral'} variant={interactiveMapMode ? 'soft' : 'outlined'} className="px-3 py-1.5 text-xs" onClick={() => setInteractiveMapMode((v) => !v)}>
                  <Compass className="size-3.5"/>
                  <span className="hidden sm:inline">
                    {interactiveMapMode
                ? language === 'te'
                    ? 'కార్డులు చూపించు'
                    : 'Show UI'
                : language === 'te'
                    ? 'AP మ్యాప్'
                    : 'AP Map'}
                  </span>
                </Button>

                <Badge color={roleBadgeColor(user.role)} variant="soft" className="px-2.5 py-1 text-xs">
                  {roleIcon(user.role)}
                  <span className="hidden sm:inline">
                    {formatRoleLabel(user.role, language)}
                  </span>
                </Badge>

                <Button color="neutral" variant="outlined" className="px-3 py-1.5 text-xs" onClick={() => setLanguage((l) => (l === 'en' ? 'te' : 'en'))}>
                  <Globe2 className="size-3.5"/>
                  <span>{language === 'en' ? 'తెలుగు' : 'English'}</span>
                </Button>
              </div>
            </header>

            {interactiveMapMode ? (<div className="fixed bottom-6 left-1/2 z-20 w-[min(740px,94vw)] -translate-x-1/2">
                <Card className="flex flex-wrap items-center justify-between gap-3 p-4">
                  <div>
                    <strong className="text-sm text-white">
                      {language === 'te'
                    ? 'ఆంధ్రప్రదేశ్ లైవ్ యానిమేటెడ్ మ్యాప్'
                    : 'Andhra Pradesh Live Animated Map'}
                    </strong>
                    <p className="text-xs text-dark-200">
                      {language === 'te'
                    ? 'ఏదైనా జిల్లాపై క్లిక్ చేసి ఆ జిల్లా సమస్యలను చూడండి'
                    : 'Click any pulsing district beacon to filter issues or highlight hubs'}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    {focusedDistrictId && (<Button color="primary" isGlow className="px-3.5 py-1.5 text-xs" onClick={() => {
                        setDistrictFilter(focusedDistrictId);
                        setInteractiveMapMode(false);
                        setScreen('issues');
                    }}>
                        {language === 'te'
                        ? `${getLocationName(focusedDistrictId, language)} సమస్యలు చూడండి`
                        : `View ${getLocationName(focusedDistrictId, language)} Issues`}
                      </Button>)}
                    <Button color="neutral" variant="outlined" className="px-3.5 py-1.5 text-xs" onClick={() => setInteractiveMapMode(false)}>
                      {language === 'te' ? 'డ్యాష్‌బోర్డ్' : 'Back to UI'}
                    </Button>
                  </div>
                </Card>
              </div>) : (<main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 pb-24 sm:px-6">
                {screen === 'home' && (<HomeScreen language={language} user={user} issues={scopedIssues} focusedDistrictId={focusedDistrictId} interactiveMapMode={interactiveMapMode} onToggleInteractiveMap={() => setInteractiveMapMode(true)} onFocusDistrict={setFocusedDistrictId} onNavigate={setScreen} onOpenDistrictIssues={(distId) => {
                        setFocusedDistrictId(distId);
                        setDistrictFilter(distId);
                        setScreen('issues');
                    }}/>)}

                {(screen === 'issues' || (screen === 'report' && !isCitizen)) && (<IssuesScreen language={language} user={user} issues={scopedIssues} selectedDistrictFilter={districtFilter} onChangeDistrictFilter={(id) => {
                        setDistrictFilter(id);
                        setFocusedDistrictId(id === 'all' ? null : id);
                    }} onSelectIssue={(id) => {
                        const found = scopedIssues.find((i) => i.id === id);
                        if (found)
                            setFocusedDistrictId(found.location.districtId);
                        setSelectedIssueId(id);
                        setScreen('detail');
                    }} onSupportIssue={handleSupportIssue}/>)}

                {screen === 'report' && isCitizen && (<ReportIssueScreen language={language} user={user} existingIssues={issues} onDistrictHighlight={(id) => setFocusedDistrictId(id)} onCreateIssue={handleCreateIssue} onSupportExisting={handleSupportIssue} onToast={showToast}/>)}

                {screen === 'detail' && selectedIssue && (<IssueDetailScreen language={language} user={user} issue={selectedIssue} onBack={() => setScreen('issues')} onSupportIssue={handleSupportIssue} onAddComment={handleAddComment} onUpdateStatus={handleUpdateStatus}/>)}

                {screen === 'profile' && (<ProfileScreen language={language} user={user} onChangeLanguage={setLanguage} onUpdateLocation={handleUpdateLocation} onDistrictHighlight={(id) => setFocusedDistrictId(id)} onLogout={handleLogout} onToast={showToast}/>)}
              </main>)}

            {/* Floating Action Button (Citizens only) */}
            {!interactiveMapMode && isCitizen && screen !== 'report' && (<Button color="secondary" isGlow className="fixed right-5 bottom-20 z-20 rounded-full px-4 py-3 sm:bottom-6" onClick={() => setScreen('report')}>
                <Plus className="size-5"/>
                <span className="hidden sm:inline">{t.reportIssue}</span>
              </Button>)}

            {/* Mobile BottomNavigationBar */}
            {!interactiveMapMode && (<nav className={`fixed inset-x-0 bottom-0 z-30 grid ${isCitizen ? 'grid-cols-4' : 'grid-cols-3'} border-t border-dark-600/80 bg-dark-900/95 backdrop-blur-xl sm:hidden`}>
                {navItems.map((item) => (<button key={item.id} type="button" onClick={() => setScreen(item.id)} className={`flex flex-col items-center gap-1 py-2.5 text-[11px] font-semibold ${screen === item.id ? 'text-primary-400' : 'text-dark-300'}`}>
                    {item.icon}
                    <span>{item.label}</span>
                  </button>))}
              </nav>)}
          </div>
        </div>)}
    </div>);
}
export default App;
