import dayjs from 'dayjs';
import {
  EmailAuthProvider,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  reauthenticateWithCredential,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updatePassword,
  updateProfile
} from 'firebase/auth';
import {
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc as rawSetDoc,
  updateDoc as rawUpdateDoc,
  where
} from 'firebase/firestore';

function sanitizeForFirestore(value) {
  if (value === undefined) return undefined;
  if (value === null || typeof value !== 'object') return value;
  if (Array.isArray(value)) {
    return value
      .map((item) => sanitizeForFirestore(item))
      .filter((item) => item !== undefined);
  }
  const proto = Object.getPrototypeOf(value);
  if (proto !== Object.prototype && proto !== null) {
    return value;
  }
  const clean = {};
  for (const [k, v] of Object.entries(value)) {
    if (v === undefined) continue;
    const cleaned = sanitizeForFirestore(v);
    if (cleaned !== undefined) {
      clean[k] = cleaned;
    }
  }
  return clean;
}

const setDoc = (ref, data, options) =>
  options !== undefined
    ? rawSetDoc(ref, sanitizeForFirestore(data), options)
    : rawSetDoc(ref, sanitizeForFirestore(data));

const updateDoc = (ref, data) => rawUpdateDoc(ref, sanitizeForFirestore(data));
import {
  DEFAULT_SYSTEM_SETTINGS,
  DEMO_ADMIN,
  DEMO_SUPER_ADMIN,
  DEMO_USER,
  INITIAL_AUDIT_LOGS,
  INITIAL_DEPARTMENTS,
  INITIAL_DISTRICTS,
  INITIAL_ISSUES,
  INITIAL_NOTIFICATIONS,
  INITIAL_USERS
} from '../data/demoData';
import { auth, db, getSecondaryAuth, isFirebaseConfigured } from '../lib/firebase';

const PORTAL_DB_KEY = 'sv_portal_db_v2';
const API_TOKEN_KEY = 'sv_api_token_v2';

export function getStoredApiToken() {
  try {
    return localStorage.getItem(API_TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function setStoredApiToken(token) {
  try {
    if (token) localStorage.setItem(API_TOKEN_KEY, token);
    else localStorage.removeItem(API_TOKEN_KEY);
  } catch {
    // Ignore storage errors
  }
}

async function apiRequest(path, { method = 'GET', body, authRequired = true } = {}) {
  if (isFirebaseConfigured) return null;
  const headers = { 'Content-Type': 'application/json' };
  const token = getStoredApiToken();
  if (authRequired) {
    if (!token) return null;
    headers.Authorization = `Bearer ${token}`;
  }
  try {
    const res = await fetch(path, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined
    });
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) return null;
    const data = await res.json();
    if (!res.ok) {
      const err = new Error(data?.error || `Request failed (${res.status})`);
      err.isApiError = true;
      throw err;
    }
    return data;
  } catch (err) {
    if (err?.isApiError) throw err;
    return null; // Server offline -> seamless localStorage fallback
  }
}

export async function fetchRestBootstrap() {
  const data = await apiRequest('/api/bootstrap', { method: 'GET', authRequired: true });
  if (!data) return null;
  updateLocalDb((state) => ({
    ...state,
    users: data.users?.length ? data.users : state.users,
    issues: data.issues || state.issues,
    departments: data.departments?.length ? data.departments : state.departments,
    districts: data.districts?.length ? data.districts : state.districts,
    notifications: data.notifications || state.notifications,
    auditLogs: data.auditLogs?.length ? data.auditLogs : state.auditLogs,
    settings: data.settings ? { ...state.settings, ...data.settings } : state.settings
  }));
  return data;
}

const DEFAULT_LOCATION = {
  locationType: 'rural',
  stateId: 'state-ap',
  districtId: 'dist-ntr',
  mandalId: 'mnd-reddygudem',
  villageId: 'vlg-reddygudem',
  pincode: '521215'
};

export function formatRoleLabel(role, language = 'en') {
  if (role === 'super_admin') {
    return language === 'te' ? 'సూపర్ అడ్మిన్' : 'Super Admin';
  }
  if (role === 'admin') {
    return language === 'te' ? 'ప్రభుత్వ అడ్మిన్' : 'Government Admin';
  }
  return language === 'te' ? 'పౌరుడు' : 'Citizen';
}

function nowLabel() {
  return dayjs().format('DD MMM YYYY, hh:mm A');
}

export function loadLocalDb() {
  try {
    const raw = localStorage.getItem(PORTAL_DB_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        users: Array.isArray(parsed.users) && parsed.users.length ? parsed.users : INITIAL_USERS,
        issues: Array.isArray(parsed.issues) && parsed.issues.length ? parsed.issues : INITIAL_ISSUES,
        departments: Array.isArray(parsed.departments) && parsed.departments.length ? parsed.departments : INITIAL_DEPARTMENTS,
        districts: Array.isArray(parsed.districts) && parsed.districts.length ? parsed.districts : INITIAL_DISTRICTS,
        notifications: Array.isArray(parsed.notifications) ? parsed.notifications : INITIAL_NOTIFICATIONS,
        auditLogs: Array.isArray(parsed.auditLogs) ? parsed.auditLogs : INITIAL_AUDIT_LOGS,
        settings: { ...DEFAULT_SYSTEM_SETTINGS, ...(parsed.settings || {}) }
      };
    }
  } catch {
    // Fall through to seeded database
  }

  const seeded = {
    users: INITIAL_USERS,
    issues: INITIAL_ISSUES,
    departments: INITIAL_DEPARTMENTS,
    districts: INITIAL_DISTRICTS,
    notifications: INITIAL_NOTIFICATIONS,
    auditLogs: INITIAL_AUDIT_LOGS,
    settings: DEFAULT_SYSTEM_SETTINGS
  };
  saveLocalDb(seeded);
  return seeded;
}

export function saveLocalDb(dbState) {
  try {
    localStorage.setItem(PORTAL_DB_KEY, JSON.stringify(dbState));
  } catch {
    // Ignore storage quota errors
  }
}

export function updateLocalDb(mutator) {
  const current = loadLocalDb();
  const next = mutator(current);
  saveLocalDb(next);
  return next;
}

