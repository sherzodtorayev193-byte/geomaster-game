import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const BOOTSTRAPPED_ADMIN_EMAIL = 'sherzodtorayev193@gmail.com';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid ?? null,
      email: auth.currentUser?.email ?? null,
      emailVerified: auth.currentUser?.emailVerified ?? null,
      isAnonymous: auth.currentUser?.isAnonymous ?? null,
      tenantId: auth.currentUser?.tenantId ?? null,
      providerInfo:
        auth.currentUser?.providerData?.map((p) => ({
          providerId: p.providerId,
          email: p.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

let connectionTested = false;
export async function testFirestoreConnection(): Promise<boolean> {
  if (connectionTested) return true;
  connectionTested = true;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Firebase connection check: client is offline.');
    }
    return false;
  }
}

export type UserRole = 'student' | 'teacher' | 'admin';

export interface UserProfile {
  uid: string;
  displayName: string;
  role: UserRole;
  countryIso2: string;
  continent: string;
  xp: number;
  rankTitle: string;
  email?: string;
}

export interface LeaderboardRecord {
  uid: string;
  displayName: string;
  countryIso2: string;
  continent: string;
  xp: number;
  totalScore: number;
  weeklyScore: number;
  monthlyScore: number;
  bestAccuracy: number;
  rankTitle: string;
}

export interface ClassroomRecord {
  id: string;
  name: string;
  subject: string;
  gradeLevel: string;
  teacherId: string;
  teacherName: string;
  joinCode: string;
}

export interface AssignmentRecord {
  id: string;
  classId: string;
  teacherId: string;
  title: string;
  topic: string;
  difficulty: number;
  dueDate: string;
  status: 'active' | 'archived';
}

export interface SubmissionRecord {
  uid: string;
  studentName: string;
  assignmentId: string;
  classId: string;
  score: number;
  correctCount: number;
  totalQuestions: number;
  accuracyPct: number;
}

export interface CustomQuestionRecord {
  id: string;
  authorId: string;
  authorName: string;
  categoryId: string;
  difficulty: number;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  fact: string;
  language: 'uz' | 'en' | 'ru';
  status: 'pending' | 'approved' | 'rejected';
}

export interface GeoBattleRoom {
  id: string;
  hostId: string;
  hostName: string;
  guestId: string;
  guestName: string;
  topic: string;
  difficulty: number;
  status: 'waiting' | 'active' | 'finished';
  questionIds: string[];
  currentIndex: number;
  hostScore: number;
  guestScore: number;
  hostAnswered: number;
  guestAnswered: number;
  winnerId: string;
}

export interface AnnouncementRecord {
  id: string;
  title: string;
  body: string;
  authorId: string;
  pinned: boolean;
}

export interface AuditLogRecord {
  id: string;
  actorId: string;
  actorName: string;
  action: string;
  targetCollection: string;
  targetId: string;
  summary: string;
}

export const XP_RANKS: { minXp: number; titleUz: string; titleEn: string; titleRu: string }[] = [
  { minXp: 0, titleUz: 'Boshlang‘ich', titleEn: 'Beginner', titleRu: 'Новичок' },
  { minXp: 250, titleUz: 'Sayyoh', titleEn: 'Explorer', titleRu: 'Исследователь' },
  { minXp: 700, titleUz: 'Navigator', titleEn: 'Navigator', titleRu: 'Навигатор' },
  { minXp: 1400, titleUz: 'Kartograf', titleEn: 'Cartographer', titleRu: 'Картограф' },
  { minXp: 2400, titleUz: 'Geo Ekspert', titleEn: 'Geo Expert', titleRu: 'Гео-эксперт' },
  { minXp: 3800, titleUz: 'Geo Master', titleEn: 'Geo Master', titleRu: 'Гео-мастер' },
  { minXp: 5600, titleUz: 'Grand Explorer', titleEn: 'Grand Explorer', titleRu: 'Великий исследователь' },
  { minXp: 8000, titleUz: 'Olimpiada Chempioni', titleEn: 'Olympiad Champion', titleRu: 'Чемпион олимпиады' },
  { minXp: 12000, titleUz: 'Jahon Chempioni', titleEn: 'World Champion', titleRu: 'Чемпион мира' },
];

export function computeRankForXp(xp: number): string {
  let rank = XP_RANKS[0].titleUz;
  for (const r of XP_RANKS) {
    if (xp >= r.minXp) rank = r.titleUz;
  }
  return rank;
}

export function sanitizeDocId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 120) || `id-${Date.now()}`;
}

