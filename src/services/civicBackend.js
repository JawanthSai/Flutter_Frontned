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
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where
} from 'firebase/firestore';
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
      throw new Error(
        `No ${formatRoleLabel(expectedRole, language)} account found for "${cleanId}".`
      );
    }

    const cred = await signInWithEmailAndPassword(auth, resolvedEmail, password);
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

export async function registerCitizenSelf({
  name,
  phone,
  email,
  password,
  location,
  citizenCategory = 'General',
  language = 'en'
}) {
  const cleanEmail = email.trim().toLowerCase();
  const usernameBase = cleanEmail.split('@')[0].replace(/[^a-z0-9_]/g, '_') || 'citizen';

  if (isFirebaseConfigured && auth && db) {
    const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
    await updateProfile(cred.user, { displayName: name.trim() });

    const profile = {
      id: cred.user.uid,
      username: `${usernameBase}_${cred.user.uid.slice(0, 4)}`.toLowerCase(),
      name: name.trim(),
      phone,
      email: cleanEmail,
      role: 'citizen',
      status: 'active',
      citizenCategory,
      userType: location.locationType,
      districtId: location.districtId,
      departmentId: 'all',
      permissions: ['submit_issue', 'view_own_issues'],
      language,
      createdAtMs: Date.now(),
      createdAt: nowLabel(),
      lastLoginAt: nowLabel(),
      location
    };

    await setDoc(doc(db, 'users', cred.user.uid), {
      ...profile,
      createdAtServer: serverTimestamp()
    });
    await setDoc(doc(db, 'usernames', profile.username), {
      email: cleanEmail,
      role: 'citizen',
      uid: cred.user.uid
    });
    await pushNotification({
      title: 'New Citizen Self-Registered',
      message: `${profile.name} registered from ${profile.districtId}.`,
      targetRole: 'super_admin',
      districtId: profile.districtId
    });
    await appendAuditLog({
      action: 'CITIZEN_SELF_REGISTERED',
      actorName: profile.name,
      actorRole: 'citizen',
      target: profile.email,
      details: `Citizen registered under ${citizenCategory} category.`
    });
    return profile;
  }

  const localDb = loadLocalDb();
  if (localDb.users.some((u) => (u.email || '').toLowerCase() === cleanEmail)) {
    throw new Error('An account with this email address already exists.');
  }

  const id = `usr-${Date.now()}`;
  const profile = {
    id,
    username: `${usernameBase}_${String(Date.now()).slice(-3)}`,
    name: name.trim(),
    phone,
    email: cleanEmail,
    role: 'citizen',
    status: 'active',
    citizenCategory,
    userType: location.locationType,
    districtId: location.districtId,
    departmentId: 'all',
    permissions: ['submit_issue', 'view_own_issues'],
    language,
    passwordHash: password,
    createdAtMs: Date.now(),
    createdAt: nowLabel(),
    lastLoginAt: nowLabel(),
    location
  };

  updateLocalDb((state) => ({
    ...state,
    users: [profile, ...state.users]
  }));

  await pushNotification({
    title: 'New Citizen Registered',
    message: `${profile.name} (${citizenCategory}) joined the portal.`,
    targetRole: 'super_admin',
    districtId: profile.districtId
  });
  await appendAuditLog({
    action: 'CITIZEN_SELF_REGISTERED',
    actorName: profile.name,
    actorRole: 'citizen',
    target: profile.email,
    details: `Citizen self-registered under ${citizenCategory} category.`
  });

  return profile;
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

  updateLocalDb((state) => ({
    ...state,
    issues: [issueWithTime, ...state.issues]
  }));

  if (isFirebaseConfigured && db) {
    try {
      await setDoc(doc(db, 'issues', issueWithTime.id), {
        ...issueWithTime,
        createdAtServer: serverTimestamp()
      });
    } catch {
      // Keep local persistence if Firestore offline
    }
  }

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

  if (isFirebaseConfigured && db && targetIssue) {
    try {
      await updateDoc(doc(db, 'issues', issueId), {
        status: nextStatus,
        updatedAt: targetIssue.updatedAt,
        updates: targetIssue.updates
      });
    } catch {
      // Keep local state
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

  if (isFirebaseConfigured && db && targetIssue) {
    try {
      await updateDoc(doc(db, 'issues', issueId), {
        assignedAdminId: adminUser.id,
        updatedAt: targetIssue.updatedAt
      });
    } catch {
      // Keep local
    }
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

  if (isFirebaseConfigured && db && targetIssue) {
    try {
      await updateDoc(doc(db, 'issues', issueId), {
        comments: targetIssue.comments,
        updatedAt: targetIssue.updatedAt
      });
    } catch {
      // Keep local
    }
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

/**
 * Backend-filtered query for Citizens: strictly returns only complaints
 * created by the authenticated citizen (Firestore `where('createdBy', '==', uid)`
 * or filtered persistent local store).
 */
export async function fetchScopedIssuesFromBackend(user) {
  if (!user) return [];
  const localDb = loadLocalDb();

  if (isFirebaseConfigured && db) {
    try {
      let qIssues;
      if (user.role === 'citizen') {
        qIssues = query(
          collection(db, 'issues'),
          where('createdBy', '==', user.id)
        );
      } else if (user.role === 'admin') {
        const dist = user.districtId || user.location?.districtId;
        qIssues = dist
          ? query(
              collection(db, 'issues'),
              where('location.districtId', '==', dist)
            )
          : query(collection(db, 'issues'), orderBy('createdAtMs', 'desc'));
      } else {
        qIssues = query(collection(db, 'issues'), orderBy('createdAtMs', 'desc'));
      }
      const snap = await getDocs(qIssues);
      if (!snap.empty) {
        const remote = snap.docs
          .map((d) => ({ ...d.data(), id: d.id }))
          .sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0));
        return remote;
      }
    } catch {
      // Fallback to local backend filtering
    }
  }

  if (user.role === 'citizen') {
    return localDb.issues.filter((i) => i.createdBy === user.id);
  }
  if (user.role === 'admin') {
    const dist = user.districtId || user.location?.districtId;
    const dept = user.departmentId || 'all';
    return localDb.issues.filter(
      (i) =>
        (!dist || i.location?.districtId === dist) &&
        (dept === 'all' || i.categoryId === dept)
    );
  }
  return localDb.issues;
}

export async function hydrateFromFirestore(user, onUpdate) {
  if (!isFirebaseConfigured || !db || !user) return () => {};
  const unsubs = [];

  try {
    const qIssues =
      user.role === 'citizen'
        ? query(collection(db, 'issues'), where('createdBy', '==', user.id))
        : user.role === 'admin' && (user.districtId || user.location?.districtId)
          ? query(
              collection(db, 'issues'),
              where(
                'location.districtId',
                '==',
                user.districtId || user.location?.districtId
              )
            )
          : query(collection(db, 'issues'), orderBy('createdAtMs', 'desc'));

    unsubs.push(
      onSnapshot(qIssues, (snap) => {
        if (!snap.empty) {
          const list = snap.docs
            .map((d) => ({ ...d.data(), id: d.id }))
            .sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0));
          if (user.role === 'super_admin') {
            updateLocalDb((s) => ({ ...s, issues: list }));
          }
          onUpdate({ issues: list });
        }
      })
    );

    if (user.role === 'super_admin' || user.role === 'admin') {
      unsubs.push(
        onSnapshot(collection(db, 'users'), (snap) => {
          if (!snap.empty) {
            const list = snap.docs.map((d) => ({ ...d.data(), id: d.id }));
            updateLocalDb((s) => ({ ...s, users: list }));
            onUpdate({ users: list });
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
  } catch {
    // Keep local fallback seamlessly
  }

  return () => unsubs.forEach((u) => u());
}