export async function appendAuditLog({ action, actorName, actorRole, target, details }) {
  const entry = {
    id: `aud-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    action,
    actorName: actorName || 'System',
    actorRole: actorRole || 'system',
    target: target || '-',
    details: details || '',
    createdAtMs: Date.now(),
    createdAt: nowLabel()
  };

  updateLocalDb((state) => ({
    ...state,
    auditLogs: [entry, ...state.auditLogs].slice(0, 300)
  }));

  if (isFirebaseConfigured && db) {
    try {
      await setDoc(doc(db, 'audit_logs', entry.id), entry);
    } catch {
      // Ignore if unauthenticated or restricted
    }
  }
  return entry;
}

export async function pushNotification({
  title,
  message,
  targetRole = 'super_admin',
  targetUserId,
  districtId,
  issueId
}) {
  const notif = {
    id: `ntf-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    title,
    message,
    targetRole,
    targetUserId: targetUserId || null,
    districtId: districtId || null,
    issueId: issueId || null,
    read: false,
    createdAtMs: Date.now(),
    createdAt: nowLabel()
  };

  updateLocalDb((state) => ({
    ...state,
    notifications: [notif, ...state.notifications].slice(0, 150)
  }));

  if (isFirebaseConfigured && db) {
    try {
      await setDoc(doc(db, 'notifications', notif.id), notif);
    } catch {
      // Ignore non-fatal notification sync errors
    }
  }
  return notif;
}

function buildFallbackProfile(uid, email, displayName, role, language) {
  const localName =
    displayName?.trim() ||
    email
      .split('@')[0]
      .replace(/[._-]+/g, ' ')
      .replace(/\b\w/g, (ch) => ch.toUpperCase())
      .trim() ||
    'User';

  return {
    id: uid,
    username: email.split('@')[0].toLowerCase().replace(/[^a-z0-9_]/g, '_'),
    name: localName,
    phone: '',
    email,
    role,
    status: 'active',
    citizenCategory: role === 'citizen' ? 'General' : undefined,
    userType: 'rural',
    districtId: role === 'super_admin' ? 'all' : 'dist-ntr',
    departmentId: 'all',
    permissions:
      role === 'super_admin'
        ? ['all']
        : role === 'admin'
          ? ['view_issues', 'update_status', 'add_notes']
          : ['submit_issue', 'view_own_issues'],
    language,
    createdAtMs: Date.now(),
    createdAt: nowLabel(),
    lastLoginAt: nowLabel(),
    location: DEFAULT_LOCATION
  };
}

export async function fetchUserProfileFromFirestore(uid) {
  if (!db) return null;
  const snap = await getDoc(doc(db, 'users', uid));
  if (!snap.exists()) return null;
  const data = snap.data();
  const role =
    data.role === 'super_admin' || data.role === 'admin' ? data.role : 'citizen';

  return {
    ...data,
    id: uid,
    role,
    status: data.status === 'inactive' ? 'inactive' : 'active',
    districtId: data.districtId || data.location?.districtId || (role === 'super_admin' ? 'all' : 'dist-ntr'),
    departmentId: data.departmentId || 'all',
    permissions: Array.isArray(data.permissions) ? data.permissions : [],
    userType: data.userType === 'urban' ? 'urban' : 'rural',
    language: data.language === 'te' ? 'te' : 'en',
    location: data.location || DEFAULT_LOCATION
  };
}

async function resolveIdentifierToEmail(identifier, expectedRole) {
  const trimmed = identifier.trim().toLowerCase();
  if (trimmed.includes('@')) return trimmed;

  // Check Firestore usernames lookup first
  if (isFirebaseConfigured && db) {
    try {
      const lookup = await getDoc(doc(db, 'usernames', trimmed));
      if (lookup.exists()) {
        return lookup.data().email;
      }
    } catch {
      // Fallback to local lookup
    }
  }

  // Check local database directory
  const localDb = loadLocalDb();
  const matched = localDb.users.find(
    (u) =>
      (u.username || '').toLowerCase() === trimmed &&
      (!expectedRole || u.role === expectedRole)
  );
  if (matched?.email) return matched.email;

  // Built-in defaults for convenience
  if (trimmed === 'superadmin') return DEMO_SUPER_ADMIN.email;
  if (trimmed === 'admin_ntr') return DEMO_ADMIN.email;
  if (trimmed === 'kj_citizen') return DEMO_USER.email;
  return null;
}

function mapFirebaseAuthError(err, expectedRole) {
  const code = err?.code || '';
  const msg = err?.message || '';
  if (code === 'auth/configuration-not-found' || msg.includes('configuration-not-found')) {
    return new Error(
      'Firebase Authentication is not initialized on project flutter-9a127 yet. Open Firebase Console -> Authentication -> click "Get started" -> enable Email/Password and Phone (add test numbers on Spark, or upgrade to Blaze for live SMS).'
    );
  }
  if (code === 'auth/billing-not-enabled') {
    return new Error(
      'Firebase Phone SMS requires upgrading project flutter-9a127 to the Blaze plan (first 10 SMS/day remain free), OR adding your phone number under Firebase Console -> Authentication -> Sign-in method -> Phone -> "Phone numbers for testing" on the Spark plan.'
    );
  }
  if (code === 'auth/operation-not-allowed') {
    return new Error(
      'This sign-in provider is disabled in Firebase Console. Enable Email/Password and Phone under Authentication -> Sign-in method.'
    );
  }
  if (code === 'auth/invalid-phone-number') {
    return new Error('Invalid mobile number format. Enter a valid 10-digit Indian mobile number.');
  }
  if (code === 'auth/invalid-verification-code') {
    return new Error('Incorrect 6-digit OTP code. Please check the SMS on your phone and try again.');
  }
  if (code === 'auth/code-expired') {
    return new Error('OTP code expired. Click "Change Number / Resend" to request a fresh OTP.');
  }
  if (code === 'auth/too-many-requests') {
    return new Error('Too many OTP requests right now. Please wait a few minutes before trying again.');
  }
  if (code === 'auth/captcha-check-failed') {
    return new Error(
      'reCAPTCHA check failed. Ensure your domain is listed in Firebase Console -> Authentication -> Settings -> Authorized domains.'
    );
  }
  if (
    code === 'auth/invalid-credential' ||
    code === 'auth/user-not-found' ||
    code === 'auth/wrong-password'
  ) {
    return new Error(
      expectedRole === 'citizen'
        ? 'Invalid Email/Username or Password. If you are a new citizen, please register first.'
        : 'Invalid credentials or this official account has not been created in Firebase Authentication yet.'
    );
  }
  if (code === 'auth/email-already-in-use') {
    return new Error('This Email ID is already registered in Firebase. Please sign in instead.');
  }
  if (code === 'auth/network-request-failed') {
    return new Error('Network error while contacting Firebase Authentication. Check your internet connection.');
  }
  return err instanceof Error ? err : new Error('Firebase authentication failed.');
}