export async function signInWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutAccount(): Promise<void> {
  await signOut(auth);
}

export function subscribeAuth(cb: (user: User | null) => void): Unsubscribe {
  return onAuthStateChanged(auth, cb);
}

export async function getOrCreateUserProfile(
  user: User,
  preferredRole: 'student' | 'teacher' = 'student'
): Promise<UserProfile> {
  const uid = sanitizeDocId(user.uid);
  const publicPath = `users/${uid}`;
  const privatePath = `users/${uid}/private/info`;

  let isAdminEmail =
    Boolean(user.emailVerified) &&
    user.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase();

  try {
    const adminSnap = await getDoc(doc(db, 'admins', uid));
    if (adminSnap.exists()) isAdminEmail = true;
  } catch {
    // Not an admin doc; normal path
  }

  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (snap.exists()) {
      const data = snap.data() as UserProfile;
      let email = user.email || undefined;
      try {
        const privSnap = await getDoc(doc(db, 'users', uid, 'private', 'info'));
        if (privSnap.exists()) {
          email = (privSnap.data() as { email?: string }).email || email;
        }
      } catch {
        // Fallback safely
      }
      return {
        ...data,
        role: isAdminEmail ? 'admin' : data.role,
        email,
      };
    }

    const assignedRole: UserRole = isAdminEmail ? 'admin' : preferredRole;
    const displayName = (user.displayName || user.email?.split('@')[0] || 'Geo Explorer').slice(0, 80);
    const rankTitle = computeRankForXp(0);

    await setDoc(doc(db, 'users', uid), {
      uid,
      displayName,
      role: assignedRole,
      countryIso2: 'uz',
      continent: 'Asia',
      xp: 0,
      rankTitle,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    await setDoc(doc(db, 'users', uid, 'private', 'info'), {
      uid,
      email: (user.email || 'user@geomaster.local').slice(0, 160),
      preferredLanguage: 'uz',
      themeMode: 'dark',
      updatedAt: serverTimestamp(),
    });

    await setDoc(doc(db, 'leaderboardEntries', uid), {
      uid,
      displayName,
      countryIso2: 'uz',
      continent: 'Asia',
      xp: 0,
      totalScore: 0,
      weeklyScore: 0,
      monthlyScore: 0,
      bestAccuracy: 0,
      rankTitle,
      updatedAt: serverTimestamp(),
    });

    return {
      uid,
      displayName,
      role: assignedRole,
      countryIso2: 'uz',
      continent: 'Asia',
      xp: 0,
      rankTitle,
      email: user.email || undefined,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `${publicPath} | ${privatePath}`);
  }
}

export async function updateUserProfileFields(
  uid: string,
  updates: { displayName: string; countryIso2: string; continent: string }
): Promise<void> {
  const safeUid = sanitizeDocId(uid);
  const safeName = updates.displayName.trim().slice(0, 80) || 'Geo Explorer';
  const safeIso = /^[a-z]{2}$/.test(updates.countryIso2) ? updates.countryIso2 : 'uz';
  const safeContinent = updates.continent.slice(0, 40) || 'Asia';
  try {
    await updateDoc(doc(db, 'users', safeUid), {
      displayName: safeName,
      countryIso2: safeIso,
      continent: safeContinent,
      updatedAt: serverTimestamp(),
    });
    await updateDoc(doc(db, 'leaderboardEntries', safeUid), {
      displayName: safeName,
      countryIso2: safeIso,
      continent: safeContinent,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `users/${safeUid}`);
  }
}

export async function syncLeaderboardScore(
  profile: UserProfile,
  stats: {
    xp: number;
    totalScore: number;
    weeklyScore: number;
    monthlyScore: number;
    bestAccuracy: number;
  }
): Promise<void> {
  if (!auth.currentUser) return;
  const uid = sanitizeDocId(profile.uid);
  const rankTitle = computeRankForXp(stats.xp);
  try {
    await setDoc(
      doc(db, 'leaderboardEntries', uid),
      {
        uid,
        displayName: profile.displayName.slice(0, 80),
        countryIso2: profile.countryIso2,
        continent: profile.continent,
        xp: Math.max(0, Math.round(stats.xp)),
        totalScore: Math.max(0, Math.round(stats.totalScore)),
        weeklyScore: Math.max(0, Math.round(stats.weeklyScore)),
        monthlyScore: Math.max(0, Math.round(stats.monthlyScore)),
        bestAccuracy: Math.min(100, Math.max(0, Math.round(stats.bestAccuracy))),
        rankTitle,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `leaderboardEntries/${uid}`);
  }
}

export async function fetchGlobalLeaderboard(limitCount = 100): Promise<LeaderboardRecord[]> {
  try {
    const q = query(
      collection(db, 'leaderboardEntries'),
      where('totalScore', '>=', 0),
      orderBy('totalScore', 'desc'),
      limit(Math.min(100, limitCount))
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as LeaderboardRecord);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'leaderboardEntries');
  }
}

export async function createClassroomDoc(input: {
  name: string;
  subject: string;
  gradeLevel: string;
  teacherId: string;
  teacherName: string;
}): Promise<ClassroomRecord> {
  const id = sanitizeDocId(`cls-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`);
  const joinCode = Math.random().toString(36).substring(2, 8).toUpperCase().replace(/[^A-Z0-9]/g, 'A');
  const record: ClassroomRecord = {
    id,
    name: input.name.trim().slice(0, 100),
    subject: input.subject.trim().slice(0, 60) || 'Geografiya',
    gradeLevel: input.gradeLevel.trim().slice(0, 30) || '7-sinf',
    teacherId: sanitizeDocId(input.teacherId),
    teacherName: input.teacherName.trim().slice(0, 80),
    joinCode,
  };
  try {
    await setDoc(doc(db, 'classrooms', id), {
      ...record,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return record;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `classrooms/${id}`);
  }
}

export async function fetchTeacherClassrooms(teacherId: string): Promise<ClassroomRecord[]> {
  try {
    const q = query(
      collection(db, 'classrooms'),
      where('teacherId', '==', sanitizeDocId(teacherId)),
      limit(30)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as ClassroomRecord);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'classrooms');
  }
}

export async function joinClassroomByCode(
  joinCode: string,
  student: { uid: string; displayName: string }
): Promise<ClassroomRecord | null> {
  const code = joinCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (code.length < 4) return null;
  try {
    const q = query(collection(db, 'classrooms'), where('joinCode', '==', code), limit(1));
    const snap = await getDocs(q);
    if (snap.empty) return null;
    const cls = snap.docs[0].data() as ClassroomRecord;
    const safeUid = sanitizeDocId(student.uid);
    await setDoc(doc(db, 'classrooms', cls.id, 'members', safeUid), {
      uid: safeUid,
      classId: cls.id,
      displayName: student.displayName.trim().slice(0, 80),
      joinedAt: serverTimestamp(),
    });
    return cls;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'classrooms/join');
  }
}

export async function createAssignmentDoc(input: {
  classId: string;
  teacherId: string;
  title: string;
  topic: string;
  difficulty: number;
  dueDate: string;
}): Promise<AssignmentRecord> {
  const id = sanitizeDocId(`asg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`);
  const record: AssignmentRecord = {
    id,
    classId: sanitizeDocId(input.classId),
    teacherId: sanitizeDocId(input.teacherId),
    title: input.title.trim().slice(0, 120),
    topic: input.topic.trim().slice(0, 80),
    difficulty: Math.min(5, Math.max(1, Math.round(input.difficulty))),
    dueDate: input.dueDate.slice(0, 40),
    status: 'active',
  };
  try {
    await setDoc(doc(db, 'assignments', id), {
      ...record,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return record;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `assignments/${id}`);
  }
}

export async function fetchAssignmentsForTeacher(teacherId: string): Promise<AssignmentRecord[]> {
  try {
    const q = query(
      collection(db, 'assignments'),
      where('teacherId', '==', sanitizeDocId(teacherId)),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as AssignmentRecord);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'assignments');
  }
}

export async function fetchAssignmentsForClass(classId: string): Promise<AssignmentRecord[]> {
  try {
    const q = query(
      collection(db, 'assignments'),
      where('classId', '==', sanitizeDocId(classId)),
      limit(30)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as AssignmentRecord);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'assignments');
  }
}

