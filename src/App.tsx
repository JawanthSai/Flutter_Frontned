import React, { useMemo, useState } from 'react';
import {
  Compass,
  FilePlus2,
  Globe2,
  Home,
  ListChecks,
  LogOut,
  Menu,
  Plus,
  Shield,
  UserCircle2,
  X
} from 'lucide-react';
import { Toaster, toast } from 'sonner';
import { AndhraPradeshMapBackground } from './components/AndhraPradeshMapBackground';
import { AuthScreens } from './components/AuthScreens';
import { HomeScreen } from './components/HomeScreen';
import { IssueDetailScreen } from './components/IssueDetailScreen';
import { IssuesScreen } from './components/IssuesScreen';
import { ProfileScreen } from './components/ProfileScreen';
import { ReportIssueScreen } from './components/ReportIssueScreen';
import { Avatar, Button, Card } from './components/ui';
import { getLocationName } from './data/apLocations';
import { DEMO_USER, INITIAL_ISSUES } from './data/demoData';
import { STATUS_META, UI_COPY } from './data/i18n';
import {
  CivicIssue,
  IssueStatus,
  Language,
  LocationSelection,
  ScreenId,
  UserProfile,
  UserRole
} from './types/civic';

const SESSION_KEY = 'sv_session_v1';

function loadSavedSession(): UserProfile | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as UserProfile) : null;
  } catch {
    return null;
  }
}