export async function loginWithRoleCredentials({
  identifier,
  password,
  expectedRole,
  language
}) {
  const cleanId = identifier.trim();
  if (!cleanId || !password) {
    throw new Error('Please enter your credentials.');
  }

  if (isFirebaseConfigured && auth && db) {
    const resolvedEmail = await resolveIdentifierToEmail(cleanId, expectedRole);
    if (!resolvedEmail) {
      if (expectedRole === 'admin') {
        throw new Error(
          `No Government Admin account found for "${cleanId}". Government Admins must be created by the Super Admin (or added in Firebase Authentication & Firestore users/usernames collections with role "admin").`
        );
      }
      if (expectedRole === 'super_admin') {
        throw new Error(
          `No Super Admin account found for "${cleanId}". Create the Super Admin user in Firebase Authentication and add its users/{uid} & usernames/${cleanId.toLowerCase()} documents with role "super_admin" in Firestore.`
        );
      }
      throw new Error(
        `No Citizen account found for "${cleanId}". Sign in with your registered Email ID, or click Create New Account to register.`
      );
    }

    let cred;
    try {
      cred = await signInWithEmailAndPassword(auth, resolvedEmail, password);
    } catch (err) {
      throw mapFirebaseAuthError(err, expectedRole);
    }
    const existingProfile = await fetchUserProfileFromFirestore(cred.user.uid);

    if (existingProfile) {
      if (existingProfile.status === 'inactive') {
        await signOut(auth);
        throw new Error('Your account is currently deactivated. Contact the Super Admin.');
      }
      if (existingProfile.role !== expectedRole) {
        await signOut(auth);
        throw new Error(
          `This account is registered as ${formatRoleLabel(existingProfile.role, language)}. Please use the ${formatRoleLabel(existingProfile.role, language)} login.`
        );
      }

      const updated = { ...existingProfile, language, lastLoginAt: nowLabel() };
      await updateDoc(doc(db, 'users', cred.user.uid), { lastLoginAt: updated.lastLoginAt });
      await appendAuditLog({
        action: 'LOGIN_SUCCESS',
        actorName: updated.name,
        actorRole: updated.role,
        target: updated.username || updated.email,
        details: `Signed in via ${expectedRole} portal.`
      });
      return updated;
    }

    if (expectedRole !== 'citizen') {
      await signOut(auth);
      throw new Error(
        `No '${expectedRole}' role record found in Firestore for UID ${cred.user.uid}.`
      );
    }

    const newCitizen = buildFallbackProfile(
      cred.user.uid,
      cred.user.email || resolvedEmail,
      cred.user.displayName,
      'citizen',
      language
    );
    await setDoc(doc(db, 'users', cred.user.uid), {
      ...newCitizen,
      createdAtServer: serverTimestamp()
    });
    return newCitizen;
  }

  // Try Node REST API first when Firebase keys are not configured
  if (!isFirebaseConfigured) {
    const apiRes = await apiRequest('/api/auth/login', {
      method: 'POST',
      authRequired: false,
      body: { identifier: cleanId, password, expectedRole }
    });
    if (apiRes?.user && apiRes?.token) {
      setStoredApiToken(apiRes.token);
      const loggedIn = { ...apiRes.user, language };
      await fetchRestBootstrap();
      return loggedIn;
    }
  }

  // Persistent local database mode
  const localDb = loadLocalDb();
  const normalized = cleanId.toLowerCase();
  const found = localDb.users.find(
    (u) =>
      (u.username || '').toLowerCase() === normalized ||
      (u.email || '').toLowerCase() === normalized
  );

  if (!found) {
    throw new Error(
      `Account "${cleanId}" not found. Check your ${expectedRole === 'citizen' ? 'email/username' : 'username'} or register first.`
    );
  }

  if (found.role !== expectedRole) {
    await appendAuditLog({
      action: 'LOGIN_ROLE_MISMATCH',
      actorName: found.name,
      actorRole: found.role,
      target: expectedRole,
      details: `Attempted to sign in to ${expectedRole} portal with ${found.role} credentials.`
    });
    throw new Error(
      `This account is registered as ${formatRoleLabel(found.role, language)}. Please sign in from the ${formatRoleLabel(found.role, language)} portal.`
    );
  }

  if (found.status === 'inactive') {
    throw new Error('This account has been deactivated. Contact the State Super Admin.');
  }

  const expectedPwd = found.passwordHash || 'Swayam@123';
  if (expectedPwd !== password) {
    throw new Error('Incorrect password. Please try again.');
  }

  const loggedIn = { ...found, language, lastLoginAt: nowLabel() };
  updateLocalDb((state) => ({
    ...state,
    users: state.users.map((u) => (u.id === loggedIn.id ? loggedIn : u))
  }));

  await appendAuditLog({
    action: 'LOGIN_SUCCESS',
    actorName: loggedIn.name,
    actorRole: loggedIn.role,
    target: loggedIn.username || loggedIn.email,
    details: `Authenticated into ${formatRoleLabel(loggedIn.role)} portal.`
  });

  return loggedIn;
}

export async function loginWithCitizenOtp({ phone, language = 'en' }) {
  const cleaned = String(phone || '').replace(/\D/g, '').slice(-10);
  if (cleaned.length !== 10) {
    throw new Error('Please enter a valid 10-digit mobile number.');
  }

  if (isFirebaseConfigured && auth && db) {
    throw new Error('Please complete SMS OTP verification via Firebase Phone Authentication.');
  }

  if (!isFirebaseConfigured) {
    const apiRes = await apiRequest('/api/auth/otp-login', {
      method: 'POST',
      authRequired: false,
      body: { phone: cleaned, language }
    });
    if (apiRes?.user && apiRes?.token) {
      setStoredApiToken(apiRes.token);
      await fetchRestBootstrap();
      return { ...apiRes.user, language };
    }
  }

  const localDb = loadLocalDb();
  let citizen = localDb.users.find(
    (u) =>
      u.role === 'citizen' &&
      String(u.phone || '').replace(/\D/g, '').slice(-10) === cleaned
  );

  if (citizen) {
    if (citizen.status === 'inactive') {
      throw new Error('This citizen account is deactivated.');
    }
    citizen = { ...citizen, language, lastLoginAt: nowLabel() };
    updateLocalDb((s) => ({
      ...s,
      users: s.users.map((u) => (u.id === citizen.id ? citizen : u))
    }));
  } else {
    citizen = {
      ...DEMO_USER,
      id: `usr-${Date.now()}`,
      username: `citizen_${cleaned.slice(-4)}`,
      name: `Citizen (${cleaned.slice(-4)})`,
      phone: `+91 ${cleaned}`,
      email: `citizen.${cleaned}@apcivic.demo`,
      language,
      createdAtMs: Date.now(),
      createdAt: nowLabel(),
      lastLoginAt: nowLabel()
    };
    updateLocalDb((s) => ({
      ...s,
      users: [citizen, ...s.users]
    }));
  }

  await appendAuditLog({
    action: 'LOGIN_OTP_SUCCESS',
    actorName: citizen.name,
    actorRole: 'citizen',
    target: citizen.phone,
    details: 'Citizen authenticated via Mobile OTP.'
  });
  return citizen;
}

