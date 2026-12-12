export const SUPER_ADMIN_ROUTES = [
  'dashboard',
  'admins',
  'admin-registration',
  'citizens',
  'citizen-registration',
  'registrations',
  'districts',
  'departments',
  'complaints',
  'live-map',
  'complaint-detail',
  'reports',
  'notifications',
  'audit-logs',
  'settings',
  'profile'
];

export const ADMIN_ROUTES = [
  'dashboard',
  'complaints',
  'live-map',
  'complaint-detail',
  'reports',
  'notifications',
  'profile'
];

export const CITIZEN_ROUTES = [
  'dashboard',
  'register-complaint',
  'complaints',
  'track',
  'live-map',
  'complaint-detail',
  'notifications',
  'profile'
];

export function getRolePrefix(role) {
  if (role === 'super_admin') return '/super-admin';
  if (role === 'admin') return '/admin';
  return '/citizen';
}

export function getAllowedRoutesForRole(role) {
  if (role === 'super_admin') return SUPER_ADMIN_ROUTES;
  if (role === 'admin') return ADMIN_ROUTES;
  return CITIZEN_ROUTES;
}

export function buildPathForRoute(role, route) {
  const prefix = getRolePrefix(role);
  const allowed = getAllowedRoutesForRole(role);
  const safeRoute = allowed.includes(route) ? route : 'dashboard';
  return `${prefix}/${safeRoute}`;
}

/**
 * Parses window.location.pathname and enforces strict Role-Based Access Control.
 * Returns { allowed, route, redirectPath, attemptedRole }.
 */
export function resolveAuthorizedRoute(pathname, user) {
  if (!user) {
    return {
      allowed: pathname === '/' || pathname === '/login' || pathname === '/register',
      route: pathname === '/register' ? 'register' : 'login',
      redirectPath: '/login',
      attemptedRole: null
    };
  }

  const clean = (pathname || '/').replace(/\/+$/, '') || '/';
  const segments = clean.split('/').filter(Boolean);
  const roleSegment = segments[0] || '';
  const routeSegment = segments[1] || 'dashboard';

  const expectedPrefix = getRolePrefix(user.role).slice(1); // 'super-admin' | 'admin' | 'citizen'
  const allowedRoutes = getAllowedRoutesForRole(user.role);

  if (clean === '/' || clean === '/login' || clean === '/register') {
    return {
      allowed: true,
      route: 'dashboard',
      redirectPath: buildPathForRoute(user.role, 'dashboard'),
      attemptedRole: null
    };
  }

  const isForeignPortal =
    (roleSegment === 'super-admin' || roleSegment === 'admin' || roleSegment === 'citizen') &&
    roleSegment !== expectedPrefix;

  if (isForeignPortal || roleSegment !== expectedPrefix) {
    return {
      allowed: false,
      route: 'dashboard',
      redirectPath: buildPathForRoute(user.role, 'dashboard'),
      attemptedRole: roleSegment || clean
    };
  }

  if (!allowedRoutes.includes(routeSegment)) {
    return {
      allowed: false,
      route: 'dashboard',
      redirectPath: buildPathForRoute(user.role, 'dashboard'),
      attemptedRole: clean
    };
  }

  return {
    allowed: true,
    route: routeSegment,
    redirectPath: clean,
    attemptedRole: null
  };
}