export function App() {
  const initialSession = useMemo(() => loadSavedSession(), []);
  const [language, setLanguage] = useState<Language>(
    initialSession?.language ?? 'en'
  );
  const [user, setUser] = useState<UserProfile>(initialSession ?? DEMO_USER);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(
    Boolean(initialSession)
  );
  const [screen, setScreen] = useState<ScreenId>(
    initialSession ? 'home' : 'login'
  );
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [interactiveMapMode, setInteractiveMapMode] = useState<boolean>(false);

  const [issues, setIssues] = useState<CivicIssue[]>(INITIAL_ISSUES);
  const [selectedIssueId, setSelectedIssueId] = useState<string>(
    INITIAL_ISSUES[0].id
  );
  const [focusedDistrictId, setFocusedDistrictId] = useState<string | null>(
    (initialSession ?? DEMO_USER).location.districtId
  );
  const [districtFilter, setDistrictFilter] = useState<string>('all');

  const t = UI_COPY[language];

  const showToast = (msg: string) => {
    toast.success(msg);
  };

  const selectedIssue = useMemo(
    () => issues.find((i) => i.id === selectedIssueId) ?? issues[0],
    [issues, selectedIssueId]
  );

  const handleLoginSuccess = (
    loggedInUser: UserProfile,
    rememberMe: boolean
  ) => {
    setUser(loggedInUser);
    setFocusedDistrictId(loggedInUser.location.districtId);
    if (rememberMe) {
      try {
        localStorage.setItem(SESSION_KEY, JSON.stringify(loggedInUser));
      } catch {
        // Ignore storage errors
      }
    } else {
      localStorage.removeItem(SESSION_KEY);
    }
    setIsAuthenticated(true);
    setScreen('home');
  };

  const handleLogout = () => {
    localStorage.removeItem(SESSION_KEY);
    setIsAuthenticated(false);
    setInteractiveMapMode(false);
    setDrawerOpen(false);
    setScreen('login');
    showToast(language === 'te' ? 'లాగ్ అవుట్ అయింది' : 'Signed out');
  };

  const handleSupportIssue = (issueId: string) => {
    setIssues((prev) =>
      prev.map((issue) => {
        if (issue.id !== issueId) return issue;
        const already = Boolean(issue.supportedByMe);
        return {
          ...issue,
          supportedByMe: !already,
          supportCount: already
            ? Math.max(0, issue.supportCount - 1)
            : issue.supportCount + 1
        };
      })
    );
    showToast(
      language === 'te'
        ? 'మీ మద్దతు నమోదు చేయబడింది'
        : 'Issue support count updated'
    );
  };

  const handleCreateIssue = (newIssue: CivicIssue) => {
    setIssues((prev) => [newIssue, ...prev]);
    setSelectedIssueId(newIssue.id);
    setScreen('detail');
    showToast(
      language === 'te'
        ? 'ప్రజా సమస్య విజయవంతంగా నమోదు చేయబడింది!'
        : 'Public issue submitted and routed to local authority!'
    );
  };

  const handleAddComment = (issueId: string, text: string) => {
    setIssues((prev) =>
      prev.map((issue) => {
        if (issue.id !== issueId) return issue;
        return {
          ...issue,
          comments: [
            ...issue.comments,
            {
              id: `cmt-${Date.now()}`,
              userId: user.id,
              authorName: user.name,
              authorRole: user.role,
              text,
              createdAt: 'Just now'
            }
          ]
        };
      })
    );
    showToast(language === 'te' ? 'వ్యాఖ్య జోడించబడింది' : 'Comment added');
  };

  const handleUpdateStatus = (
    issueId: string,
    nextStatus: IssueStatus,
    note: string
  ) => {
    setIssues((prev) =>
      prev.map((issue) => {
        if (issue.id !== issueId) return issue;
        return {
          ...issue,
          status: nextStatus,
          updatedAt: 'Just now',
          updates: [
            ...issue.updates,
            {
              id: `upd-${Date.now()}`,
              status: nextStatus,
              note,
              changedBy: `${user.name} (Officer Demo)`,
              changedByRole: 'officer',
              changedAt: 'Just now'
            }
          ]
        };
      })
    );
    showToast(
      `${language === 'te' ? 'స్థితి మార్చబడింది:' : 'Status updated:'} ${
        language === 'te'
          ? STATUS_META[nextStatus].te
          : STATUS_META[nextStatus].en
      }`
    );
  };

  const persistIfRemembered = (updated: UserProfile) => {
    try {
      if (localStorage.getItem(SESSION_KEY)) {
        localStorage.setItem(SESSION_KEY, JSON.stringify(updated));
      }
    } catch {
      // Ignore storage errors
    }
  };

  const handleRoleChange = (role: UserRole) => {
    setUser((prev) => {
      const next = { ...prev, role };
      persistIfRemembered(next);
      return next;
    });
    showToast(
      role === 'officer'
        ? language === 'te'
          ? 'అధికారి డెమో మోడ్ ప్రారంభమైంది'
          : 'Switched to Officer / Admin Demo Mode'
        : language === 'te'
          ? 'పౌరుడు మోడ్ ప్రారంభమైంది'
          : 'Switched to Citizen Mode'
    );
  };

  const handleUpdateLocation = (location: LocationSelection) => {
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

  const handleMapDistrictSelect = (districtId: string | null) => {
    setFocusedDistrictId(districtId);
    if (districtId) {
      setDistrictFilter(districtId);
      showToast(
        `${getLocationName(districtId, language)} · ${
          language === 'te' ? 'జిల్లా ఎంచుకోబడింది' : 'District focused on AP Map'
        }`
      );
    } else {
      setDistrictFilter('all');
    }
  };

  const navItems: Array<{
    id: ScreenId;
    label: string;
    icon: React.ReactNode;
  }> = [
    { id: 'home', label: t.home, icon: <Home className="size-4" /> },
    { id: 'issues', label: t.issues, icon: <ListChecks className="size-4" /> },
    {
      id: 'report',
      label: t.reportIssue,
      icon: <FilePlus2 className="size-4" />
    },
    { id: 'profile', label: t.profile, icon: <UserCircle2 className="size-4" /> }
  ];

  return (
    <div className="relative min-h-screen overflow-x-hidden pb-24">
      <Toaster theme="dark" position="bottom-center" richColors />

      {/* Animated Andhra Pradesh Map Background */}
      <AndhraPradeshMapBackground
        language={language}
        issues={issues}
        selectedDistrictId={focusedDistrictId}
        interactiveMode={interactiveMapMode}
        onSelectDistrict={handleMapDistrictSelect}
      />

      {/* DEMO Ribbon */}
      <div className="demo-ribbon" title="Demo Sandbox Data">
        {t.demoTag}
      </div>

      {/* Top AppBar */}
      <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-dark-450/70 bg-dark-800/80 px-4 py-3 backdrop-blur-xl sm:px-6">
        <div className="flex items-center gap-3">
          {isAuthenticated && (
            <Button
              isIcon
              variant="outlined"
              className="size-9"
              aria-label="Open navigation menu"
              onClick={() => setDrawerOpen((o) => !o)}
            >
              <Menu className="size-4" />
            </Button>
          )}

          <div
            className="flex cursor-pointer items-center gap-2.5"
            onClick={() => isAuthenticated && setScreen('home')}
          >
            <Avatar name="AP" size={9} initialColor="secondary" />
            <div>
              <div className="text-sm font-extrabold tracking-tight text-white sm:text-base">
                {t.appName}
              </div>
              <div className="text-[11px] text-dark-200">{t.tagline}</div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isAuthenticated && (
            <Button
              color={interactiveMapMode ? 'info' : 'neutral'}
              variant={interactiveMapMode ? 'soft' : 'outlined'}
              className="px-3 py-1.5 text-xs"
              onClick={() => setInteractiveMapMode((v) => !v)}
            >
              <Compass className="size-3.5" />
              <span className="hidden sm:inline">
                {interactiveMapMode
                  ? language === 'te'
                    ? 'కార్డులు చూపించు'
                    : 'Show Cards'
                  : language === 'te'
                    ? 'AP మ్యాప్ మోడ్'
                    : 'AP Map Mode'}
              </span>
            </Button>
          )}

          {isAuthenticated && (
            <Button
              color={user.role === 'officer' ? 'secondary' : 'neutral'}
              variant={user.role === 'officer' ? 'soft' : 'outlined'}
              className="px-3 py-1.5 text-xs"
              onClick={() =>
                handleRoleChange(
                  user.role === 'citizen' ? 'officer' : 'citizen'
                )
              }
            >
              <Shield className="size-3.5" />
              <span className="hidden sm:inline">
                {user.role === 'officer' ? t.officer : t.citizen}
              </span>
            </Button>
          )}

          <Button
            color="neutral"
            variant="outlined"
            className="px-3 py-1.5 text-xs"
            onClick={() => setLanguage((l) => (l === 'en' ? 'te' : 'en'))}
          >
            <Globe2 className="size-3.5" />
            <span>{language === 'en' ? 'తెలుగు' : 'English'}</span>
          </Button>

          {isAuthenticated && (
            <div className="flex items-center gap-1.5 pl-1">
              <button
                type="button"
                className="hidden items-center gap-2 rounded-full border border-dark-450/70 bg-dark-750/80 py-1 pr-2.5 pl-1 text-left transition hover:border-info-lighter sm:flex"
                onClick={() => setScreen('profile')}
                title={user.email || user.phone}
              >
                <Avatar name={user.name} size={7} initialColor="primary" />
                <span className="max-w-[130px] truncate text-xs font-semibold text-white">
                  {user.email || user.name}
                </span>
              </button>
              <Button
                isIcon
                color="error"
                variant="soft"
                className="size-8"
                title={t.logout}
                aria-label={t.logout}
                onClick={handleLogout}
              >
                <LogOut className="size-3.5" />
              </Button>
            </div>
          )}
        </div>
      </header>

      {/* Slide-out Navigation Drawer */}
      {isAuthenticated && drawerOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs"
          onClick={() => setDrawerOpen(false)}
        >
          <aside
            className="flex h-full w-72 flex-col justify-between border-r border-dark-450/80 bg-dark-800/95 p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div className="flex items-center justify-between border-b border-dark-450/70 pb-4">
                <div>
                  <strong className="block text-base text-white">
                    {t.appName}
                  </strong>
                  <small className="text-xs text-dark-300">{t.tagline}</small>
                </div>
                <Button
                  isIcon
                  variant="flat"
                  className="size-8"
                  onClick={() => setDrawerOpen(false)}
                >
                  <X className="size-4" />
                </Button>
              </div>

              <nav className="mt-4 flex flex-col gap-1.5">
                {navItems.map((item) => (
                  <Button
                    key={item.id}
                    color={screen === item.id ? 'primary' : 'neutral'}
                    variant={screen === item.id ? 'soft' : 'flat'}
                    className="w-full justify-start"
                    onClick={() => {
                      setScreen(item.id);
                      setInteractiveMapMode(false);
                      setDrawerOpen(false);
                    }}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </Button>
                ))}
              </nav>
            </div>

            <div className="border-t border-dark-450/70 pt-3 text-xs text-dark-200">
              {language === 'te' ? 'ప్రస్తుత జిల్లా:' : 'Focused District:'}{' '}
              <strong className="text-white">
                {focusedDistrictId
                  ? getLocationName(focusedDistrictId, language)
                  : t.allDistricts}
              </strong>
            </div>
          </aside>
        </div>
      )}

      {/* Map Explore HUD vs Main Content */}
      {interactiveMapMode ? (
        <div className="fixed bottom-6 left-1/2 z-20 w-[min(740px,94vw)] -translate-x-1/2">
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
              {focusedDistrictId && (
                <Button
                  color="primary"
                  isGlow
                  className="px-3.5 py-1.5 text-xs"
                  onClick={() => {
                    setDistrictFilter(focusedDistrictId);
                    setInteractiveMapMode(false);
                    setScreen('issues');
                  }}
                >
                  {language === 'te'
                    ? `${getLocationName(focusedDistrictId, language)} సమస్యలు చూడండి`
                    : `View ${getLocationName(focusedDistrictId, language)} Issues`}
                </Button>
              )}
              <Button
                color="neutral"
                variant="outlined"
                className="px-3.5 py-1.5 text-xs"
                onClick={() => setInteractiveMapMode(false)}
              >
                {language === 'te' ? 'డ్యాష్‌బోర్డ్' : 'Back to UI'}
              </Button>
            </div>
          </Card>
        </div>
      ) : (
        <main className="relative z-10 mx-auto max-w-6xl px-4 py-6 sm:px-6">
          {!isAuthenticated ? (
            <AuthScreens
              mode={screen === 'register' ? 'register' : 'login'}
              language={language}
              onSwitchMode={(m) => setScreen(m)}
              onLoginSuccess={handleLoginSuccess}
              onDistrictHighlight={(id) => setFocusedDistrictId(id)}
              onToast={showToast}
            />
          ) : (
            <>
              <nav
                className="mb-5 hidden flex-wrap gap-2 sm:flex"
                aria-label="Primary navigation"
              >
                {navItems.map((item) => (
                  <Button
                    key={item.id}
                    color={screen === item.id ? 'primary' : 'neutral'}
                    variant={screen === item.id ? 'filled' : 'soft'}
                    isGlow={screen === item.id}
                    className="rounded-full"
                    onClick={() => setScreen(item.id)}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </Button>
                ))}
              </nav>

              {screen === 'home' && (
                <HomeScreen
                  language={language}
                  user={user}
                  issues={issues}
                  focusedDistrictId={focusedDistrictId}
                  interactiveMapMode={interactiveMapMode}
                  onToggleInteractiveMap={() => setInteractiveMapMode(true)}
                  onFocusDistrict={setFocusedDistrictId}
                  onNavigate={setScreen}
                  onOpenDistrictIssues={(distId) => {
                    setFocusedDistrictId(distId);
                    setDistrictFilter(distId);
                    setScreen('issues');
                  }}
                />
              )}

              {screen === 'issues' && (
                <IssuesScreen
                  language={language}
                  user={user}
                  issues={issues}
                  selectedDistrictFilter={districtFilter}
                  onChangeDistrictFilter={(id) => {
                    setDistrictFilter(id);
                    setFocusedDistrictId(id === 'all' ? null : id);
                  }}
                  onSelectIssue={(id) => {
                    const found = issues.find((i) => i.id === id);
                    if (found) setFocusedDistrictId(found.location.districtId);
                    setSelectedIssueId(id);
                    setScreen('detail');
                  }}
                  onSupportIssue={handleSupportIssue}
                />
              )}

              {screen === 'report' && (
                <ReportIssueScreen
                  language={language}
                  user={user}
                  existingIssues={issues}
                  onDistrictHighlight={(id) => setFocusedDistrictId(id)}
                  onCreateIssue={handleCreateIssue}
                  onSupportExisting={handleSupportIssue}
                  onToast={showToast}
                />
              )}

              {screen === 'detail' && selectedIssue && (
                <IssueDetailScreen
                  language={language}
                  user={user}
                  issue={selectedIssue}
                  onBack={() => setScreen('issues')}
                  onSupportIssue={handleSupportIssue}
                  onAddComment={handleAddComment}
                  onUpdateStatus={handleUpdateStatus}
                />
              )}

              {screen === 'profile' && (
                <ProfileScreen
                  language={language}
                  user={user}
                  onChangeLanguage={setLanguage}
                  onChangeRole={handleRoleChange}
                  onUpdateLocation={handleUpdateLocation}
                  onDistrictHighlight={(id) => setFocusedDistrictId(id)}
                  onLogout={handleLogout}
                  onToast={showToast}
                />
              )}
            </>
          )}
        </main>
      )}

      {/* Floating Action Button */}
      {isAuthenticated && !interactiveMapMode && screen !== 'report' && (
        <Button
          color="secondary"
          isGlow
          className="fixed right-5 bottom-20 z-20 rounded-full px-4 py-3 sm:bottom-6"
          onClick={() => setScreen('report')}
        >
          <Plus className="size-5" />
          <span className="hidden sm:inline">{t.reportIssue}</span>
        </Button>
      )}

      {/* Mobile BottomNavigationBar */}
      {isAuthenticated && !interactiveMapMode && (
        <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-dark-450/80 bg-dark-800/95 backdrop-blur-xl sm:hidden">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setScreen(item.id)}
              className={`flex flex-col items-center gap-1 py-2.5 text-[11px] font-semibold ${
                screen === item.id ? 'text-info-lighter' : 'text-dark-300'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
      )}
    </div>
  );
}

export default App;