export async function registerRoleAccount({
  role = 'citizen',
  name,
  username = '',
  phone,
  email,
  password,
  location,
  districtId,
  departmentId = 'all',
  citizenCategory = 'General',
  language = 'en'
}) {
  const cleanEmail = email.trim().toLowerCase();
  const safeRole = role === 'super_admin' || role === 'admin' ? role : 'citizen';
  const emailBase = cleanEmail.split('@')[0].replace(/[^a-z0-9_]/g, '_') || safeRole;
  const requestedUsername = username.trim().toLowerCase().replace(/[^a-z0-9_]/g, '_');

  if (safeRole !== 'citizen' && requestedUsername.length < 3) {
    throw new Error('Username must be at least 3 characters (letters, numbers, or underscores).');
  }

  const resolvedLocation =
    safeRole === 'super_admin'
      ? { locationType: 'urban', stateId: 'state-ap', districtId: 'dist-ntr' }
      : safeRole === 'admin'
        ? {
            locationType: 'rural',
            stateId: 'state-ap',
            districtId: districtId || location?.districtId || 'dist-ntr'
          }
        : sanitizeForFirestore(location) || DEFAULT_LOCATION;

  const permissions =
    safeRole === 'super_admin'
      ? ['all']
      : safeRole === 'admin'
        ? ['view_issues', 'update_status', 'add_notes']
        : ['submit_issue', 'view_own_issues'];

  if (isFirebaseConfigured && auth && db) {
    if (requestedUsername) {
      const existingUsername = await getDoc(doc(db, 'usernames', requestedUsername));
      if (existingUsername.exists()) {
        throw new Error(`Username "${requestedUsername}" is already taken. Please choose another username.`);
      }
    }

    let cred;
    try {
      cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
      await updateProfile(cred.user, { displayName: name.trim() });
    } catch (err) {
      if (err?.code === 'auth/email-already-in-use') {
        try {
          const existingCred = await signInWithEmailAndPassword(auth, cleanEmail, password);
          const existingDoc = await getDoc(doc(db, 'users', existingCred.user.uid));
          if (!existingDoc.exists()) {
            cred = existingCred;
            await updateProfile(cred.user, { displayName: name.trim() });
          } else {
            await signOut(auth);
            throw mapFirebaseAuthError(err, safeRole);
          }
        } catch (recoveryErr) {
          if (recoveryErr?.code === 'auth/invalid-credential' || recoveryErr?.code === 'auth/wrong-password') {
            throw mapFirebaseAuthError(err, safeRole);
          }
          throw mapFirebaseAuthError(recoveryErr, safeRole);
        }
      } else {
        throw mapFirebaseAuthError(err, safeRole);
      }
    }

    const finalUsername =
      requestedUsername || `${emailBase}_${cred.user.uid.slice(0, 4)}`.toLowerCase();

    const profile = {
      id: cred.user.uid,
      username: finalUsername,
      name: name.trim(),
      phone,
      email: cleanEmail,
      role: safeRole,
      status: 'active',
      citizenCategory: safeRole === 'citizen' ? citizenCategory : undefined,
      userType: resolvedLocation.locationType || 'rural',
      districtId:
        safeRole === 'super_admin'
          ? 'all'
          : resolvedLocation.districtId || 'dist-ntr',
      departmentId: safeRole === 'admin' ? departmentId || 'all' : 'all',
      permissions,
      language,
      createdAtMs: Date.now(),
      createdAt: nowLabel(),
      lastLoginAt: nowLabel(),
      location: resolvedLocation
    };

    await setDoc(doc(db, 'users', cred.user.uid), {
      ...profile,
      createdAtServer: serverTimestamp()
    });
    await setDoc(doc(db, 'usernames', finalUsername), {
      email: cleanEmail,
      role: safeRole,
      uid: cred.user.uid
    });
    updateLocalDb((state) => ({
      ...state,
      users: [sanitizeForFirestore(profile), ...state.users.filter((u) => u.id !== profile.id)]
    }));
    await pushNotification({
      title: `New ${formatRoleLabel(safeRole)} Registered`,
      message: `${profile.name} (@${finalUsername}) joined the portal.`,
      targetRole: 'super_admin',
      districtId: profile.districtId
    });
    await appendAuditLog({
      action:
        safeRole === 'super_admin'
          ? 'SUPER_ADMIN_SELF_REGISTERED'
          : safeRole === 'admin'
            ? 'ADMIN_SELF_REGISTERED'
            : 'CITIZEN_SELF_REGISTERED',
      actorName: profile.name,
      actorRole: safeRole,
      target: finalUsername,
      details: `${formatRoleLabel(safeRole)} account registered.`
    });
    return sanitizeForFirestore(profile);
  }

  if (!isFirebaseConfigured && safeRole === 'citizen') {
    const apiRes = await apiRequest('/api/auth/register', {
      method: 'POST',
      authRequired: false,
      body: {
        name,
        phone,
        email: cleanEmail,
        password,
        location: resolvedLocation,
        citizenCategory,
        language
      }
    });
    if (apiRes?.user && apiRes?.token) {
      setStoredApiToken(apiRes.token);
      await fetchRestBootstrap();
      return apiRes.user;
    }
  }

  const localDb = loadLocalDb();
  const finalUsername =
    requestedUsername || `${emailBase}_${String(Date.now()).slice(-3)}`.toLowerCase();
  if (localDb.users.some((u) => (u.email || '').toLowerCase() === cleanEmail)) {
    throw new Error('An account with this email address already exists.');
  }
  if (localDb.users.some((u) => (u.username || '').toLowerCase() === finalUsername)) {
    throw new Error(`Username "${finalUsername}" is already taken.`);
  }

  const id = `${safeRole === 'admin' ? 'adm' : safeRole === 'super_admin' ? 'sup' : 'usr'}-${Date.now()}`;
  const profile = {
    id,
    username: finalUsername,
    name: name.trim(),
    phone,
    email: cleanEmail,
    role: safeRole,
    status: 'active',
    citizenCategory: safeRole === 'citizen' ? citizenCategory : undefined,
    userType: resolvedLocation.locationType || 'rural',
    districtId:
      safeRole === 'super_admin'
        ? 'all'
        : resolvedLocation.districtId || 'dist-ntr',
    departmentId: safeRole === 'admin' ? departmentId || 'all' : 'all',
    permissions,
    language,
    passwordHash: password,
    createdAtMs: Date.now(),
    createdAt: nowLabel(),
    lastLoginAt: nowLabel(),
    location: resolvedLocation
  };

  updateLocalDb((state) => ({
    ...state,
    users: [profile, ...state.users]
  }));

  await pushNotification({
    title: `New ${formatRoleLabel(safeRole)} Registered`,
    message: `${profile.name} (@${finalUsername}) joined the portal.`,
    targetRole: 'super_admin',
    districtId: profile.districtId
  });
  await appendAuditLog({
    action:
      safeRole === 'super_admin'
        ? 'SUPER_ADMIN_SELF_REGISTERED'
        : safeRole === 'admin'
          ? 'ADMIN_SELF_REGISTERED'
          : 'CITIZEN_SELF_REGISTERED',
    actorName: profile.name,
    actorRole: safeRole,
    target: finalUsername,
    details: `${formatRoleLabel(safeRole)} account registered.`
  });
  return profile;
}

