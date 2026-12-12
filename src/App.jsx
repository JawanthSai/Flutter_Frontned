import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  Building2,
  ClipboardList,
  Compass,
  FileBarChart2,
  FilePlus2,
  History,
  LayoutDashboard,
  ListChecks,
  LogOut,
  MapPin,
  Route,
  Settings,
  ShieldCheck,
  UserCheck,
  UserCircle2,
  UserPlus,
  Users
} from 'lucide-react';
import { Toaster, toast } from 'sonner';
import { AdminPortalDashboard } from './components/AdminPortalDashboard';
import { AndhraPradeshMapBackground } from './components/AndhraPradeshMapBackground';
import { AuthScreens } from './components/AuthScreens';
import { CitizenPortalDashboard } from './components/CitizenPortalDashboard';
import { IssueDetailScreen } from './components/IssueDetailScreen';
import { IssuesScreen } from './components/IssuesScreen';
import { PortalLayout } from './components/PortalLayout';
import { ProfilePage } from './components/ProfilePage';
import { ReportIssueScreen } from './components/ReportIssueScreen';
import { Button, Card } from './components/ui';
import { AdminManagementPage } from './components/superadmin/AdminManagementPage';
import { CitizenManagementPage } from './components/superadmin/CitizenManagementPage';
import {
  AuditLogsPage,
  ComplaintManagementPage,
  DepartmentManagementPage,
  DistrictManagementPage,
  NotificationsPage,
  ReportsAnalyticsPage,
  SystemSettingsPage
} from './components/superadmin/GovernancePages';
import { RegistrationManagementPage } from './components/superadmin/RegistrationManagementPage';
import { SuperAdminDashboard } from './components/superadmin/SuperAdminDashboard';
import { STATUS_META } from './data/i18n';
import { isFirebaseConfigured } from './lib/firebase';
import {
  addCommentRecord,
  appendAuditLog,
  assignIssueAdminRecord,
  createIssueRecord,
  deleteUserRecord,
  fetchRestBootstrap,
  formatRoleLabel,
  getAuthorizedIssuesForUser,
  hydrateFromFirestore,
  isNotificationForUser,
  loadLocalDb,
  markAllNotificationsReadRecord,
  markNotificationReadRecord,
  registerUserBySuperAdmin,
  resetUserPassword,
  signOutBackend,
  subscribeFirebaseAuth,
  toggleSupportRecord,
  updateDistrictRecord,
  updateIssueStatusRecord,
  updateSystemSettingsRecord,
  updateUserRecord,
  upsertDepartmentRecord
} from './services/civicBackend';
import { buildPathForRoute, resolveAuthorizedRoute } from './utils/router';

const SESSION_KEY = 'sv_session_v2';

function loadSavedSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function App() {
  const initialSession = useMemo(() => loadSavedSession(), []);
  const initialDb = useMemo(() => loadLocalDb(), []);

  const [dbState, setDbState] = useState(initialDb);
  const [user, setUser] = useState(initialSession);
  const [language, setLanguage] = useState(
    initialSession?.language || initialDb.settings?.defaultLanguage || 'en'
  );
  const [authMode, setAuthMode] = useState('login');
  const [activeRoute, setActiveRoute] = useState(() => {
    const res = resolveAuthorizedRoute(window.location.pathname, initialSession);
    return res.route;
  });
  const [profileTab, setProfileTab] = useState('view');
  const [selectedIssueId, setSelectedIssueId] = useState(
    initialDb.issues[0]?.id || ''
  );
  const [focusedDistrictId, setFocusedDistrictId] = useState(
    initialSession?.districtId && initialSession.districtId !== 'all'
      ? initialSession.districtId
      : 'dist-ntr'
  );
  const [districtFilter, setDistrictFilter] = useState('all');
  const [globalSearch, setGlobalSearch] = useState('');
  const [previousCitizenRoute, setPreviousCitizenRoute] = useState('dashboard');
  const [scopedRemoteIssues, setScopedRemoteIssues] = useState(null);

  const refreshFromDb = useCallback(() => {
    setDbState(loadLocalDb());
  }, []);

  const showToast = useCallback((msg) => {
    toast.success(msg);
  }, []);

  // Sync route to browser URL + enforce strict RBAC
  const navigateToRoute = useCallback(
    (nextRoute, explicitUser = user) => {
      if (!explicitUser) {
        const target = nextRoute === 'register' ? '/register' : '/login';
        window.history.pushState({}, '', target);
        setAuthMode(nextRoute === 'register' ? 'register' : 'login');
        return;
      }

      if (nextRoute === 'live-map' && activeRoute !== 'live-map') {
        setPreviousCitizenRoute(activeRoute || 'dashboard');
      }
      const targetPath = buildPathForRoute(explicitUser.role, nextRoute);
      const check = resolveAuthorizedRoute(targetPath, explicitUser);
      window.history.pushState({}, '', check.redirectPath);
      setActiveRoute(check.route);
    },
    [user, activeRoute]
  );

  // Enforce protected route on initial mount & browser Back/Forward
  useEffect(() => {
    const syncLocation = () => {
      const res = resolveAuthorizedRoute(window.location.pathname, user);
      if (!res.allowed && user && res.attemptedRole) {
        toast.error(
          `Unauthorized route "${res.attemptedRole}". Redirected to your ${formatRoleLabel(user.role)} dashboard.`
        );
        void appendAuditLog({
          action: 'UNAUTHORIZED_ROUTE_BLOCKED',
          actorName: user.name,
          actorRole: user.role,
          target: res.attemptedRole,
          details: `Blocked direct URL access attempt by ${user.role}.`
        }).then(refreshFromDb);
      }
      if (window.location.pathname !== res.redirectPath) {
        window.history.replaceState({}, '', res.redirectPath);
      }
      if (user) {
        setActiveRoute(res.route);
      } else {
        setAuthMode(res.route === 'register' ? 'register' : 'login');
      }
    };

    syncLocation();
    window.addEventListener('popstate', syncLocation);
    return () => window.removeEventListener('popstate', syncLocation);
  }, [user, refreshFromDb]);

  // Hydrate REST API state on boot if running local Node server
  useEffect(() => {
    if (isFirebaseConfigured || !user) return;
    void fetchRestBootstrap().then((data) => {
      if (data) refreshFromDb();
    });
  }, [user?.id, refreshFromDb]);

  // Firebase Auth & Firestore listeners when configured (strictly scoped per role)
  useEffect(() => {
    if (!isFirebaseConfigured || !user) return undefined;
    const unsubAuth = subscribeFirebaseAuth((fbProfile) => {
      if (fbProfile && fbProfile.status !== 'inactive') {
        setUser(fbProfile);
      }
    });
    let unsubData = () => {};
    void hydrateFromFirestore(user, (patch) => {
      if (patch.scopedRemoteIssues) {
        setScopedRemoteIssues(patch.scopedRemoteIssues);
      } else {
        setDbState((prev) => ({ ...prev, ...patch }));
      }
    }).then((fn) => {
      unsubData = fn;
    });
    return () => {
      unsubAuth();
      unsubData();
    };
  }, [user?.id, user?.role]);

  const handleLoginSuccess = (loggedInUser, rememberMe) => {
    setUser(loggedInUser);
    refreshFromDb();
    if (rememberMe) {
      try {
        localStorage.setItem(SESSION_KEY, JSON.stringify(loggedInUser));
      } catch {
        // Ignore storage errors
      }
    } else {
      localStorage.removeItem(SESSION_KEY);
    }
    const dashPath = buildPathForRoute(loggedInUser.role, 'dashboard');
    window.history.pushState({}, '', dashPath);
    setActiveRoute('dashboard');
  };

  const handleLogout = async () => {
    const current = user;
    localStorage.removeItem(SESSION_KEY);
    await signOutBackend(current);
    refreshFromDb();
    setScopedRemoteIssues(null);
    setUser(null);
    setAuthMode('login');
    window.history.pushState({}, '', '/login');
    showToast('Signed out securely');
  };

  // Strict role-based data scoping (backend-queried + verified)
  const roleScopedIssues = useMemo(() => {
    if (!user) return [];
    if (scopedRemoteIssues && user.role !== 'super_admin') {
      return getAuthorizedIssuesForUser(user, scopedRemoteIssues);
    }
    return getAuthorizedIssuesForUser(user, dbState.issues);
  }, [dbState.issues, scopedRemoteIssues, user]);

  const roleScopedNotifications = useMemo(
    () =>
      user
        ? dbState.notifications.filter((n) => isNotificationForUser(n, user))
        : [],
    [dbState.notifications, user]
  );

  const selectedIssue = useMemo(
    () =>
      roleScopedIssues.find((i) => i.id === selectedIssueId) ??
      dbState.issues.find((i) => i.id === selectedIssueId && user?.role === 'super_admin') ??
      roleScopedIssues[0] ??
      null,
    [roleScopedIssues, dbState.issues, selectedIssueId, user?.role]
  );

  // Handlers backed by civicBackend (Firestore + persistent local store)
  const handleRegisterUser = async (payload) => {
    const created = await registerUserBySuperAdmin({ ...payload, actor: user });
    refreshFromDb();
    return created;
  };

  const handleUpdateUser = async (userId, patch) => {
    const updated = await updateUserRecord(userId, patch, user);
    if (updated && user && updated.id === user.id) {
      const nextSession = { ...user, ...updated };
      setUser(nextSession);
      if (localStorage.getItem(SESSION_KEY)) {
        localStorage.setItem(SESSION_KEY, JSON.stringify(nextSession));
      }
    }
    refreshFromDb();
    showToast('User account updated');
  };

  const handleResetPassword = async (userId, newPwd) => {
    await resetUserPassword(userId, newPwd, user);
    refreshFromDb();
    showToast('Administrator password has been reset');
  };

  const handleDeleteUser = async (userId) => {
    await deleteUserRecord(userId, user);
    refreshFromDb();
    showToast('Account deleted');
  };

  const handleCreateIssue = async (newIssue) => {
    const saved = await createIssueRecord(newIssue, user);
    refreshFromDb();
    setSelectedIssueId(saved.id);
    navigateToRoute('complaint-detail');
    showToast('Complaint registered and routed to department');
  };

  const handleUpdateStatus = async (issueId, nextStatus, note) => {
    const updateEntry = {
      id: `upd-${Date.now()}`,
      status: nextStatus,
      note,
      changedBy: `${user.name} (${formatRoleLabel(user.role, language)})`,
      changedByRole: user.role,
      changedAt: 'Just now'
    };
    await updateIssueStatusRecord(issueId, nextStatus, updateEntry, user);
    refreshFromDb();
    showToast(`Status updated to ${STATUS_META[nextStatus]?.en || nextStatus}`);
  };

  const handleAssignAdmin = async (issueId, adminUser) => {
    await assignIssueAdminRecord(issueId, adminUser, user);
    refreshFromDb();
    showToast(`Assigned ${issueId} to ${adminUser.name}`);
  };

  const handleAddComment = async (issueId, text) => {
    await addCommentRecord(issueId, {
      id: `cmt-${Date.now()}`,
      userId: user.id,
      authorName: user.name,
      authorRole: user.role,
      text,
      createdAt: 'Just now'
    });
    refreshFromDb();
    showToast('Comment added');
  };

  const handleSupportIssue = async (issueId) => {
    await toggleSupportRecord(issueId, user.id);
    refreshFromDb();
  };

  const handleOpenIssueDetail = (issueId) => {
    setSelectedIssueId(issueId);
    navigateToRoute('complaint-detail');
  };

  // Sidebar navigation definitions per role
  const navSections = useMemo(() => {
    if (!user) return [];
    const unreadNotifs = roleScopedNotifications.filter((n) => !n.read).length;

    if (user.role === 'super_admin') {
      return [
        {
          label: 'Overview',
          items: [
            { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="size-4" /> }
          ]
        },
        {
          label: 'User & Registration',
          items: [
            { id: 'admins', label: 'Administrator Management', icon: <ShieldCheck className="size-4" /> },
            { id: 'admin-registration', label: 'Government Admin Registration', icon: <UserPlus className="size-4" /> },
            { id: 'citizens', label: 'Citizen Management', icon: <Users className="size-4" /> },
            { id: 'citizen-registration', label: 'Citizen Registration', icon: <UserCheck className="size-4" /> },
            { id: 'registrations', label: 'Registration Management', icon: <ClipboardList className="size-4" /> }
          ]
        },
        {
          label: 'Governance',
          items: [
            { id: 'districts', label: 'District Management', icon: <MapPin className="size-4" /> },
            { id: 'departments', label: 'Department Management', icon: <Building2 className="size-4" /> },
            { id: 'complaints', label: 'Complaint Management', icon: <ListChecks className="size-4" /> },
            { id: 'live-map', label: 'Live Application Map', icon: <Compass className="size-4" /> },
            { id: 'reports', label: 'Reports & Analytics', icon: <FileBarChart2 className="size-4" /> }
          ]
        },
        {
          label: 'System & Account',
          items: [
            { id: 'notifications', label: 'Notifications', icon: <Bell className="size-4" />, badge: unreadNotifs },
            { id: 'audit-logs', label: 'Audit Logs', icon: <History className="size-4" /> },
            { id: 'settings', label: 'System Settings', icon: <Settings className="size-4" /> },
            { id: 'profile', label: 'My Profile', icon: <UserCircle2 className="size-4" /> },
            { id: 'logout', label: 'Logout', action: 'logout', icon: <LogOut className="size-4" /> }
          ]
        }
      ];
    }

    if (user.role === 'admin') {
      return [
        {
          label: 'District Operations',
          items: [
            { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="size-4" /> },
            { id: 'complaints', label: 'District Complaints', icon: <ListChecks className="size-4" /> },
            { id: 'live-map', label: 'Live Application Map', icon: <Compass className="size-4" /> },
            { id: 'reports', label: 'Reports', icon: <FileBarChart2 className="size-4" /> }
          ]
        },
        {
          label: 'Account',
          items: [
            { id: 'notifications', label: 'Notifications', icon: <Bell className="size-4" />, badge: unreadNotifs },
            { id: 'profile', label: 'My Profile', icon: <UserCircle2 className="size-4" /> },
            { id: 'logout', label: 'Logout', action: 'logout', icon: <LogOut className="size-4" /> }
          ]
        }
      ];
    }

    return [
      {
        label: 'Citizen Services',
        items: [
          { id: 'dashboard', label: 'Citizen Dashboard', icon: <LayoutDashboard className="size-4" /> },
          { id: 'register-complaint', label: 'Register Complaint', icon: <FilePlus2 className="size-4" /> },
          { id: 'complaints', label: 'My Complaints', icon: <ListChecks className="size-4" /> },
          { id: 'track', label: 'Track Complaint Status', icon: <Route className="size-4" /> },
          { id: 'live-map', label: 'Live Application Map', icon: <Compass className="size-4" /> }
        ]
      },
      {
        label: 'Account',
        items: [
          { id: 'notifications', label: 'Notifications', icon: <Bell className="size-4" />, badge: unreadNotifs },
          { id: 'profile', label: 'My Profile', icon: <UserCircle2 className="size-4" /> },
          { id: 'logout', label: 'Logout', action: 'logout', icon: <LogOut className="size-4" /> }
        ]
      }
    ];
  }, [user, roleScopedNotifications]);

  const pageMeta = useMemo(() => {
    const roleHome = user ? formatRoleLabel(user.role, language) : 'Portal';
    const titles = {
      dashboard: ['Dashboard', [roleHome, 'Dashboard']],
      admins: ['Administrator Management', [roleHome, 'Users', 'Administrators']],
      'admin-registration': ['Government Admin Registration', [roleHome, 'Registration', 'Government Admin']],
      citizens: ['Citizen Management', [roleHome, 'Users', 'Citizens']],
      'citizen-registration': ['Citizen Registration', [roleHome, 'Registration', 'Citizen']],
      registrations: ['Registration Management', [roleHome, 'Registration Management']],
      districts: ['District Management', [roleHome, 'Governance', 'Districts (28)']],
      departments: ['Department Management', [roleHome, 'Governance', 'Departments']],
      complaints: [
        user?.role === 'citizen'
          ? 'My Complaints'
          : user?.role === 'admin'
            ? 'District Complaints'
            : 'Complaint Management',
        [roleHome, 'Complaints']
      ],
      'register-complaint': ['Register Complaint', [roleHome, 'Register Complaint']],
      track: ['Track Complaint Status', [roleHome, 'Track Status']],
      'live-map': ['Live Application Map', [roleHome, 'Live Application Map']],
      'complaint-detail': [selectedIssue?.id || 'Complaint Details', [roleHome, 'Complaints', selectedIssue?.id || 'Detail']],
      reports: ['Reports & Analytics', [roleHome, 'Reports & Analytics']],
      notifications: ['Notifications', [roleHome, 'Notifications']],
      'audit-logs': ['Audit Logs', [roleHome, 'Security', 'Audit Logs']],
      settings: ['System Settings', [roleHome, 'System Settings']],
      profile: ['My Profile', [roleHome, 'My Profile']]
    };
    const match = titles[activeRoute] || ['Dashboard', [roleHome, 'Dashboard']];
    return { title: match[0], breadcrumbs: match[1] };
  }, [activeRoute, user, language, selectedIssue?.id]);

  // Unauthenticated view
  if (!user) {
    return (
      <div className="relative min-h-screen bg-slate-50">
        <Toaster theme="light" position="bottom-center" richColors />
        <AndhraPradeshMapBackground
          language={language}
          issues={dbState.issues}
          selectedDistrictId={focusedDistrictId}
          splitAuthView
        />
        <AuthScreens
          mode={authMode}
          language={language}
          allowSelfRegistration={dbState.settings?.allowCitizenSelfRegistration !== false}
          onToggleLanguage={() => setLanguage((l) => (l === 'en' ? 'te' : 'en'))}
          onSwitchMode={(m) => {
            setAuthMode(m);
            window.history.pushState({}, '', m === 'register' ? '/register' : '/login');
          }}
          onLoginSuccess={handleLoginSuccess}
          onDistrictHighlight={(id) => setFocusedDistrictId(id)}
          onToast={showToast}
        />
      </div>
    );
  }

  // Dedicated Interactive Live Application Map view (accessible to all roles with Back button)
  if (activeRoute === 'live-map') {
    const handleBackFromMap = () => {
      navigateToRoute(previousCitizenRoute || 'dashboard');
    };

    return (
      <div className="relative min-h-screen overflow-hidden">
        <Toaster theme="light" position="bottom-right" richColors />
        <AndhraPradeshMapBackground
          language={language}
          issues={roleScopedIssues}
          selectedDistrictId={focusedDistrictId}
          interactiveMode
          onSelectDistrict={(distId) => {
            setFocusedDistrictId(distId);
            if (distId) {
              setDistrictFilter(distId);
            }
          }}
        />

        {/* Top-Left Back Button (Visible & accessible on desktop and mobile) */}
        <div className="fixed top-4 left-4 z-40 flex items-center gap-2">
          <Button
            color="primary"
            className="shadow-md"
            onClick={handleBackFromMap}
          >
            <ArrowLeft className="size-4" />
            <span>Back</span>
          </Button>
        </div>

        {/* Top-Right Logout Button */}
        <div className="fixed top-4 right-4 z-40 flex items-center gap-2">
          <Button
            color="error"
            variant="soft"
            className="bg-white/95 shadow-md"
            onClick={handleLogout}
          >
            <LogOut className="size-4" />
            <span>Logout</span>
          </Button>
        </div>

        {/* Bottom Map Summary Card */}
        <div className="fixed bottom-5 left-1/2 z-40 w-[min(640px,92vw)] -translate-x-1/2">
          <Card className="flex flex-wrap items-center justify-between gap-3 p-4 shadow-lg">
            <div>
              <strong className="text-sm text-slate-900">
                Andhra Pradesh Live Application Map (28 Districts)
              </strong>
              <p className="text-xs text-slate-500">
                {user.role === 'citizen'
                  ? `Showing your ${roleScopedIssues.length} submitted complaint(s) across AP districts`
                  : user.role === 'admin'
                    ? `Showing ${roleScopedIssues.length} complaint(s) in your assigned district`
                    : `Showing ${roleScopedIssues.length} complaint(s) across all 28 districts`}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                color="primary"
                variant="soft"
                className="text-xs"
                onClick={() => navigateToRoute('complaints')}
              >
                {user.role === 'citizen' ? 'My Complaints' : 'View Complaints'}
              </Button>
              <Button
                color="neutral"
                variant="outlined"
                className="text-xs"
                onClick={handleBackFromMap}
              >
                <ArrowLeft className="size-3.5" />
                <span>Back to Dashboard</span>
              </Button>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen">
      <Toaster theme="light" position="bottom-right" richColors />
      {/* Restored Animated AP Map Background (Soft DigiLocker Light Style) */}
      <AndhraPradeshMapBackground
        language={language}
        issues={roleScopedIssues}
        selectedDistrictId={focusedDistrictId}
        portalView
      />
      <PortalLayout
        user={user}
        language={language}
        onToggleLanguage={() => setLanguage((l) => (l === 'en' ? 'te' : 'en'))}
        portalSettings={dbState.settings}
        navSections={navSections}
        activeRoute={activeRoute}
        onNavigate={(r) => navigateToRoute(r)}
        pageTitle={pageMeta.title}
        breadcrumbs={pageMeta.breadcrumbs}
        searchQuery={globalSearch}
        onSearchChange={setGlobalSearch}
        onSearchSubmit={() => navigateToRoute('complaints')}
        notifications={roleScopedNotifications}
        onMarkNotificationRead={(id) => {
          void markNotificationReadRecord(id).then(refreshFromDb);
        }}
        onMarkAllNotificationsRead={() => {
          void markAllNotificationsReadRecord(user).then(refreshFromDb);
        }}
        onOpenProfileTab={(tab) => {
          setProfileTab(tab);
          navigateToRoute('profile');
        }}
        onLogout={handleLogout}
      >
        {/* SUPER ADMIN PORTAL */}
        {user.role === 'super_admin' && (
          <>
            {activeRoute === 'dashboard' && (
              <SuperAdminDashboard
                users={dbState.users}
                issues={dbState.issues}
                departments={dbState.departments}
                districts={dbState.districts}
                auditLogs={dbState.auditLogs}
                onSelectIssue={handleOpenIssueDetail}
                onNavigate={(r) => navigateToRoute(r)}
              />
            )}
            {activeRoute === 'admins' && (
              <AdminManagementPage
                users={dbState.users}
                districts={dbState.districts}
                departments={dbState.departments}
                onNavigateRegister={() => navigateToRoute('admin-registration')}
                onUpdateUser={handleUpdateUser}
                onResetPassword={handleResetPassword}
                onDeleteUser={handleDeleteUser}
              />
            )}
            {(activeRoute === 'admin-registration' ||
              activeRoute === 'citizen-registration' ||
              activeRoute === 'registrations') && (
              <RegistrationManagementPage
                initialTab={activeRoute === 'citizen-registration' ? 'citizen' : 'admin'}
                districts={dbState.districts}
                departments={dbState.departments}
                onRegisterUser={handleRegisterUser}
                onDoneNavigate={(r) => navigateToRoute(r)}
              />
            )}
            {activeRoute === 'citizens' && (
              <CitizenManagementPage
                users={dbState.users}
                issues={dbState.issues}
                districts={dbState.districts}
                onNavigateRegister={() => navigateToRoute('citizen-registration')}
                onUpdateUser={handleUpdateUser}
              />
            )}
            {activeRoute === 'districts' && (
              <DistrictManagementPage
                districts={dbState.districts}
                issues={dbState.issues}
                users={dbState.users}
                onUpdateDistrict={async (id, patch) => {
                  await updateDistrictRecord(id, patch, user);
                  refreshFromDb();
                  showToast('District updated');
                }}
              />
            )}
            {activeRoute === 'departments' && (
              <DepartmentManagementPage
                departments={dbState.departments}
                issues={dbState.issues}
                onUpsertDepartment={async (dept) => {
                  await upsertDepartmentRecord(dept, user);
                  refreshFromDb();
                  showToast('Department saved');
                }}
              />
            )}
            {activeRoute === 'complaints' && (
              <ComplaintManagementPage
                issues={
                  globalSearch.trim()
                    ? dbState.issues.filter((i) =>
                        `${i.id} ${i.title} ${i.description}`
                          .toLowerCase()
                          .includes(globalSearch.toLowerCase())
                      )
                    : dbState.issues
                }
                districts={dbState.districts}
                departments={dbState.departments}
                users={dbState.users}
                isSuperAdmin
                onSelectIssue={handleOpenIssueDetail}
                onAssignAdmin={handleAssignAdmin}
              />
            )}
            {activeRoute === 'reports' && (
              <ReportsAnalyticsPage
                issues={dbState.issues}
                departments={dbState.departments}
                districts={dbState.districts}
              />
            )}
            {activeRoute === 'audit-logs' && (
              <AuditLogsPage auditLogs={dbState.auditLogs} />
            )}
            {activeRoute === 'settings' && (
              <SystemSettingsPage
                settings={dbState.settings}
                onSaveSettings={async (next) => {
                  await updateSystemSettingsRecord(next, user);
                  refreshFromDb();
                  showToast('System settings saved');
                }}
              />
            )}
          </>
        )}

        {/* GOVERNMENT ADMINISTRATOR PORTAL */}
        {user.role === 'admin' && (
          <>
            {activeRoute === 'dashboard' && (
              <AdminPortalDashboard
                user={user}
                issues={roleScopedIssues}
                users={dbState.users}
                departments={dbState.departments}
                districts={dbState.districts}
                onSelectIssue={handleOpenIssueDetail}
                onNavigate={(r) => navigateToRoute(r)}
              />
            )}
            {activeRoute === 'complaints' && (
              <ComplaintManagementPage
                issues={
                  globalSearch.trim()
                    ? roleScopedIssues.filter((i) =>
                        `${i.id} ${i.title} ${i.description}`
                          .toLowerCase()
                          .includes(globalSearch.toLowerCase())
                      )
                    : roleScopedIssues
                }
                districts={dbState.districts}
                departments={dbState.departments}
                users={dbState.users}
                isSuperAdmin={false}
                onSelectIssue={handleOpenIssueDetail}
              />
            )}
            {activeRoute === 'reports' && (
              <ReportsAnalyticsPage
                issues={roleScopedIssues}
                departments={dbState.departments}
                districts={dbState.districts}
              />
            )}
          </>
        )}

        {/* CITIZEN PORTAL */}
        {user.role === 'citizen' && (
          <>
            {activeRoute === 'dashboard' && (
              <CitizenPortalDashboard
                user={user}
                myIssues={roleScopedIssues}
                departments={dbState.departments}
                onSelectIssue={handleOpenIssueDetail}
                onNavigate={(r) => navigateToRoute(r)}
              />
            )}
            {activeRoute === 'register-complaint' && (
              <ReportIssueScreen
                language={language}
                user={user}
                existingIssues={roleScopedIssues}
                onDistrictHighlight={(id) => setFocusedDistrictId(id)}
                onCreateIssue={handleCreateIssue}
                onSupportExisting={handleSupportIssue}
                onToast={showToast}
              />
            )}
            {(activeRoute === 'complaints' || activeRoute === 'track') && (
              <IssuesScreen
                language={language}
                user={user}
                issues={roleScopedIssues}
                defaultScopeTab="mine"
                selectedDistrictFilter={districtFilter}
                onChangeDistrictFilter={setDistrictFilter}
                onSelectIssue={handleOpenIssueDetail}
                onSupportIssue={handleSupportIssue}
              />
            )}
          </>
        )}

        {/* SHARED AUTHORIZED PAGES (Complaint Detail, Notifications, Profile) */}
        {activeRoute === 'complaint-detail' && selectedIssue && (
          <IssueDetailScreen
            language={language}
            user={user}
            issue={selectedIssue}
            onBack={() => navigateToRoute('complaints')}
            onSupportIssue={handleSupportIssue}
            onAddComment={handleAddComment}
            onUpdateStatus={handleUpdateStatus}
          />
        )}

        {activeRoute === 'notifications' && (
          <NotificationsPage
            notifications={roleScopedNotifications}
            onMarkRead={(id) => {
              void markNotificationReadRecord(id).then(refreshFromDb);
            }}
            onMarkAllRead={() => {
              void markAllNotificationsReadRecord(user).then(refreshFromDb);
            }}
            onOpenIssue={handleOpenIssueDetail}
          />
        )}

        {activeRoute === 'profile' && (
          <ProfilePage
            user={user}
            language={language}
            initialTab={profileTab}
            departments={dbState.departments}
            onChangeLanguage={setLanguage}
            onUpdateProfile={(patch) => handleUpdateUser(user.id, patch)}
            onLogout={handleLogout}
            onToast={showToast}
          />
        )}
      </PortalLayout>
    </div>
  );
}

export default App;