export async function fetchAssignmentSubmissions(assignmentId: string): Promise<SubmissionRecord[]> {
  const safeId = sanitizeDocId(assignmentId);
  try {
    const q = query(collection(db, 'assignments', safeId, 'submissions'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as SubmissionRecord);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, `assignments/${safeId}/submissions`);
  }
}

export async function submitAssignmentScore(input: SubmissionRecord): Promise<void> {
  const safeAsg = sanitizeDocId(input.assignmentId);
  const safeUid = sanitizeDocId(input.uid);
  try {
    await setDoc(doc(db, 'assignments', safeAsg, 'submissions', safeUid), {
      uid: safeUid,
      studentName: input.studentName.trim().slice(0, 80) || 'Student',
      assignmentId: safeAsg,
      classId: sanitizeDocId(input.classId),
      score: Math.max(0, Math.round(input.score)),
      correctCount: Math.max(0, Math.round(input.correctCount)),
      totalQuestions: Math.max(1, Math.round(input.totalQuestions)),
      accuracyPct: Math.min(100, Math.max(0, Math.round(input.accuracyPct))),
      submittedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `assignments/${safeAsg}/submissions/${safeUid}`);
  }
}

export async function publishCustomQuestion(
  qInput: Omit<CustomQuestionRecord, 'id' | 'status'> & { status?: 'pending' | 'approved' }
): Promise<CustomQuestionRecord> {
  const id = sanitizeDocId(`cq-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`);
  const rec: CustomQuestionRecord = {
    id,
    authorId: sanitizeDocId(qInput.authorId),
    authorName: qInput.authorName.trim().slice(0, 80),
    categoryId: qInput.categoryId.slice(0, 50),
    difficulty: Math.min(5, Math.max(1, Math.round(qInput.difficulty))),
    prompt: qInput.prompt.trim().slice(0, 500),
    options: qInput.options.slice(0, 4).map((o) => o.trim().slice(0, 160)),
    correctIndex: Math.min(3, Math.max(0, Math.round(qInput.correctIndex))),
    explanation: qInput.explanation.trim().slice(0, 800),
    fact: qInput.fact.trim().slice(0, 500),
    language: qInput.language,
    status: qInput.status || 'approved',
  };
  try {
    await setDoc(doc(db, 'customQuestions', id), {
      ...rec,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return rec;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `customQuestions/${id}`);
  }
}

export async function fetchApprovedCustomQuestions(limitCount = 40): Promise<CustomQuestionRecord[]> {
  try {
    const q = query(
      collection(db, 'customQuestions'),
      where('status', '==', 'approved'),
      limit(limitCount)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as CustomQuestionRecord);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'customQuestions');
  }
}

export async function createGeoBattleRoom(input: {
  hostId: string;
  hostName: string;
  topic: string;
  difficulty: number;
  questionIds: string[];
}): Promise<GeoBattleRoom> {
  const id = sanitizeDocId(`battle-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`);
  const room: GeoBattleRoom = {
    id,
    hostId: sanitizeDocId(input.hostId),
    hostName: input.hostName.trim().slice(0, 80),
    guestId: '',
    guestName: '',
    topic: input.topic.slice(0, 60),
    difficulty: Math.min(5, Math.max(1, input.difficulty)),
    status: 'waiting',
    questionIds: input.questionIds.slice(0, 15),
    currentIndex: 0,
    hostScore: 0,
    guestScore: 0,
    hostAnswered: 0,
    guestAnswered: 0,
    winnerId: '',
  };
  try {
    await setDoc(doc(db, 'geoBattles', id), {
      ...room,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return room;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `geoBattles/${id}`);
  }
}

export async function joinGeoBattleRoom(
  roomId: string,
  guest: { uid: string; displayName: string }
): Promise<void> {
  const safeRoom = sanitizeDocId(roomId);
  try {
    await updateDoc(doc(db, 'geoBattles', safeRoom), {
      guestId: sanitizeDocId(guest.uid),
      guestName: guest.displayName.trim().slice(0, 80),
      status: 'active',
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `geoBattles/${safeRoom}`);
  }
}

export async function updateGeoBattleProgress(
  roomId: string,
  role: 'host' | 'guest',
  patch: {
    score: number;
    answered: number;
    currentIndex: number;
    status?: 'active' | 'finished';
    winnerId?: string;
  }
): Promise<void> {
  const safeRoom = sanitizeDocId(roomId);
  const payload: Record<string, unknown> =
    role === 'host'
      ? {
          hostScore: patch.score,
          hostAnswered: patch.answered,
          currentIndex: patch.currentIndex,
          updatedAt: serverTimestamp(),
        }
      : {
          guestScore: patch.score,
          guestAnswered: patch.answered,
          currentIndex: patch.currentIndex,
          updatedAt: serverTimestamp(),
        };
  if (patch.status) payload.status = patch.status;
  if (patch.winnerId !== undefined) payload.winnerId = patch.winnerId;

  try {
    await updateDoc(doc(db, 'geoBattles', safeRoom), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `geoBattles/${safeRoom}`);
  }
}

export function subscribeGeoBattleRoom(
  roomId: string,
  onData: (room: GeoBattleRoom | null) => void
): Unsubscribe {
  const safeRoom = sanitizeDocId(roomId);
  return onSnapshot(
    doc(db, 'geoBattles', safeRoom),
    (snap) => {
      onData(snap.exists() ? (snap.data() as GeoBattleRoom) : null);
    },
    (error) => handleFirestoreError(error, OperationType.GET, `geoBattles/${safeRoom}`)
  );
}

export async function listWaitingGeoBattles(): Promise<GeoBattleRoom[]> {
  try {
    const q = query(collection(db, 'geoBattles'), where('status', '==', 'waiting'), limit(20));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as GeoBattleRoom);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'geoBattles');
  }
}

export async function fetchAnnouncements(): Promise<AnnouncementRecord[]> {
  try {
    const q = query(collection(db, 'announcements'), where('pinned', 'in', [true, false]), limit(15));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as AnnouncementRecord);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'announcements');
  }
}