export async function registerCitizenSelf(params) {
  return registerRoleAccount({ ...params, role: 'citizen' });
}

export async function registerUserBySuperAdmin({
  name,
  username,
  email,
  phone,
  password,
  role,
  districtId,
  departmentId = 'all',
  permissions = [],
  status = 'active',
  citizenCategory = 'General',
  location,
  actor
}) {
  const cleanEmail = email.trim().toLowerCase();
  const cleanUsername = username.trim().toLowerCase().replace(/\s+/g, '_');

  if (!isFirebaseConfigured) {
    const apiRes = await apiRequest('/api/users', {
      method: 'POST',
      body: {
        name,
        username: cleanUsername,
        email: cleanEmail,
        phone,
        password,
        role,
        districtId,
        departmentId,
        permissions,
        status,
        citizenCategory,
        location
      }
    });
    if (apiRes?.user) {
      await fetchRestBootstrap();
      return apiRes.user;
    }
  }

  const localDb = loadLocalDb();
  if (
    localDb.users.some(
      (u) =>
        (u.username || '').toLowerCase() === cleanUsername ||
        (u.email || '').toLowerCase() === cleanEmail
    )
  ) {
    throw new Error('Username or Email ID already exists in the system.');
  }

  const resolvedLocation = location || {
    locationType: 'rural',
    stateId: 'state-ap',
    districtId: districtId || 'dist-ntr',
    pincode: ''
  };

  let uid = `${role === 'admin' ? 'adm' : 'usr'}-${Date.now()}`;

  if (isFirebaseConfigured && db) {
    const secAuth = getSecondaryAuth();
    if (secAuth) {
      const cred = await createUserWithEmailAndPassword(secAuth, cleanEmail, password);
      uid = cred.user.uid;
      await signOut(secAuth);
    }
  }

  const newUser = {
    id: uid,
    username: cleanUsername,
    name: name.trim(),
    email: cleanEmail,
    phone: phone.trim(),
    role,
    status,
    districtId: districtId || resolvedLocation.districtId || 'dist-ntr',
    departmentId: role === 'admin' ? departmentId || 'all' : 'all',
    permissions:
      role === 'admin'
        ? permissions.length
          ? permissions
          : ['view_issues', 'update_status', 'add_notes']
        : ['submit_issue', 'view_own_issues'],
    citizenCategory: role === 'citizen' ? citizenCategory : undefined,
    userType: resolvedLocation.locationType || 'rural',
    language: 'en',
    passwordHash: password,
    createdAtMs: Date.now(),
    createdAt: nowLabel(),
    lastLoginAt: 'Never',
    location: resolvedLocation
  };

  updateLocalDb((state) => ({
    ...state,
    users: [newUser, ...state.users]
  }));

  if (isFirebaseConfigured && db) {
    const { passwordHash: _omit, ...fbPayload } = newUser;
    await setDoc(doc(db, 'users', uid), {
      ...fbPayload,
      createdAtServer: serverTimestamp()
    });
    await setDoc(doc(db, 'usernames', cleanUsername), {
      email: cleanEmail,
      role,
      uid
    });
  }

  await pushNotification({
    title:
      role === 'admin'
        ? 'New Government Administrator Registered'
        : 'New Citizen Registered by Super Admin',
    message: `${newUser.name} (${newUser.username}) assigned to ${newUser.districtId}.`,
    targetRole: 'super_admin',
    districtId: newUser.districtId
  });

  await appendAuditLog({
    action: role === 'admin' ? 'ADMIN_REGISTERED' : 'CITIZEN_REGISTERED',
    actorName: actor?.name || 'Super Admin',
    actorRole: actor?.role || 'super_admin',
    target: `${newUser.name} (${newUser.username})`,
    details: `Registered ${role} for district ${newUser.districtId}, dept ${newUser.departmentId}.`
  });

  return newUser;
}

export async function updateUserRecord(userId, patch, actor) {
  if (!isFirebaseConfigured) {
    const apiRes = await apiRequest(`/api/users/${userId}`, {
      method: 'PATCH',
      body: patch
    });
    if (apiRes?.user) {
      await fetchRestBootstrap();
      return apiRes.user;
    }
  }
  let updatedUser = null;
  updateLocalDb((state) => ({
    ...state,
    users: state.users.map((u) => {
      if (u.id !== userId) return u;
      updatedUser = {
        ...u,
        ...patch,
        districtId: patch.districtId || patch.location?.districtId || u.districtId
      };
      return updatedUser;
    })
  }));

  if (isFirebaseConfigured && db && updatedUser) {
    const { passwordHash: _omit, ...fbPatch } = patch;
    await updateDoc(doc(db, 'users', userId), fbPatch);
    if (patch.username || patch.email) {
      await setDoc(doc(db, 'usernames', updatedUser.username), {
        email: updatedUser.email,
        role: updatedUser.role,
        uid: userId
      });
    }
  }

  await appendAuditLog({
    action: 'USER_UPDATED',
    actorName: actor?.name || 'System',
    actorRole: actor?.role || 'super_admin',
    target: updatedUser?.name || userId,
    details: `Updated fields: ${Object.keys(patch).join(', ')}`
  });

  return updatedUser;
}

export async function resetUserPassword(userId, newPassword, actor) {
  if (!isFirebaseConfigured) {
    const apiRes = await apiRequest(`/api/users/${userId}/reset-password`, {
      method: 'POST',
      body: { newPassword }
    });
    if (apiRes?.ok) {
      await fetchRestBootstrap();
      return true;
    }
  }
  let targetUser = null;
  updateLocalDb((state) => ({
    ...state,
    users: state.users.map((u) => {
      if (u.id !== userId) return u;
      targetUser = { ...u, passwordHash: newPassword };
      return targetUser;
    })
  }));

  if (isFirebaseConfigured && auth && targetUser?.email) {
    try {
      await sendPasswordResetEmail(auth, targetUser.email);
    } catch {
      // Non-fatal if reset email quota/config differs
    }
  }

  await appendAuditLog({
    action: 'PASSWORD_RESET',
    actorName: actor?.name || 'Super Admin',
    actorRole: actor?.role || 'super_admin',
    target: targetUser?.username || userId,
    details: `Password reset triggered for ${targetUser?.email || userId}.`
  });

  return targetUser;
}

