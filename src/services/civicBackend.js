import { createUserWithEmailAndPassword, onAuthStateChanged, sendPasswordResetEmail, signInWithEmailAndPassword, signOut, updateProfile } from 'firebase/auth';
import { addDoc, arrayRemove, arrayUnion, collection, doc, getDoc, onSnapshot, orderBy, query, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { DEMO_ADMIN, DEMO_SUPER_ADMIN, DEMO_USER, INITIAL_ISSUES } from '../data/demoData';
import { auth, db, isFirebaseConfigured } from '../lib/firebase';
const DEFAULT_LOCATION = {
    locationType: 'rural',
    stateId: 'state-ap',
    districtId: 'dist-ntr',
    mandalId: 'mnd-reddygudem',
    villageId: 'vlg-reddygudem',
    pincode: '521215'
};
export function formatRoleLabel(role, language) {
    if (role === 'super_admin') {
        return language === 'te' ? 'సూపర్ అడ్మిన్' : 'Super Admin';
    }
    if (role === 'admin') {
        return language === 'te' ? 'అడ్మిన్' : 'Admin';
    }
    return language === 'te' ? 'పౌరుడు' : 'Citizen';
}
function buildFallbackProfile(uid, email, displayName, role, language) {
    const localName = displayName?.trim() ||
        email
            .split('@')[0]
            .replace(/[._-]+/g, ' ')
            .replace(/\b\w/g, (ch) => ch.toUpperCase())
            .trim() ||
        'User';
    return {
        id: uid,
        name: localName,
        phone: '',
        email,
        role,
        userType: 'rural',
        language,
        location: DEFAULT_LOCATION
    };
}
export async function fetchUserProfileFromFirestore(uid) {
    if (!db)
        return null;
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists())
        return null;
    const data = snap.data();
    const role = data.role === 'super_admin' || data.role === 'admin'
        ? data.role
        : 'citizen';
    return {
        id: uid,
        name: data.name || 'User',
        phone: data.phone || '',
        email: data.email || '',
        role,
        userType: data.userType === 'urban' ? 'urban' : 'rural',
        language: data.language === 'te' ? 'te' : 'en',
        location: data.location || DEFAULT_LOCATION
    };
}
export async function loginWithFirebaseRole(email, password, expectedRole, language) {
    if (!isFirebaseConfigured || !auth || !db) {
        throw new Error('Firebase is not configured yet.');
    }
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    const existingProfile = await fetchUserProfileFromFirestore(cred.user.uid);
    if (existingProfile) {
        if (existingProfile.role !== expectedRole) {
            await signOut(auth);
            throw new Error(language === 'te'
                ? `ఈ ఖాతా '${formatRoleLabel(existingProfile.role, language)}' గా నమోదై ఉంది. దయచేసి సరైన లాగిన్ ఎంచుకోండి.`
                : `This account is registered as ${formatRoleLabel(existingProfile.role, language)}. Please switch to the ${formatRoleLabel(existingProfile.role, language)} login screen.`);
        }
        return { ...existingProfile, language };
    }
    // First-time sign-in for a user created directly in Firebase Auth Console:
    // Only allow auto-provisioning as 'citizen'. Admin and Super Admin must have a Firestore role doc.
    if (expectedRole !== 'citizen') {
        await signOut(auth);
        throw new Error(language === 'te'
            ? `ఈ ఖాతాకు Firestore లో '${expectedRole}' అనుమతి లేదు. users/${cred.user.uid} డాక్యుమెంట్‌లో role: "${expectedRole}" సెట్ చేయండి.`
            : `No '${expectedRole}' role record found in Firestore for this account. Create users/${cred.user.uid} with role: "${expectedRole}" in Firebase Console.`);
    }
    const newCitizen = buildFallbackProfile(cred.user.uid, cred.user.email || email.trim(), cred.user.displayName, 'citizen', language);
    await setDoc(doc(db, 'users', cred.user.uid), {
        ...newCitizen,
        createdAt: serverTimestamp()
    });
    return newCitizen;
}
export async function registerCitizenInFirebase(params) {
    if (!isFirebaseConfigured || !auth || !db) {
        throw new Error('Firebase is not configured yet.');
    }
    const cred = await createUserWithEmailAndPassword(auth, params.email.trim(), params.password);
    await updateProfile(cred.user, { displayName: params.name.trim() });
    const profile = {
        id: cred.user.uid,
        name: params.name.trim(),
        phone: params.phone,
        email: params.email.trim(),
        role: 'citizen',
        userType: params.location.locationType,
        language: params.language,
        location: params.location
    };
    await setDoc(doc(db, 'users', cred.user.uid), {
        ...profile,
        createdAt: serverTimestamp()
    });
    return profile;
}
export async function sendFirebasePasswordReset(email) {
    if (!isFirebaseConfigured || !auth)
        return;
    await sendPasswordResetEmail(auth, email.trim());
}
export async function signOutFirebase() {
    if (!isFirebaseConfigured || !auth)
        return;
    await signOut(auth);
}
export function subscribeFirebaseAuth(onProfile) {
    if (!isFirebaseConfigured || !auth) {
        return () => { };
    }
    return onAuthStateChanged(auth, async (fbUser) => {
        if (!fbUser) {
            onProfile(null);
            return;
        }
        try {
            const profile = await fetchUserProfileFromFirestore(fbUser.uid);
            onProfile(profile);
        }
        catch {
            onProfile(null);
        }
    });
}
export async function updateUserProfileLocationInFirebase(uid, location) {
    if (!isFirebaseConfigured || !db)
        return;
    await updateDoc(doc(db, 'users', uid), {
        userType: location.locationType,
        location
    });
}
export function subscribeIssuesFromFirebase(userId, onIssues) {
    if (!isFirebaseConfigured || !db) {
        return () => { };
    }
    const q = query(collection(db, 'issues'), orderBy('createdAtMs', 'desc'));
    return onSnapshot(q, (snapshot) => {
        if (snapshot.empty) {
            onIssues([]);
            return;
        }
        const list = snapshot.docs.map((d) => {
            const raw = d.data();
            const supportedBy = Array.isArray(raw.supportedBy) ? raw.supportedBy : [];
            return {
                ...raw,
                id: d.id,
                supportedByMe: supportedBy.includes(userId)
            };
        });
        onIssues(list);
    }, () => {
        onIssues(INITIAL_ISSUES);
    });
}
export async function createIssueInFirebase(issue) {
    if (!isFirebaseConfigured || !db)
        return null;
    const { id: _localId, supportedByMe: _supported, ...payload } = issue;
    const ref = await addDoc(collection(db, 'issues'), {
        ...payload,
        supportedBy: [],
        createdAtMs: Date.now()
    });
    return ref.id;
}
export async function toggleSupportInFirebase(issue, userId) {
    if (!isFirebaseConfigured || !db)
        return;
    const already = Boolean(issue.supportedByMe);
    await updateDoc(doc(db, 'issues', issue.id), {
        supportCount: already
            ? Math.max(0, issue.supportCount - 1)
            : issue.supportCount + 1,
        supportedBy: already ? arrayRemove(userId) : arrayUnion(userId),
        updatedAt: 'Just now'
    });
}
export async function addCommentInFirebase(issueId, comment) {
    if (!isFirebaseConfigured || !db)
        return;
    await updateDoc(doc(db, 'issues', issueId), {
        comments: arrayUnion(comment),
        updatedAt: 'Just now'
    });
}
export async function updateIssueStatusInFirebase(issueId, nextStatus, updateEntry) {
    if (!isFirebaseConfigured || !db)
        return;
    await updateDoc(doc(db, 'issues', issueId), {
        status: nextStatus,
        updatedAt: 'Just now',
        updates: arrayUnion(updateEntry)
    });
}
export function getDemoAccountForRole(role) {
    if (role === 'super_admin')
        return DEMO_SUPER_ADMIN;
    if (role === 'admin')
        return DEMO_ADMIN;
    return DEMO_USER;
}
