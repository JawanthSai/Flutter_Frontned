import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dayjs from 'dayjs';
import {
  DEFAULT_SYSTEM_SETTINGS,
  INITIAL_AUDIT_LOGS,
  INITIAL_DEPARTMENTS,
  INITIAL_DISTRICTS,
  INITIAL_ISSUES,
  INITIAL_NOTIFICATIONS,
  INITIAL_USERS
} from '../src/data/demoData.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_FILE = path.join(__dirname, 'db.json');
const PORT = Number(process.env.PORT || 4000);
const TOKEN_SECRET =
  process.env.JWT_SECRET || 'swayam-vikasam-ap-governance-dev-secret-2026';

function hashPassword(plain, salt = crypto.randomBytes(16).toString('hex')) {
  const derived = crypto.scryptSync(plain, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(plain, stored) {
  if (!stored) return false;
  if (!stored.includes(':')) {
    return plain === stored;
  }
  const [salt, keyHex] = stored.split(':');
  const derived = crypto.scryptSync(plain, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  return keyBuf.length === derived.length && crypto.timingSafeEqual(keyBuf, derived);
}

function signToken(user) {
  const payload = {
    uid: user.id,
    role: user.role,
    username: user.username,
    districtId: user.districtId || user.location?.districtId || 'all',
    departmentId: user.departmentId || 'all',
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7 // 7 days
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto
    .createHmac('sha256', TOKEN_SECRET)
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyToken(token) {
  if (!token || !token.includes('.')) return null;
  const [encoded, sig] = token.split('.');
  const expectedSig = crypto
    .createHmac('sha256', TOKEN_SECRET)
    .update(encoded)
    .digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (!payload.exp || payload.exp < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

function sanitizeUser(u) {
  if (!u) return null;
  const { passwordHash: _omit, ...rest } = u;
  return rest;
}

function nowLabel() {
  return dayjs().format('DD MMM YYYY, hh:mm A');
}

function ensureDb() {
  if (fs.existsSync(DB_FILE)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
      return {
        users: parsed.users || [],
        issues: parsed.issues || [],
        departments: parsed.departments || INITIAL_DEPARTMENTS,
        districts: parsed.districts || INITIAL_DISTRICTS,
        notifications: parsed.notifications || [],
        auditLogs: parsed.auditLogs || [],
        settings: { ...DEFAULT_SYSTEM_SETTINGS, ...(parsed.settings || {}) }
      };
    } catch {
      // Re-seed if corrupted
    }
  }

  const seededUsers = INITIAL_USERS.map((u) => ({
    ...u,
    passwordHash: hashPassword(u.passwordHash || 'Swayam@123')
  }));

  const initial = {
    users: seededUsers,
    issues: INITIAL_ISSUES,
    departments: INITIAL_DEPARTMENTS,
    districts: INITIAL_DISTRICTS,
    notifications: INITIAL_NOTIFICATIONS,
    auditLogs: INITIAL_AUDIT_LOGS,
    settings: DEFAULT_SYSTEM_SETTINGS
  };
  fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf8');
  return initial;
}

function writeDb(dbState) {
  fs.writeFileSync(DB_FILE, JSON.stringify(dbState, null, 2), 'utf8');
}

function addAudit(dbState, { action, actorName, actorRole, target, details }) {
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
  dbState.auditLogs = [entry, ...(dbState.auditLogs || [])].slice(0, 400);
  return entry;
}

function addNotification(dbState, { title, message, targetRole, targetUserId, districtId, issueId }) {
  const n = {
    id: `ntf-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    title,
    message,
    targetRole: targetRole || 'super_admin',
    targetUserId: targetUserId || null,
    districtId: districtId || null,
    issueId: issueId || null,
    read: false,
    createdAtMs: Date.now(),
    createdAt: nowLabel()
  };
  dbState.notifications = [n, ...(dbState.notifications || [])].slice(0, 200);
  return n;
}

function scopeIssuesForUser(user, allIssues) {
  if (user.role === 'super_admin') return allIssues;
  if (user.role === 'admin') {
    const dist = user.districtId || user.location?.districtId;
    const dept = user.departmentId || 'all';
    return allIssues.filter(
      (i) =>
        (!dist || i.location?.districtId === dist) &&
        (dept === 'all' || i.categoryId === dept)
    );
  }
  return allIssues.filter((i) => i.createdBy === user.id);
}

function scopeNotificationsForUser(user, allNotifs) {
  if (user.role === 'super_admin') return allNotifs;
  if (user.role === 'admin') {
    const dist = user.districtId || user.location?.districtId;
    return allNotifs.filter(
      (n) => n.targetRole === 'all_admins' && (!n.districtId || n.districtId === dist)
    );
  }
  return allNotifs.filter(
    (n) => n.targetRole === 'citizen' && n.targetUserId === user.id
  );
}

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,PATCH,PUT,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type,Authorization'
  });
  res.end(JSON.stringify(payload));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 2 * 1024 * 1024) {
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

function authenticate(req, dbState) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const payload = verifyToken(token);
  if (!payload) return null;
  const user = dbState.users.find((u) => u.id === payload.uid);
  if (!user || user.status === 'inactive') return null;
  return user;
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET,POST,PATCH,PUT,DELETE,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type,Authorization'
    });
    return res.end();
  }

  const parsedUrl = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  const pathname = parsedUrl.pathname.replace(/\/+$/, '') || '/';
  const dbState = ensureDb();

  try {
    // Public Health & Settings
    if (req.method === 'GET' && pathname === '/api/health') {
      return sendJson(res, 200, {
        ok: true,
        service: 'swayam-vikasam-api',
        districts: dbState.districts.length,
        timestamp: Date.now()
      });
    }

    if (req.method === 'GET' && pathname === '/api/settings/public') {
      return sendJson(res, 200, { settings: dbState.settings });
    }

    // Auth: Login
    if (req.method === 'POST' && pathname === '/api/auth/login') {
      const { identifier = '', password = '', expectedRole } = await readBody(req);
      const norm = String(identifier).trim().toLowerCase();
      if (!norm || !password) {
        return sendJson(res, 400, { error: 'Credentials are required.' });
      }
      if (expectedRole && expectedRole !== 'citizen' && norm.includes('@')) {
        return sendJson(res, 400, {
          error: 'Super Admin and Government Admin must sign in using their Username.'
        });
      }

      const found = dbState.users.find(
        (u) =>
          (u.username || '').toLowerCase() === norm ||
          (u.email || '').toLowerCase() === norm
      );
      if (!found) {
        return sendJson(res, 401, { error: `Account "${identifier}" not found.` });
      }
      if (expectedRole && found.role !== expectedRole) {
        addAudit(dbState, {
          action: 'LOGIN_ROLE_MISMATCH',
          actorName: found.name,
          actorRole: found.role,
          target: expectedRole,
          details: `Blocked login attempt into ${expectedRole} portal.`
        });
        writeDb(dbState);
        return sendJson(res, 403, {
          error: `Account is registered as ${found.role}. Please use the ${found.role} portal.`
        });
      }
      if (found.status === 'inactive') {
        return sendJson(res, 403, { error: 'Your account is currently deactivated.' });
      }
      if (!verifyPassword(password, found.passwordHash)) {
        return sendJson(res, 401, { error: 'Incorrect password.' });
      }

      found.lastLoginAt = nowLabel();
      addAudit(dbState, {
        action: 'LOGIN_SUCCESS',
        actorName: found.name,
        actorRole: found.role,
        target: found.username || found.email,
        details: `Authenticated via REST API into ${found.role} portal.`
      });
      writeDb(dbState);

      return sendJson(res, 200, {
        token: signToken(found),
        user: sanitizeUser(found)
      });
    }

    // Auth: Citizen OTP Login
    if (req.method === 'POST' && pathname === '/api/auth/otp-login') {
      const { phone = '', language = 'en' } = await readBody(req);
      const cleaned = String(phone).replace(/\D/g, '').slice(-10);
      if (cleaned.length !== 10) {
        return sendJson(res, 400, { error: 'Valid 10-digit mobile number required.' });
      }

      let citizen = dbState.users.find(
        (u) =>
          u.role === 'citizen' &&
          String(u.phone || '').replace(/\D/g, '').slice(-10) === cleaned
      );

      if (!citizen) {
        citizen = {
          id: `usr-${Date.now()}`,
          username: `citizen_${cleaned.slice(-4)}`,
          name: `Citizen (${cleaned.slice(-4)})`,
          phone: `+91 ${cleaned}`,
          email: `citizen.${cleaned}@apcivic.demo`,
          role: 'citizen',
          status: 'active',
          citizenCategory: 'General',
          userType: 'rural',
          districtId: 'dist-ntr',
          departmentId: 'all',
          permissions: ['submit_issue', 'view_own_issues'],
          language,
          passwordHash: hashPassword('Swayam@123'),
          createdAtMs: Date.now(),
          createdAt: nowLabel(),
          lastLoginAt: nowLabel(),
          location: {
            locationType: 'rural',
            stateId: 'state-ap',
            districtId: 'dist-ntr',
            mandalId: 'mnd-reddygudem',
            villageId: 'vlg-reddygudem',
            pincode: '521215'
          }
        };
        dbState.users.unshift(citizen);
      } else {
        if (citizen.status === 'inactive') {
          return sendJson(res, 403, { error: 'This citizen account is deactivated.' });
        }
        citizen.lastLoginAt = nowLabel();
      }

      addAudit(dbState, {
        action: 'LOGIN_OTP_SUCCESS',
        actorName: citizen.name,
        actorRole: 'citizen',
        target: citizen.phone,
        details: 'Citizen authenticated via Mobile OTP.'
      });
      writeDb(dbState);

      return sendJson(res, 200, {
        token: signToken(citizen),
        user: sanitizeUser(citizen)
      });
    }

    // Auth: Citizen Self-Registration
    if (req.method === 'POST' && pathname === '/api/auth/register') {
      if (dbState.settings?.allowCitizenSelfRegistration === false) {
        return sendJson(res, 403, {
          error: 'Citizen self-registration is currently disabled by administrator.'
        });
      }
      const {
        name = '',
        email = '',
        phone = '',
        password = '',
        location,
        citizenCategory = 'General',
        language = 'en'
      } = await readBody(req);

      const cleanEmail = String(email).trim().toLowerCase();
      if (!name.trim() || !cleanEmail || password.length < 6) {
        return sendJson(res, 400, {
          error: 'Valid full name, email, and 6+ character password are required.'
        });
      }
      if (dbState.users.some((u) => (u.email || '').toLowerCase() === cleanEmail)) {
        return sendJson(res, 409, { error: 'Email already registered.' });
      }

      const username = `${cleanEmail.split('@')[0].replace(/[^a-z0-9_]/g, '_')}_${String(Date.now()).slice(-3)}`;
      const profile = {
        id: `usr-${Date.now()}`,
        username,
        name: name.trim(),
        phone,
        email: cleanEmail,
        role: 'citizen',
        status: 'active',
        citizenCategory,
        userType: location?.locationType || 'rural',
        districtId: location?.districtId || 'dist-ntr',
        departmentId: 'all',
        permissions: ['submit_issue', 'view_own_issues'],
        language,
        passwordHash: hashPassword(password),
        createdAtMs: Date.now(),
        createdAt: nowLabel(),
        lastLoginAt: nowLabel(),
        location
      };

      dbState.users.unshift(profile);
      addNotification(dbState, {
        title: 'New Citizen Self-Registered',
        message: `${profile.name} (${citizenCategory}) registered.`,
        targetRole: 'super_admin',
        districtId: profile.districtId
      });
      addAudit(dbState, {
        action: 'CITIZEN_SELF_REGISTERED',
        actorName: profile.name,
        actorRole: 'citizen',
        target: profile.email,
        details: `Self-registered under ${citizenCategory}.`
      });
      writeDb(dbState);

      return sendJson(res, 201, {
        token: signToken(profile),
        user: sanitizeUser(profile)
      });
    }

    // All routes below require authenticated Bearer token
    const currentUser = authenticate(req, dbState);
    if (!currentUser) {
      return sendJson(res, 401, { error: 'Authentication required.' });
    }

    // Bootstrap role-scoped state
    if (req.method === 'GET' && pathname === '/api/bootstrap') {
      const scopedIssues = scopeIssuesForUser(currentUser, dbState.issues);
      const scopedNotifications = scopeNotificationsForUser(
        currentUser,
        dbState.notifications
      );
      const visibleUsers =
        currentUser.role === 'super_admin'
          ? dbState.users.map(sanitizeUser)
          : currentUser.role === 'admin'
            ? dbState.users
                .filter(
                  (u) =>
                    u.id === currentUser.id ||
                    u.districtId === (currentUser.districtId || currentUser.location?.districtId)
                )
                .map(sanitizeUser)
            : [sanitizeUser(currentUser)];

      return sendJson(res, 200, {
        user: sanitizeUser(currentUser),
        users: visibleUsers,
        issues: scopedIssues,
        departments: dbState.departments,
        districts: dbState.districts,
        notifications: scopedNotifications,
        auditLogs: currentUser.role === 'super_admin' ? dbState.auditLogs : [],
        settings: dbState.settings
      });
    }

    // Change own password
    if (req.method === 'POST' && pathname === '/api/auth/change-password') {
      const { currentPassword = '', newPassword = '' } = await readBody(req);
      if (!verifyPassword(currentPassword, currentUser.passwordHash)) {
        return sendJson(res, 400, { error: 'Current password is incorrect.' });
      }
      if (newPassword.length < 6) {
        return sendJson(res, 400, { error: 'New password must be at least 6 characters.' });
      }
      currentUser.passwordHash = hashPassword(newPassword);
      addAudit(dbState, {
        action: 'OWN_PASSWORD_CHANGED',
        actorName: currentUser.name,
        actorRole: currentUser.role,
        target: currentUser.username || currentUser.email,
        details: 'Password updated via authenticated profile.'
      });
      writeDb(dbState);
      return sendJson(res, 200, { ok: true });
    }

    // Register User (Super Admin Only)
    if (req.method === 'POST' && pathname === '/api/users') {
      if (currentUser.role !== 'super_admin') {
        return sendJson(res, 403, { error: 'Super Admin access required.' });
      }
      const body = await readBody(req);
      const cleanEmail = String(body.email || '').trim().toLowerCase();
      const cleanUsername = String(body.username || '')
        .trim()
        .toLowerCase()
        .replace(/\s+/g, '_');

      if (!body.name?.trim() || !cleanEmail || !cleanUsername || (body.password || '').length < 6) {
        return sendJson(res, 400, {
          error: 'Name, username, email, and 6+ char password are required.'
        });
      }
      if (
        dbState.users.some(
          (u) =>
            (u.username || '').toLowerCase() === cleanUsername ||
            (u.email || '').toLowerCase() === cleanEmail
        )
      ) {
        return sendJson(res, 409, { error: 'Username or Email already exists.' });
      }

      const role = body.role === 'admin' ? 'admin' : 'citizen';
      const newUser = {
        id: `${role === 'admin' ? 'adm' : 'usr'}-${Date.now()}`,
        username: cleanUsername,
        name: body.name.trim(),
        email: cleanEmail,
        phone: String(body.phone || '').trim(),
        role,
        status: body.status === 'inactive' ? 'inactive' : 'active',
        districtId: body.districtId || body.location?.districtId || 'dist-ntr',
        departmentId: role === 'admin' ? body.departmentId || 'all' : 'all',
        permissions:
          role === 'admin'
            ? body.permissions?.length
              ? body.permissions
              : ['view_issues', 'update_status', 'add_notes']
            : ['submit_issue', 'view_own_issues'],
        citizenCategory: role === 'citizen' ? body.citizenCategory || 'General' : undefined,
        userType: body.location?.locationType || 'rural',
        language: 'en',
        passwordHash: hashPassword(body.password),
        createdAtMs: Date.now(),
        createdAt: nowLabel(),
        lastLoginAt: 'Never',
        location: body.location || {
          locationType: 'rural',
          stateId: 'state-ap',
          districtId: body.districtId || 'dist-ntr',
          pincode: ''
        }
      };

      dbState.users.unshift(newUser);
      addNotification(dbState, {
        title:
          role === 'admin'
            ? 'New Government Administrator Registered'
            : 'New Citizen Registered',
        message: `${newUser.name} (@${newUser.username}) added by Super Admin.`,
        targetRole: 'super_admin',
        districtId: newUser.districtId
      });
      addAudit(dbState, {
        action: role === 'admin' ? 'ADMIN_REGISTERED' : 'CITIZEN_REGISTERED',
        actorName: currentUser.name,
        actorRole: currentUser.role,
        target: `${newUser.name} (${newUser.username})`,
        details: `Registered ${role} for district ${newUser.districtId}.`
      });
      writeDb(dbState);
      return sendJson(res, 201, { user: sanitizeUser(newUser) });
    }

    // Update User
    if (req.method === 'PATCH' && pathname.startsWith('/api/users/')) {
      const targetId = pathname.split('/')[3];
      const patch = await readBody(req);
      if (currentUser.role !== 'super_admin' && currentUser.id !== targetId) {
        return sendJson(res, 403, { error: 'Forbidden.' });
      }
      const target = dbState.users.find((u) => u.id === targetId);
      if (!target) return sendJson(res, 404, { error: 'User not found.' });

      if (currentUser.role !== 'super_admin') {
        delete patch.role;
        delete patch.status;
        delete patch.permissions;
      }
      delete patch.passwordHash;
      Object.assign(target, patch);
      if (patch.location?.districtId && !patch.districtId && target.role !== 'super_admin') {
        target.districtId = patch.location.districtId;
      }

      addAudit(dbState, {
        action: 'USER_UPDATED',
        actorName: currentUser.name,
        actorRole: currentUser.role,
        target: target.name,
        details: `Updated fields: ${Object.keys(patch).join(', ')}`
      });
      writeDb(dbState);
      return sendJson(res, 200, { user: sanitizeUser(target) });
    }

    // Reset User Password (Super Admin Only)
    if (req.method === 'POST' && pathname.match(/^\/api\/users\/[^/]+\/reset-password$/)) {
      if (currentUser.role !== 'super_admin') {
        return sendJson(res, 403, { error: 'Super Admin access required.' });
      }
      const targetId = pathname.split('/')[3];
      const { newPassword = '' } = await readBody(req);
      if (newPassword.length < 6) {
        return sendJson(res, 400, { error: 'Minimum 6 characters required.' });
      }
      const target = dbState.users.find((u) => u.id === targetId);
      if (!target) return sendJson(res, 404, { error: 'User not found.' });
      target.passwordHash = hashPassword(newPassword);
      addAudit(dbState, {
        action: 'PASSWORD_RESET',
        actorName: currentUser.name,
        actorRole: currentUser.role,
        target: target.username || target.email,
        details: 'Password reset by Super Admin.'
      });
      writeDb(dbState);
      return sendJson(res, 200, { ok: true });
    }

    // Delete User (Super Admin Only)
    if (req.method === 'DELETE' && pathname.startsWith('/api/users/')) {
      if (currentUser.role !== 'super_admin') {
        return sendJson(res, 403, { error: 'Super Admin access required.' });
      }
      const targetId = pathname.split('/')[3];
      const target = dbState.users.find((u) => u.id === targetId);
      if (!target) return sendJson(res, 404, { error: 'User not found.' });
      if (target.role === 'super_admin') {
        return sendJson(res, 400, { error: 'Super Admin cannot be deleted.' });
      }
      dbState.users = dbState.users.filter((u) => u.id !== targetId);
      addAudit(dbState, {
        action: 'USER_DELETED',
        actorName: currentUser.name,
        actorRole: currentUser.role,
        target: `${target.name} (${target.username || target.email})`,
        details: `Deleted ${target.role} account.`
      });
      writeDb(dbState);
      return sendJson(res, 200, { ok: true });
    }

    // Create Complaint
    if (req.method === 'POST' && pathname === '/api/issues') {
      const body = await readBody(req);
      const issue = {
        ...body,
        createdBy: currentUser.id,
        createdAtMs: body.createdAtMs || Date.now()
      };
      dbState.issues.unshift(issue);
      addNotification(dbState, {
        title: `New Complaint ${issue.id}`,
        message: `${issue.title} (${issue.location?.districtId})`,
        targetRole: 'all_admins',
        districtId: issue.location?.districtId,
        issueId: issue.id
      });
      addAudit(dbState, {
        action: 'COMPLAINT_CREATED',
        actorName: currentUser.name,
        actorRole: currentUser.role,
        target: issue.id,
        details: issue.title
      });
      writeDb(dbState);
      return sendJson(res, 201, { issue });
    }

    // Update Issue Status (Admin / Super Admin)
    if (req.method === 'PATCH' && pathname.match(/^\/api\/issues\/[^/]+\/status$/)) {
      if (currentUser.role === 'citizen') {
        return sendJson(res, 403, { error: 'Officers only.' });
      }
      const issueId = pathname.split('/')[3];
      const { nextStatus, updateEntry } = await readBody(req);
      const issue = dbState.issues.find((i) => i.id === issueId);
      if (!issue) return sendJson(res, 404, { error: 'Complaint not found.' });

      if (
        currentUser.role === 'admin' &&
        issue.location?.districtId !== (currentUser.districtId || currentUser.location?.districtId)
      ) {
        return sendJson(res, 403, { error: 'Complaint is outside your district.' });
      }

      issue.status = nextStatus;
      issue.updatedAt = nowLabel();
      issue.updates = [...(issue.updates || []), updateEntry];

      addNotification(dbState, {
        title: `Complaint ${issueId} Updated`,
        message: `Status changed to ${nextStatus}: ${updateEntry?.note || ''}`,
        targetRole: 'citizen',
        targetUserId: issue.createdBy,
        districtId: issue.location?.districtId,
        issueId
      });
      addAudit(dbState, {
        action: 'COMPLAINT_STATUS_UPDATED',
        actorName: currentUser.name,
        actorRole: currentUser.role,
        target: issueId,
        details: `Updated status to ${nextStatus}.`
      });
      writeDb(dbState);
      return sendJson(res, 200, { issue });
    }

    // Assign Admin (Super Admin Only)
    if (req.method === 'PATCH' && pathname.match(/^\/api\/issues\/[^/]+\/assign$/)) {
      if (currentUser.role !== 'super_admin') {
        return sendJson(res, 403, { error: 'Super Admin access required.' });
      }
      const issueId = pathname.split('/')[3];
      const { adminId } = await readBody(req);
      const issue = dbState.issues.find((i) => i.id === issueId);
      const adminUser = dbState.users.find((u) => u.id === adminId && u.role === 'admin');
      if (!issue || !adminUser) return sendJson(res, 404, { error: 'Record not found.' });

      issue.assignedAdminId = adminUser.id;
      issue.updatedAt = nowLabel();
      addAudit(dbState, {
        action: 'COMPLAINT_ASSIGNED',
        actorName: currentUser.name,
        actorRole: currentUser.role,
        target: issueId,
        details: `Assigned to ${adminUser.name}.`
      });
      writeDb(dbState);
      return sendJson(res, 200, { issue });
    }

    // Add Comment
    if (req.method === 'POST' && pathname.match(/^\/api\/issues\/[^/]+\/comments$/)) {
      const issueId = pathname.split('/')[3];
      const { comment } = await readBody(req);
      const issue = dbState.issues.find((i) => i.id === issueId);
      if (!issue) return sendJson(res, 404, { error: 'Complaint not found.' });
      if (currentUser.role === 'citizen' && issue.createdBy !== currentUser.id) {
        return sendJson(res, 403, { error: 'Forbidden.' });
      }
      issue.comments = [...(issue.comments || []), comment];
      issue.updatedAt = nowLabel();
      writeDb(dbState);
      return sendJson(res, 200, { issue });
    }

    // Upsert Department (Super Admin Only)
    if (req.method === 'POST' && pathname === '/api/departments') {
      if (currentUser.role !== 'super_admin') {
        return sendJson(res, 403, { error: 'Super Admin access required.' });
      }
      const dept = await readBody(req);
      const idx = dbState.departments.findIndex((d) => d.id === dept.id);
      const record = {
        ...dept,
        id: dept.id || `cat-${Date.now()}`,
        subCategories: dept.subCategories?.length
          ? dept.subCategories
          : [{ id: `sub-${Date.now()}`, name: 'General Grievance', nameTe: 'సాధారణ ఫిర్యాదు' }]
      };
      if (idx >= 0) dbState.departments[idx] = record;
      else dbState.departments.unshift(record);
      addAudit(dbState, {
        action: idx >= 0 ? 'DEPARTMENT_UPDATED' : 'DEPARTMENT_CREATED',
        actorName: currentUser.name,
        actorRole: currentUser.role,
        target: record.name,
        details: `SLA ${record.slaHours}h.`
      });
      writeDb(dbState);
      return sendJson(res, 200, { department: record });
    }

    // Update District (Super Admin Only)
    if (req.method === 'PATCH' && pathname.startsWith('/api/districts/')) {
      if (currentUser.role !== 'super_admin') {
        return sendJson(res, 403, { error: 'Super Admin access required.' });
      }
      const distId = pathname.split('/')[3];
      const patch = await readBody(req);
      const dist = dbState.districts.find((d) => d.id === distId);
      if (!dist) return sendJson(res, 404, { error: 'District not found.' });
      Object.assign(dist, patch);
      addAudit(dbState, {
        action: 'DISTRICT_UPDATED',
        actorName: currentUser.name,
        actorRole: currentUser.role,
        target: dist.name,
        details: `Updated fields: ${Object.keys(patch).join(', ')}`
      });
      writeDb(dbState);
      return sendJson(res, 200, { district: dist });
    }

    // Notifications Read
    if (req.method === 'PATCH' && pathname.match(/^\/api\/notifications\/[^/]+\/read$/)) {
      const notifId = pathname.split('/')[3];
      const n = dbState.notifications.find((item) => item.id === notifId);
      if (n) n.read = true;
      writeDb(dbState);
      return sendJson(res, 200, { ok: true });
    }

    if (req.method === 'POST' && pathname === '/api/notifications/read-all') {
      const visibleIds = new Set(
        scopeNotificationsForUser(currentUser, dbState.notifications).map((n) => n.id)
      );
      dbState.notifications.forEach((n) => {
        if (visibleIds.has(n.id)) n.read = true;
      });
      writeDb(dbState);
      return sendJson(res, 200, { ok: true });
    }

    // System Settings (Super Admin Only)
    if (req.method === 'PUT' && pathname === '/api/settings') {
      if (currentUser.role !== 'super_admin') {
        return sendJson(res, 403, { error: 'Super Admin access required.' });
      }
      const nextSettings = await readBody(req);
      dbState.settings = { ...dbState.settings, ...nextSettings };
      addAudit(dbState, {
        action: 'SETTINGS_UPDATED',
        actorName: currentUser.name,
        actorRole: currentUser.role,
        target: 'System Settings',
        details: `Updated SLA ${dbState.settings.defaultSlaHours}h.`
      });
      writeDb(dbState);
      return sendJson(res, 200, { settings: dbState.settings });
    }

    return sendJson(res, 404, { error: `Unknown endpoint: ${pathname}` });
  } catch (err) {
    return sendJson(res, 500, {
      error: err instanceof Error ? err.message : 'Internal server error'
    });
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Swayam Vikasam Backend API listening on http://127.0.0.1:${PORT}`);
});