export async function deleteUserRecord(userId, actor) {
  if (!isFirebaseConfigured) {
    const apiRes = await apiRequest(`/api/users/${userId}`, { method: 'DELETE' });
    if (apiRes?.ok) {
      await fetchRestBootstrap();
      return;
    }
  }
  const localDb = loadLocalDb();
  const target = localDb.users.find((u) => u.id === userId);
  if (!target) return;
  if (target.role === 'super_admin') {
    throw new Error('Primary Super Admin accounts cannot be deleted.');
  }

  updateLocalDb((state) => ({
    ...state,
    users: state.users.filter((u) => u.id !== userId)
  }));

  if (isFirebaseConfigured && db) {
    try {
      await deleteDoc(doc(db, 'users', userId));
      if (target.username) {
        await deleteDoc(doc(db, 'usernames', target.username));
      }
    } catch {
      // Ignore if doc only lived locally
    }
  }

  await appendAuditLog({
    action: 'USER_DELETED',
    actorName: actor?.name || 'Super Admin',
    actorRole: actor?.role || 'super_admin',
    target: `${target.name} (${target.username || target.email})`,
    details: `Deleted ${target.role} account.`
  });
}

export async function changeOwnPassword({ user, currentPassword, newPassword }) {
  if (newPassword.length < 6) {
    throw new Error('New password must be at least 6 characters.');
  }

  if (isFirebaseConfigured && auth?.currentUser) {
    const cred = EmailAuthProvider.credential(auth.currentUser.email, currentPassword);
    await reauthenticateWithCredential(auth.currentUser, cred);
    await updatePassword(auth.currentUser, newPassword);
  } else {
    const apiRes = await apiRequest('/api/auth/change-password', {
      method: 'POST',
      body: { currentPassword, newPassword }
    });
    if (apiRes?.ok) {
      await fetchRestBootstrap();
      return;
    }
    const localDb = loadLocalDb();
    const record = localDb.users.find((u) => u.id === user.id);
    if (record && (record.passwordHash || 'Swayam@123') !== currentPassword) {
      throw new Error('Current password is incorrect.');
    }
  }

  updateLocalDb((state) => ({
    ...state,
    users: state.users.map((u) =>
      u.id === user.id ? { ...u, passwordHash: newPassword } : u
    )
  }));

  await appendAuditLog({
    action: 'OWN_PASSWORD_CHANGED',
    actorName: user.name,
    actorRole: user.role,
    target: user.username || user.email,
    details: 'User changed their account password.'
  });
}

export async function sendFirebasePasswordReset(email) {
  if (!isFirebaseConfigured || !auth) return;
  await sendPasswordResetEmail(auth, email.trim());
}

export async function signOutBackend(user) {
  setStoredApiToken('');
  if (user) {
    await appendAuditLog({
      action: 'LOGOUT',
      actorName: user.name,
      actorRole: user.role,
      target: user.username || user.email,
      details: 'User signed out.'
    });
  }
  if (isFirebaseConfigured && auth) {
    await signOut(auth);
  }
}

export function subscribeFirebaseAuth(onProfile) {
  if (!isFirebaseConfigured || !auth) return () => {};
  return onAuthStateChanged(auth, async (fbUser) => {
    if (!fbUser) {
      onProfile(null);
      return;
    }
    try {
      const profile = await fetchUserProfileFromFirestore(fbUser.uid);
      onProfile(profile);
    } catch {
      onProfile(null);
    }
  });
}

export async function createIssueRecord(newIssue, actor) {
  const issueWithTime = {
    ...newIssue,
    createdAtMs: newIssue.createdAtMs || Date.now()
  };

  if (!isFirebaseConfigured) {
    const apiRes = await apiRequest('/api/issues', {
      method: 'POST',
      body: issueWithTime
    });
    if (apiRes?.issue) {
      await fetchRestBootstrap();
      return apiRes.issue;
    }
  }

  if (isFirebaseConfigured && db) {
    try {
      await setDoc(doc(db, 'issues', issueWithTime.id), {
        ...issueWithTime,
        createdAtServer: serverTimestamp()
      });
    } catch (err) {
      updateLocalDb((state) => ({
        ...state,
        issues: state.issues.filter((item) => item.id !== issueWithTime.id)
      }));
      throw new Error(
        err?.message || 'Unable to save complaint to Firebase Firestore. Verify your login session and Firestore rules.'
      );
    }
  }

  updateLocalDb((state) => ({
    ...state,
    issues: [issueWithTime, ...state.issues.filter((item) => item.id !== issueWithTime.id)]
  }));

  await pushNotification({
    title: `New Complaint ${issueWithTime.id}`,
    message: `${issueWithTime.title} (${issueWithTime.location.districtId})`,
    targetRole: 'all_admins',
    districtId: issueWithTime.location.districtId,
    issueId: issueWithTime.id
  });

  await appendAuditLog({
    action: 'COMPLAINT_CREATED',
    actorName: actor?.name || 'Citizen',
    actorRole: actor?.role || 'citizen',
    target: issueWithTime.id,
    details: `${issueWithTime.title} in ${issueWithTime.location.districtId}.`
  });

  return issueWithTime;
}

export async function updateIssueStatusRecord(issueId, nextStatus, updateEntry, actor) {
  if (!isFirebaseConfigured) {
    const apiRes = await apiRequest(`/api/issues/${issueId}/status`, {
      method: 'PATCH',
      body: { nextStatus, updateEntry }
    });
    if (apiRes?.issue) {
      await fetchRestBootstrap();
      return apiRes.issue;
    }
  }
  let targetIssue = null;
  updateLocalDb((state) => ({
    ...state,
    issues: state.issues.map((issue) => {
      if (issue.id !== issueId) return issue;
      targetIssue = {
        ...issue,
        status: nextStatus,
        updatedAt: nowLabel(),
        updates: [...(issue.updates || []), updateEntry]
      };
      return targetIssue;
    })
  }));

  if (isFirebaseConfigured && db) {
    if (!targetIssue) {
      const snap = await getDoc(doc(db, 'issues', issueId));
      if (snap.exists()) {
        const remote = snap.data();
        targetIssue = {
          ...remote,
          id: issueId,
          status: nextStatus,
          updatedAt: nowLabel(),
          updates: [...(remote.updates || []), updateEntry]
        };
      }
    }
    if (targetIssue) {
      await updateDoc(doc(db, 'issues', issueId), {
        status: nextStatus,
        updatedAt: targetIssue.updatedAt,
        updates: targetIssue.updates
      });
    }
  }

  if (targetIssue) {
    await pushNotification({
      title: `Complaint ${issueId} Updated`,
      message: `Status changed to ${nextStatus.replace('_', ' ')}: ${updateEntry.note}`,
      targetRole: 'citizen',
      targetUserId: targetIssue.createdBy,
      districtId: targetIssue.location?.districtId,
      issueId
    });
  }

  await appendAuditLog({
    action: 'COMPLAINT_STATUS_UPDATED',
    actorName: actor?.name || 'Admin',
    actorRole: actor?.role || 'admin',
    target: issueId,
    details: `Status set to ${nextStatus}. Note: ${updateEntry.note}`
  });

  return targetIssue;
}