export async function createAnnouncementDoc(input: {
  title: string;
  body: string;
  authorId: string;
  pinned: boolean;
}): Promise<AnnouncementRecord> {
  const id = sanitizeDocId(`ann-${Date.now()}`);
  const rec: AnnouncementRecord = {
    id,
    title: input.title.trim().slice(0, 120),
    body: input.body.trim().slice(0, 1200),
    authorId: sanitizeDocId(input.authorId),
    pinned: Boolean(input.pinned),
  };
  try {
    await setDoc(doc(db, 'announcements', id), {
      ...rec,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return rec;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `announcements/${id}`);
  }
}

export async function writeAuditLog(input: {
  actorId: string;
  actorName: string;
  action: string;
  targetCollection: string;
  targetId: string;
  summary: string;
}): Promise<void> {
  if (!auth.currentUser) return;
  const id = sanitizeDocId(`log-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`);
  try {
    await setDoc(doc(db, 'auditLogs', id), {
      id,
      actorId: sanitizeDocId(input.actorId),
      actorName: input.actorName.trim().slice(0, 80),
      action: input.action.trim().slice(0, 60),
      targetCollection: input.targetCollection.trim().slice(0, 60),
      targetId: input.targetId.trim().slice(0, 128),
      summary: input.summary.trim().slice(0, 240),
      createdAt: serverTimestamp(),
    });
  } catch {
    // Non-blocking audit logging
  }
}

export async function fetchAuditLogs(): Promise<AuditLogRecord[]> {
  try {
    const q = query(collection(db, 'auditLogs'), orderBy('createdAt', 'desc'), limit(40));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as AuditLogRecord);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'auditLogs');
  }
}

export async function fetchAllUsersAdmin(): Promise<UserProfile[]> {
  try {
    const q = query(collection(db, 'users'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as UserProfile);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'users');
  }
}

export async function updateUserRoleAdmin(uid: string, role: UserRole): Promise<void> {
  const safeUid = sanitizeDocId(uid);
  try {
    await updateDoc(doc(db, 'users', safeUid), {
      role,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `users/${safeUid}`);
  }
}

export async function deleteCustomQuestionAdmin(questionId: string): Promise<void> {
  const safeId = sanitizeDocId(questionId);
  try {
    await deleteDoc(doc(db, 'customQuestions', safeId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `customQuestions/${safeId}`);
  }
}