export async function assignIssueAdminRecord(issueId, adminUser, actor) {
  if (!isFirebaseConfigured) {
    const apiRes = await apiRequest(`/api/issues/${issueId}/assign`, {
      method: 'PATCH',
      body: { adminId: adminUser.id }
    });
    if (apiRes?.issue) {
      await fetchRestBootstrap();
      return apiRes.issue;
    }
  }
  let targetIssue = null;
  updateLocalDb((state) => ({
    ...state,
    issues: state.issues.map((issue) => {
      if (issue.id !== issueId) return issue;
      targetIssue = {
        ...issue,
        assignedAdminId: adminUser.id,
        updatedAt: nowLabel()
      };
      return targetIssue;
    })
  }));

  if (isFirebaseConfigured && db) {
    await updateDoc(doc(db, 'issues', issueId), {
      assignedAdminId: adminUser.id,
      updatedAt: nowLabel()
    });
  }

  await appendAuditLog({
    action: 'COMPLAINT_ASSIGNED',
    actorName: actor?.name || 'Super Admin',
    actorRole: actor?.role || 'super_admin',
    target: issueId,
    details: `Assigned to ${adminUser.name} (${adminUser.username}).`
  });

  return targetIssue;
}

export async function addCommentRecord(issueId, comment) {
  if (!isFirebaseConfigured) {
    const apiRes = await apiRequest(`/api/issues/${issueId}/comments`, {
      method: 'POST',
      body: { comment }
    });
    if (apiRes?.issue) {
      await fetchRestBootstrap();
      return apiRes.issue;
    }
  }
  let targetIssue = null;
  updateLocalDb((state) => ({
    ...state,
    issues: state.issues.map((issue) => {
      if (issue.id !== issueId) return issue;
      targetIssue = {
        ...issue,
        comments: [...(issue.comments || []), comment],
        updatedAt: nowLabel()
      };
      return targetIssue;
    })
  }));

  if (isFirebaseConfigured && db) {
    await updateDoc(doc(db, 'issues', issueId), {
      comments: arrayUnion(comment),
      updatedAt: nowLabel()
    });
  }
  return targetIssue;
}

export async function toggleSupportRecord(issueId, userId) {
  let updated = null;
  updateLocalDb((state) => ({
    ...state,
    issues: state.issues.map((issue) => {
      if (issue.id !== issueId) return issue;
      const list = Array.isArray(issue.supportedBy) ? issue.supportedBy : [];
      const already = list.includes(userId);
      const nextList = already ? list.filter((id) => id !== userId) : [...list, userId];
      updated = {
        ...issue,
        supportedBy: nextList,
        supportedByMe: !already,
        supportCount: already
          ? Math.max(0, (issue.supportCount || 0) - 1)
          : (issue.supportCount || 0) + 1
      };
      return updated;
    })
  }));

  if (isFirebaseConfigured && db && updated) {
    try {
      await updateDoc(doc(db, 'issues', issueId), {
        supportedBy: updated.supportedBy,
        supportCount: updated.supportCount
      });
    } catch {
      // Keep local
    }
  }
  return updated;
}

export async function upsertDepartmentRecord(dept, actor) {
  if (!isFirebaseConfigured) {
    const apiRes = await apiRequest('/api/departments', {
      method: 'POST',
      body: dept
    });
    if (apiRes?.department) {
      await fetchRestBootstrap();
      return apiRes.department;
    }
  }
  const isNew = !loadLocalDb().departments.some((d) => d.id === dept.id);
  const record = {
    ...dept,
    id: dept.id || `cat-${Date.now()}`,
    subCategories: dept.subCategories?.length
      ? dept.subCategories
      : [{ id: `sub-${Date.now()}`, name: 'General Grievance', nameTe: 'సాధారణ ఫిర్యాదు' }]
  };

  updateLocalDb((state) => ({
    ...state,
    departments: isNew
      ? [record, ...state.departments]
      : state.departments.map((d) => (d.id === record.id ? record : d))
  }));

  if (isFirebaseConfigured && db) {
    try {
      await setDoc(doc(db, 'departments', record.id), record);
    } catch {
      // Keep local
    }
  }

  await appendAuditLog({
    action: isNew ? 'DEPARTMENT_CREATED' : 'DEPARTMENT_UPDATED',
    actorName: actor?.name || 'Super Admin',
    actorRole: actor?.role || 'super_admin',
    target: record.name,
    details: `${isNew ? 'Created' : 'Updated'} department (SLA: ${record.slaHours}h, active: ${record.active}).`
  });

  return record;
}

export async function updateDistrictRecord(districtId, patch, actor) {
  if (!isFirebaseConfigured) {
    const apiRes = await apiRequest(`/api/districts/${districtId}`, {
      method: 'PATCH',
      body: patch
    });
    if (apiRes?.district) {
      await fetchRestBootstrap();
      return apiRes.district;
    }
  }
  let updated = null;
  updateLocalDb((state) => ({
    ...state,
    districts: state.districts.map((d) => {
      if (d.id !== districtId) return d;
      updated = { ...d, ...patch };
      return updated;
    })
  }));

  if (isFirebaseConfigured && db && updated) {
    try {
      await setDoc(doc(db, 'districts', districtId), updated);
    } catch {
      // Keep local
    }
  }

  await appendAuditLog({
    action: 'DISTRICT_UPDATED',
    actorName: actor?.name || 'Super Admin',
    actorRole: actor?.role || 'super_admin',
    target: updated?.name || districtId,
    details: `Updated district configuration (${Object.keys(patch).join(', ')}).`
  });

  return updated;
}

export async function markNotificationReadRecord(notifId) {
  if (!isFirebaseConfigured) {
    await apiRequest(`/api/notifications/${notifId}/read`, { method: 'PATCH' });
  }
  updateLocalDb((state) => ({
    ...state,
    notifications: state.notifications.map((n) =>
      n.id === notifId ? { ...n, read: true } : n
    )
  }));
  if (isFirebaseConfigured && db) {
    try {
      await updateDoc(doc(db, 'notifications', notifId), { read: true });
    } catch {
      // Keep local
    }
  }
}

export async function markAllNotificationsReadRecord(user) {
  if (!isFirebaseConfigured) {
    await apiRequest('/api/notifications/read-all', { method: 'POST' });
  }
  updateLocalDb((state) => ({
    ...state,
    notifications: state.notifications.map((n) => {
      if (isNotificationForUser(n, user)) {
        return { ...n, read: true };
      }
      return n;
    })
  }));
}

export function isNotificationForUser(n, user) {
  if (!user) return false;
  if (user.role === 'super_admin') return true;
  if (user.role === 'admin') {
    return (
      n.targetRole === 'all_admins' &&
      (!n.districtId || n.districtId === (user.districtId || user.location?.districtId))
    );
  }
  return n.targetRole === 'citizen' && n.targetUserId === user.id;
}

export async function updateSystemSettingsRecord(nextSettings, actor) {
  if (!isFirebaseConfigured) {
    const apiRes = await apiRequest('/api/settings', {
      method: 'PUT',
      body: nextSettings
    });
    if (apiRes?.settings) {
      await fetchRestBootstrap();
      return apiRes.settings;
    }
  }
  updateLocalDb((state) => ({
    ...state,
    settings: nextSettings
  }));
  if (isFirebaseConfigured && db) {
    try {
      await setDoc(doc(db, 'settings', 'portal'), nextSettings);
    } catch {
      // Keep local
    }
  }
  await appendAuditLog({
    action: 'SETTINGS_UPDATED',
    actorName: actor?.name || 'Super Admin',
    actorRole: actor?.role || 'super_admin',
    target: 'System Settings',
    details: `Updated portal configuration (SLA ${nextSettings.defaultSlaHours}h, Helpline ${nextSettings.helplineNumber}).`
  });
  return nextSettings;
}

export function getAuthorizedIssuesForUser(user, allIssues = []) {
  if (!user) return [];
  if (user.role === 'super_admin') return allIssues;
  if (user.role === 'admin') {
    const assignedDist = user.districtId || user.location?.districtId;
    const assignedDept = user.departmentId || 'all';
    return allIssues.filter((issue) => {
      const distMatch = !assignedDist || issue.location?.districtId === assignedDist;
      const deptMatch = assignedDept === 'all' || issue.categoryId === assignedDept;
      return distMatch && deptMatch;
    });
  }
  return allIssues.filter((issue) => issue.createdBy === user.id);
}

async function seedFirestoreDefaultsIfEmpty(user) {
  if (!isFirebaseConfigured || !db || user?.role !== 'super_admin') return;
  try {
    const deptSnap = await getDocs(collection(db, 'departments'));
    if (deptSnap.empty) {
      await Promise.all(
        INITIAL_DEPARTMENTS.map((dept) => setDoc(doc(db, 'departments', dept.id), dept))
      );
    }
    const distSnap = await getDocs(collection(db, 'districts'));
    if (distSnap.empty) {
      await Promise.all(
        INITIAL_DISTRICTS.map((dist) => setDoc(doc(db, 'districts', dist.id), dist))
      );
    }
    const settingsSnap = await getDoc(doc(db, 'settings', 'portal'));
    if (!settingsSnap.exists()) {
      await setDoc(doc(db, 'settings', 'portal'), DEFAULT_SYSTEM_SETTINGS);
    }
  } catch {
    // Non-fatal if rules or network prevent initial seed
  }
}

export async function hydrateFromFirestore(user, onUpdate) {
  if (!isFirebaseConfigured || !db || !user) return () => {};
  const unsubs = [];

  void seedFirestoreDefaultsIfEmpty(user);

  try {
    let qIssues;
    if (user.role === 'citizen') {
      qIssues = query(
        collection(db, 'issues'),
        where('createdBy', '==', user.id)
      );
    } else if (user.role === 'admin') {
      const assignedDist = user.districtId || user.location?.districtId || 'dist-ntr';
      qIssues = query(
        collection(db, 'issues'),
        where('location.districtId', '==', assignedDist)
      );
    } else {
      qIssues = query(collection(db, 'issues'), orderBy('createdAtMs', 'desc'));
    }

    unsubs.push(
      onSnapshot(qIssues, (snap) => {
        const list = snap.docs
          .map((d) => ({ ...d.data(), id: d.id }))
          .sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0));

        if (user.role === 'super_admin') {
          if (list.length > 0) {
            updateLocalDb((s) => ({ ...s, issues: list }));
            onUpdate({ issues: list });
          }
        } else {
          onUpdate({ scopedRemoteIssues: list });
        }
      })
    );

    if (user.role === 'super_admin') {
      unsubs.push(
        onSnapshot(collection(db, 'users'), (snap) => {
          if (!snap.empty) {
            const list = snap.docs.map((d) => ({ ...d.data(), id: d.id }));
            updateLocalDb((s) => ({ ...s, users: list }));
            onUpdate({ users: list });
          }
        })
      );
      unsubs.push(
        onSnapshot(query(collection(db, 'audit_logs'), orderBy('createdAtMs', 'desc')), (snap) => {
          if (!snap.empty) {
            const list = snap.docs.map((d) => ({ ...d.data(), id: d.id }));
            updateLocalDb((s) => ({ ...s, auditLogs: list }));
            onUpdate({ auditLogs: list });
          }
        })
      );
    }

    unsubs.push(
      onSnapshot(collection(db, 'departments'), (snap) => {
        if (!snap.empty) {
          const list = snap.docs.map((d) => ({ ...d.data(), id: d.id }));
          updateLocalDb((s) => ({ ...s, departments: list }));
          onUpdate({ departments: list });
        }
      })
    );

    unsubs.push(
      onSnapshot(collection(db, 'districts'), (snap) => {
        if (!snap.empty) {
          const list = snap.docs.map((d) => ({ ...d.data(), id: d.id }));
          updateLocalDb((s) => ({ ...s, districts: list }));
          onUpdate({ districts: list });
        }
      })
    );

    const qNotifs =
      user.role === 'super_admin'
        ? collection(db, 'notifications')
        : user.role === 'admin'
          ? query(collection(db, 'notifications'), where('targetRole', '==', 'all_admins'))
          : query(collection(db, 'notifications'), where('targetUserId', '==', user.id));

    unsubs.push(
      onSnapshot(qNotifs, (snap) => {
        const list = snap.docs
          .map((d) => ({ ...d.data(), id: d.id }))
          .sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0));
        updateLocalDb((s) => ({ ...s, notifications: list }));
        onUpdate({ notifications: list });
      })
    );

    unsubs.push(
      onSnapshot(doc(db, 'settings', 'portal'), (snap) => {
        if (snap.exists()) {
          const next = snap.data();
          updateLocalDb((s) => ({ ...s, settings: { ...s.settings, ...next } }));
          onUpdate({ settings: next });
        }
      })
    );
  } catch {
    // Keep local fallback seamlessly
  }

  return () => unsubs.forEach((u) => u());
}
