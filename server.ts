import express from "express";
import path from "path";
import dotenv from "dotenv";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import { initializeApp, getApps } from 'firebase/app';
import { getFirestore, collection, doc, getDocs, getDoc, setDoc, updateDoc, deleteDoc, writeBatch, query, where } from 'firebase/firestore';

dotenv.config();

// Initialize Firebase using Client SDK (server runs as unauthenticated)
let firebaseConfig: any;
try {
  firebaseConfig = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'firebase-applet-config.json'), 'utf8'));
} catch (err) {
  console.log("Could not read firebase-applet-config.json, falling back to environment variables.");
  firebaseConfig = {
    projectId: process.env.FIREBASE_PROJECT_ID,
    apiKey: process.env.FIREBASE_API_KEY,
    authDomain: process.env.FIREBASE_AUTH_DOMAIN,
    firestoreDatabaseId: process.env.FIREBASE_DATABASE_ID || '(default)'
  };
}

if (getApps().length === 0 && firebaseConfig.projectId) {
  console.log("Initializing Firebase Client for project:", firebaseConfig.projectId);
  initializeApp(firebaseConfig);
}

const db = getFirestore(getApps()[0], firebaseConfig.firestoreDatabaseId || '(default)');
console.log("Using Firestore Database ID:", firebaseConfig.firestoreDatabaseId || '(default)');

// Mock the firebase-admin Firestore API using the Client SDK
const firestore = {
  collection: (collName: string) => {
    const collRef = collection(db, collName);
    return {
      get: async () => {
        const snap = await getDocs(collRef);
        return { docs: snap.docs.map(d => ({ data: () => d.data(), id: d.id, exists: true, ref: d.ref })), empty: snap.empty };
      },
      doc: (docId: string) => {
        const documentRef = doc(db, collName, docId);
        return {
          get: async () => {
            const d = await getDoc(documentRef);
            return { data: () => d.data(), exists: d.exists(), id: d.id, ref: documentRef };
          },
          set: async (data: any) => setDoc(documentRef, data),
          update: async (data: any) => updateDoc(documentRef, data),
          delete: async () => deleteDoc(documentRef),
          _ref: documentRef,
          ref: documentRef
        };
      },
      where: (field: string, op: any, value: any) => {
        return {
          get: async () => {
            const q = query(collRef, where(field, op, value as any));
            const snap = await getDocs(q);
            return { docs: snap.docs.map(d => ({ data: () => d.data(), id: d.id, exists: true, ref: d.ref })), empty: snap.empty };
          }
        };
      }
    };
  },
  batch: () => {
    const b = writeBatch(db);
    return {
      delete: (docWrapper: any) => {
        b.delete(docWrapper._ref || docWrapper.ref || docWrapper);
      },
      commit: async () => b.commit()
    };
  }
};

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Database configuration & initialization
// No longer using local db.json

interface UserDB {
  email: string;
  password?: string;
  username: string;
  phoneNumber?: string;
  schoolName?: string;
  section: string;
  isPremium: boolean;
  isAdmin?: boolean;
  isApproved?: boolean; // Admin must approve before "nothing happens"
  accentColor?: string; // User's preferred theme color
  isTrialUsed?: boolean;
  trialEndsAt?: string;
  system?: string;
  stage?: string;
  grade?: string;
  ip?: string;
  location?: string;
}

interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'success';
  createdAt: string;
  target?: 'all' | 'admin' | string; // 'all', 'admin', or specific user email
  isReadBy?: string[]; 
}

interface PaymentRequest {
  id: string;
  email: string;
  username: string;
  amount: number;
  paymentMethod: string;
  transactionId: string;
  phoneNumber?: string;
  planId?: string;
  notes?: string;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
  ip?: string;
  location?: string;
  imageUrl?: string;
}

interface SubscriptionPlan {
  id: string;
  name: string;
  price: number;
  durationDays: number;
  description: string;
}

interface FeatureConfig {
  id: string;
  nameAr: string;
  nameEn: string;
  isPremium: boolean;
  enabled?: boolean;
}

interface AppConfig {
  plans: SubscriptionPlan[];
  walletNumber: string;
  instaPayAddress: string;
  fawryCode: string;
  bankAccount: string;
  vodafoneCashNumber: string;
  premiumFeatures: string[];
  features: FeatureConfig[];
}

interface DatabaseSchema {
  users: UserDB[];
  payments: PaymentRequest[];
  notifications: Notification[];
  config?: AppConfig;
}

function isUserAdmin(email: string): boolean {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  return normalized === "seif@seif.me" || normalized === "seif94803@gmail.com";
}

const isFeatureEnabled = (config: AppConfig, featureId: string) => {
  const feature = config.features?.find(f => f.id === featureId);
  return feature ? feature.enabled !== false : true;
};

const DEFAULT_CONFIG: AppConfig = {
  plans: [
    {
      id: "monthly",
      name: "الباقة الشهرية",
      price: 150,
      durationDays: 30,
      description: "اشتراك لمدة شهر واحد شامل كافة المميزات"
    },
    {
      id: "yearly",
      name: "الباقة السنوية",
      price: 1200,
      durationDays: 365,
      description: "اشتراك لمدة عام كامل بخصم مميز (سعر الشهر 100ج فقط)"
    }
  ],
  walletNumber: "01123481071",
  instaPayAddress: "01123481071",
  fawryCode: "99882",
  bankAccount: "1234-5678-9012-3456 - BANQUE MISR",
  vodafoneCashNumber: "01123481071",
  premiumFeatures: [
    "مدرب الذكاء الاصطناعي الخاص (AI Coach)",
    "مولد امتحانات ذكي من ملفاتك الخاصة",
    "نماذج امتحانات ثانوية عامة (بوكليت) مسربة وحصرية",
    "إحصائيات تحليلية متقدمة لمستواك",
    "دعم فني وتواصل مباشر مع المدرسين"
  ],
  features: [
    { id: 'aiCoach', nameAr: 'المرشد الذكي', nameEn: 'AI Coach', isPremium: true },
    { id: 'examSimulator', nameAr: 'محاكي الامتحانات', nameEn: 'Exam Simulator', isPremium: true },
    { id: 'studyPlanner', nameAr: 'مجدول الدروس', nameEn: 'Study Planner', isPremium: false },
    { id: 'dailySchedule', nameAr: 'يومية الساعة', nameEn: 'Daily Schedule', isPremium: false },
    { id: 'analytics', nameAr: 'الإحصائيات', nameEn: 'Analytics', isPremium: true },
    { id: 'examTracker', nameAr: 'عدّاد الامتحانات', nameEn: 'Exam Tracker', isPremium: false },
  ]
};

// Firestore Helpers
async function getFirestoreUsers(): Promise<UserDB[]> {
  const snap = await firestore.collection('users').get();
  return snap.docs.map(doc => doc.data() as UserDB);
}

async function getFirestorePayments(): Promise<PaymentRequest[]> {
  const snap = await firestore.collection('payments').get();
  return snap.docs.map(doc => doc.data() as PaymentRequest);
}

async function getFirestoreNotifications(): Promise<Notification[]> {
  const snap = await firestore.collection('notifications').get();
  return snap.docs.map(doc => doc.data() as Notification);
}

async function getFirestoreConfig(): Promise<AppConfig> {
  console.log("getFirestoreConfig: Fetching config...");
  try {
    const docRef = firestore.collection('config').doc('main');
    const doc = await docRef.get();
    console.log("getFirestoreConfig: Document exists?", doc.exists);
    if (!doc.exists) {
      console.log("getFirestoreConfig: Document not found, creating with default config...");
      await docRef.set(DEFAULT_CONFIG);
      console.log("getFirestoreConfig: Default config created.");
      return DEFAULT_CONFIG;
    }
    return doc.data() as AppConfig;
  } catch (err: any) {
    console.error("getFirestoreConfig: CRITICAL ERROR:", err);
    throw err;
  }
}

// For compatibility during migration, we'll use this
async function readDBAsync(): Promise<DatabaseSchema> {
  const [users, payments, notifications, config] = await Promise.all([
    getFirestoreUsers(),
    getFirestorePayments(),
    getFirestoreNotifications(),
    getFirestoreConfig()
  ]);
  return { users, payments, notifications, config };
}

// Ensure database is initialized on startup
async function seedAdmin() {
  const adminEmail = "seif@seif.me";
  const doc = await firestore.collection('users').doc(adminEmail).get();
  if (!doc.exists) {
    await firestore.collection('users').doc(adminEmail).set({
      email: adminEmail,
      password: "12345678",
      username: "أدمن المنصة",
      phoneNumber: "01123481071",
      schoolName: "الإدارة العامة",
      section: "science_science",
      isPremium: true,
      isAdmin: true,
      isApproved: true
    });
  }
}
seedAdmin().catch(err => {
  console.error("Error seeding admin user:", err);
});

// Lazy-initialized AI Client to avoid crash on startup when API key is not present yet
let aiClient: GoogleGenAI | null = null;

function getAiClient() {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not configured yet. Please add it to your secrets or .env file.");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// Authentication Endpoints

// Register Student
app.post("/api/auth/register", async (req, res) => {
  try {
    const { username, email, phoneNumber, schoolName, password, section, stage, grade, system, location } = req.body;
    if (!username || !email || !password || !phoneNumber || !schoolName) {
      return res.status(400).json({ error: "يرجى تعبئة جميع الحقول المطلوبة." });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const userDoc = await firestore.collection('users').doc(normalizedEmail).get();

    // Check if user already exists
    if (userDoc.exists) {
      return res.status(400).json({ error: "هذا البريد الإلكتروني مسجل بالفعل." });
    }

    const newUser: UserDB = {
      username: username.trim(),
      email: normalizedEmail,
      phoneNumber: phoneNumber.trim(),
      schoolName: schoolName.trim(),
      password: password,
      section: section,
      stage: stage || 'secondary',
      grade: grade || '3',
      system: system || 'egyptian_thanaweya',
      isPremium: isUserAdmin(normalizedEmail),
      isAdmin: isUserAdmin(normalizedEmail),
      isApproved: isUserAdmin(normalizedEmail), // Admins are auto-approved
      accentColor: '#4f46e5', // Default indigo-600
      ip: req.ip || req.headers['x-forwarded-for'] as string || '127.0.0.1',
      location: location || 'Egypt'
    };

    await firestore.collection('users').doc(normalizedEmail).set(newUser);

    // Add admin notification for new user
    const notifId = `reg_${Date.now()}`;
    await firestore.collection('notifications').doc(notifId).set({
      id: notifId,
      title: "مستخدم جديد سجل بالمنصة! 👤",
      message: `الطالب ${newUser.username} (${newUser.email}) سجل حساباً جديداً وهو في انتظار الموافقة.\nالموقع: ${newUser.location}.`,
      type: "info",
      target: "admin",
      createdAt: new Date().toISOString(),
      isReadBy: []
    });

    const { password: _, ...userSafe } = newUser;
    res.json({ user: { ...userSafe, isAdmin: isUserAdmin(userSafe.email) } });
  } catch (err: any) {
    console.error("Register Error:", err);
    res.status(500).json({ error: err.message });
  }
});

// Admin Approve User
app.post("/api/admin/users/approve", async (req, res) => {
  try {
    const { adminEmail, targetEmail } = req.body;
    if (!adminEmail || !isUserAdmin(adminEmail)) {
      return res.status(403).json({ error: "غير مصرح لك بالموافقة على المستخدمين." });
    }

    const normalizedTarget = targetEmail.trim().toLowerCase();
    const userDoc = await firestore.collection('users').doc(normalizedTarget).get();
    
    if (!userDoc.exists) {
      return res.status(404).json({ error: "المستخدم غير موجود." });
    }

    const user = userDoc.data() as UserDB;
    await firestore.collection('users').doc(normalizedTarget).update({ isApproved: true });
    
    // Notify user
    const notifId = `approved_${Date.now()}`;
    await firestore.collection('notifications').doc(notifId).set({
      id: notifId,
      title: "تم تفعيل حسابك بنجاح! 🎉",
      message: "أهلاً بك في منصة ناجح. لقد تمت الموافقة على حسابك من قبل الإدارة ويمكنك الآن الوصول لكافة الأدوات.",
      type: "success",
      target: normalizedTarget,
      createdAt: new Date().toISOString(),
      isReadBy: []
    });

    res.json({ success: true, message: `تمت الموافقة على الطالب ${user.username} بنجاح.` });
  } catch (err: any) {
    console.error("Approve Error:", err);
    res.status(500).json({ error: err.message });
  }
});

// Update Accent Color
app.post("/api/auth/theme", async (req, res) => {
  try {
    const { email, accentColor } = req.body;
    if (!email || !accentColor) {
      return res.status(400).json({ error: "البريد الإلكتروني واللون مطلوبان." });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const userDoc = await firestore.collection('users').doc(normalizedEmail).get();
    
    if (!userDoc.exists) {
      return res.status(404).json({ error: "المستخدم غير موجود." });
    }

    await firestore.collection('users').doc(normalizedEmail).update({ accentColor });
    res.json({ success: true });
  } catch (err: any) {
    console.error("Theme Update Error:", err);
    res.status(500).json({ error: err.message });
  }
});

// Login User
app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "يرجى إدخال البريد الإلكتروني وكلمة المرور." });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const userDoc = await firestore.collection('users').doc(normalizedEmail).get();

    // Verify admin credentials
    if (isUserAdmin(normalizedEmail)) {
      if (password === "12345678" || password === "123456789") {
        if (!userDoc.exists) {
          const adminUser: UserDB = {
            email: normalizedEmail,
            password: password,
            username: normalizedEmail === "seif94803@gmail.com" ? "سيف محمد" : "أدمن المنصة",
            section: "science_math",
            isPremium: true,
            isAdmin: true,
            isApproved: true
          };
          await firestore.collection('users').doc(normalizedEmail).set(adminUser);
          const { password: _, ...userSafe } = adminUser;
          return res.json({ user: { ...userSafe, isAdmin: true } });
        } else {
          // ensure admin privileges are persisted
          await firestore.collection('users').doc(normalizedEmail).update({
            isAdmin: true,
            isPremium: true,
            isApproved: true
          });
          const adminUser = (await firestore.collection('users').doc(normalizedEmail).get()).data() as UserDB;
          const { password: _, ...userSafe } = adminUser;
          return res.json({ user: { ...userSafe, isAdmin: true } });
        }
      }
    }

    if (!userDoc.exists) {
      return res.status(400).json({ error: "البريد الإلكتروني أو كلمة المرور غير صحيحة." });
    }

    const user = userDoc.data() as UserDB;
    if (user.password !== password) {
      return res.status(400).json({ error: "البريد الإلكتروني أو كلمة المرور غير صحيحة." });
    }

    const { password: _, ...userSafe } = user;
    res.json({ user: { ...userSafe, isAdmin: isUserAdmin(userSafe.email) } });
  } catch (err: any) {
    console.error("Login Error:", err);
    res.status(500).json({ error: err.message });
  }
});

// Get User Profile (to sync premium state)
app.get("/api/auth/user", async (req, res) => {
  try {
    const email = req.query.email as string;
    if (!email) {
      return res.status(400).json({ error: "البريد الإلكتروني مطلوب." });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const userDoc = await firestore.collection('users').doc(normalizedEmail).get();
    
    if (!userDoc.exists) {
      return res.status(404).json({ error: "المستخدم غير موجود." });
    }

    const user = userDoc.data() as UserDB;
    const { password: _, ...userSafe } = user;
    
    // Attach current pending/approved payment request state if any
    const paymentsSnap = await firestore.collection('payments')
      .where('email', '==', normalizedEmail)
      .get();

    const payment = paymentsSnap.empty 
      ? null 
      : paymentsSnap.docs
          .map(d => d.data() as PaymentRequest)
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0];

    res.json({ 
      user: {
        ...userSafe,
        isAdmin: isUserAdmin(userSafe.email)
      },
      paymentStatus: payment ? payment.status : "none",
      paymentDetails: payment || null
    });
  } catch (err: any) {
    console.error("Auth User Error:", err);
    res.status(500).json({ error: err.message });
  }
});

// Update User Profile
app.post("/api/auth/update", async (req, res) => {
  try {
    const { email, username, oldPassword, newPassword, phoneNumber, schoolName, section, system, stage, grade } = req.body;
    if (!email) {
      return res.status(400).json({ error: "البريد الإلكتروني مطلوب لتحديث البيانات." });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const userDoc = await firestore.collection('users').doc(normalizedEmail).get();

    if (!userDoc.exists) {
      return res.status(404).json({ error: "المستخدم غير موجود." });
    }

    const user = userDoc.data() as UserDB;
    const updates: any = {};
    
    // Password update logic
    if (newPassword) {
      if (oldPassword !== user.password) {
        return res.status(400).json({ error: "كلمة المرور القديمة غير صحيحة." });
      }
      updates.password = newPassword;
    }

    if (username) updates.username = username.trim();
    if (phoneNumber) updates.phoneNumber = phoneNumber.trim();
    if (schoolName) updates.schoolName = schoolName.trim();
    if (system) updates.system = system;
    if (stage) updates.stage = stage;
    if (grade) updates.grade = grade;
    
    // Automatically set or adjust section based on stage/grade
    if (updates.stage === 'preparatory' || (updates.stage === 'secondary' && updates.grade === '1')) {
      updates.section = 'general';
    } else if (section) {
      updates.section = section;
    }

    await firestore.collection('users').doc(normalizedEmail).update(updates);
    
    const updatedUser = (await firestore.collection('users').doc(normalizedEmail).get()).data() as UserDB;
    const { password: _, ...userSafe } = updatedUser;
    res.json({ 
      success: true, 
      user: {
        ...userSafe,
        isAdmin: isUserAdmin(userSafe.email)
      }
    });
  } catch (err: any) {
    console.error("Update User Error:", err);
    res.status(500).json({ error: err.message });
  }
});

// Payment Request Submission (Egyptian Wallet / Bank)
app.post("/api/payments/request", async (req, res) => {
  try {
    const { email, username, amount, paymentMethod, transactionId, phoneNumber, notes, location, imageUrl } = req.body;
    if (!email || !username || !amount || !paymentMethod || !transactionId) {
      return res.status(400).json({ error: "جميع الحقول الأساسية مطلوبة لإتمام عملية الدفع." });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const userDoc = await firestore.collection('users').doc(normalizedEmail).get();
    
    if (!userDoc.exists) {
      return res.status(404).json({ error: "المستند الخاص بالطالب غير موجود." });
    }

    // Add new payment request
    const newRequest: PaymentRequest = {
      id: `pay_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      email: normalizedEmail,
      username: username.trim(),
      amount: Number(amount),
      paymentMethod,
      transactionId: transactionId.trim(),
      phoneNumber: phoneNumber?.trim(),
      planId: req.body.planId,
      notes: notes?.trim() || "",
      imageUrl: req.body.imageUrl,
      status: "pending",
      createdAt: new Date().toISOString(),
      ip: req.ip || req.headers['x-forwarded-for'] as string || '127.0.0.1',
      location: location || 'Egypt'
    };

    await firestore.collection('payments').doc(newRequest.id).set(newRequest);

    // Notify Admin about new payment request
    const notifId = `pay_notif_${Date.now()}`;
    await firestore.collection('notifications').doc(notifId).set({
      id: notifId,
      title: "طلب اشتراك بريميوم جديد! 💸",
      message: `الطالب ${username} أرسل طلب تفعيل بريميوم بمبلغ ${amount} ج.م عبر ${paymentMethod}.`,
      type: "info",
      target: "admin",
      createdAt: new Date().toISOString(),
      isReadBy: []
    });

    res.json({ success: true, request: newRequest });
  } catch (err: any) {
    console.error("Payment Request Error:", err);
    res.status(500).json({ error: err.message });
  }
});

// Admin Payment Requests List (Only accessible by admins)
app.get("/api/admin/payments", async (req, res) => {
  try {
    const adminEmail = req.query.adminEmail as string;
    if (!adminEmail || !isUserAdmin(adminEmail)) {
      return res.status(403).json({ error: "غير مصرح لك بالوصول إلى لوحة التحكم للأدمن." });
    }

    const payments = await getFirestorePayments();
    // Sort payments by pending first, then date descending
    const sortedPayments = payments.sort((a, b) => {
      if (a.status === "pending" && b.status !== "pending") return -1;
      if (a.status !== "pending" && b.status === "pending") return 1;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    res.json({ payments: sortedPayments });
  } catch (err: any) {
    console.error("Admin Payments Error:", err);
    res.status(500).json({ error: err.message });
  }
});

// Request Free Trial Month
app.post("/api/payments/trial", async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: "Email is required" });

    const normalizedEmail = email.trim().toLowerCase();
    const userDoc = await firestore.collection('users').doc(normalizedEmail).get();
    
    if (!userDoc.exists) return res.status(404).json({ error: "User not found" });
    const user = userDoc.data() as UserDB;

    if (user.isTrialUsed) {
      return res.status(400).json({ error: "لقد استنفدت بالفعل الشهر المجاني الخاص بك." });
    }

    // Create a payment request for 0 EGP for admin approval
    const trialRequest: PaymentRequest = {
      id: `trial_${Date.now()}`,
      email: user.email,
      username: user.username,
      amount: 0,
      paymentMethod: "free_trial",
      transactionId: "FREE_TRIAL_REQUEST",
      notes: "طلب تفعيل الشهر المجاني",
      status: "pending",
      createdAt: new Date().toISOString(),
      ip: req.ip || req.headers['x-forwarded-for'] as string || '127.0.0.1',
      location: "Egypt"
    };

    await firestore.collection('payments').doc(trialRequest.id).set(trialRequest);
    
    const notifId = `trial_notif_${Date.now()}`;
    await firestore.collection('notifications').doc(notifId).set({
      id: notifId,
      title: "طلب تفعيل شهر مجاني! 🎁",
      message: `الطالب ${user.username} يطلب تفعيل الشهر المجاني.`,
      type: "info",
      target: "admin",
      createdAt: new Date().toISOString(),
      isReadBy: []
    });

    res.json({ success: true, message: "تم إرسال طلب الشهر المجاني للأدمن بنجاح." });
  } catch (err: any) {
    console.error("Trial Request Error:", err);
    res.status(500).json({ error: err.message });
  }
});

// Admin Approve Payment Request
app.post("/api/admin/payments/approve", async (req, res) => {
  try {
    const { adminEmail, paymentId } = req.body;
    if (!adminEmail || !isUserAdmin(adminEmail)) {
      return res.status(403).json({ error: "غير مصرح لك بالوصول إلى لوحة التحكم للأدمن." });
    }

    const paymentDoc = await firestore.collection('payments').doc(paymentId).get();
    if (!paymentDoc.exists) {
      return res.status(404).json({ error: "طلب الدفع غير موجود." });
    }
    const payment = paymentDoc.data() as PaymentRequest;

    await firestore.collection('payments').doc(paymentId).update({ status: "approved" });

    // Set user as Premium
    const userDoc = await firestore.collection('users').doc(payment.email.toLowerCase()).get();
    if (userDoc.exists) {
      const updates: any = { isPremium: true };
      if (payment.paymentMethod === "free_trial") {
        updates.isTrialUsed = true;
        const trialEndDate = new Date();
        trialEndDate.setMonth(trialEndDate.getMonth() + 1);
        updates.trialEndsAt = trialEndDate.toISOString();
      }
      await firestore.collection('users').doc(payment.email.toLowerCase()).update(updates);
    }

    // Notify user
    const notifId = `pay_approved_${Date.now()}`;
    await firestore.collection('notifications').doc(notifId).set({
      id: notifId,
      title: payment.paymentMethod === "free_trial" ? "تم تفعيل شهرك المجاني! 🎁" : "تم تفعيل اشتراك البريميوم! ⭐",
      message: payment.paymentMethod === "free_trial" 
        ? "استمتع بكافة مميزات المنصة مجاناً لمدة شهر كامل." 
        : "شكراً لثقتك بنا. تم تفعيل حسابك بريميوم بنجاح ويمكنك الآن استخدام كافة الأدوات.",
      type: "success",
      target: payment.email,
      createdAt: new Date().toISOString(),
      isReadBy: []
    });

    res.json({ success: true, message: payment.paymentMethod === "free_trial" ? "تم تفعيل الشهر المجاني للطالب." : `تم تفعيل حساب الطالب ${payment.username} بنجاح كحساب بريميوم.` });
  } catch (err: any) {
    console.error("Approve Payment Error:", err);
    res.status(500).json({ error: err.message });
  }
});

// Admin Reject Payment Request
app.post("/api/admin/payments/reject", async (req, res) => {
  try {
    const { adminEmail, paymentId } = req.body;
    if (!adminEmail || !isUserAdmin(adminEmail)) {
      return res.status(403).json({ error: "غير مصرح لك بالوصول إلى لوحة التحكم للأدمن." });
    }

    const paymentDoc = await firestore.collection('payments').doc(paymentId).get();
    if (!paymentDoc.exists) {
      return res.status(404).json({ error: "طلب الدفع غير موجود." });
    }

    await firestore.collection('payments').doc(paymentId).update({ status: "rejected" });

    res.json({ success: true, message: "تم رفض طلب التفعيل بنجاح." });
  } catch (err: any) {
    console.error("Reject Payment Error:", err);
    res.status(500).json({ error: err.message });
  }
});

// Admin Bulk Delete Payments
app.post("/api/admin/payments/delete", async (req, res) => {
  try {
    const { adminEmail, paymentIds } = req.body;
    if (!adminEmail || !isUserAdmin(adminEmail)) {
      return res.status(403).json({ error: "غير مصرح لك بالوصول إلى لوحة التحكم للأدمن." });
    }
    if (!Array.isArray(paymentIds)) {
       return res.status(400).json({ error: "معرفات الدفع غير صالحة." });
    }

    const batch = firestore.batch();
    paymentIds.forEach(id => {
      const ref = firestore.collection('payments').doc(id);
      batch.delete(ref);
    });
    await batch.commit();

    res.json({ success: true, message: "تم حذف الطلبات بنجاح." });
  } catch (err: any) {
    console.error("Delete Payments Error:", err);
    res.status(500).json({ error: err.message });
  }
});

// Admin Get All Registered Users
app.get("/api/admin/users", async (req, res) => {
  try {
    const adminEmail = req.query.adminEmail as string;
    if (!adminEmail || !isUserAdmin(adminEmail)) {
      return res.status(403).json({ error: "غير مصرح لك بالوصول إلى لوحة التحكم للأدمن." });
    }

    const users = await getFirestoreUsers();
    const safeUsers = users.map(({ password, ...user }) => ({
      ...user,
      isAdmin: isUserAdmin(user.email)
    }));
    res.json({ users: safeUsers });
  } catch (err: any) {
    console.error("Get All Users Error:", err);
    res.status(500).json({ error: err.message });
  }
});

// Admin Approve Student Account
app.post("/api/admin/users/approve", async (req, res) => {
  try {
    const { adminEmail, targetEmail } = req.body;
    if (!adminEmail || !isUserAdmin(adminEmail)) {
      return res.status(403).json({ error: "غير مصرح لك بالوصول إلى لوحة التحكم للأدمن." });
    }

    const normalizedTarget = targetEmail.trim().toLowerCase();
    const userDoc = await firestore.collection('users').doc(normalizedTarget).get();
    if (!userDoc.exists) {
      return res.status(404).json({ error: "المستخدم غير موجود." });
    }

    await firestore.collection('users').doc(normalizedTarget).update({ isApproved: true });

    // Send a real notification to the user
    const notifId = `approve_${Date.now()}`;
    await firestore.collection('notifications').doc(notifId).set({
      id: notifId,
      title: "تم تفعيل حسابك بنجاح! 🎉",
      message: "أهلاً بك في منصة ناجح! تم تفعيل حسابك من قبل الإدارة، يمكنك الآن البدء في تتبع دروسك ومراجعتك بذكاء.",
      type: "success",
      target: normalizedTarget,
      createdAt: new Date().toISOString(),
      isReadBy: []
    });

    res.json({ success: true, message: "تمت الموافقة على حساب الطالب وتفعيله بنجاح." });
  } catch (err: any) {
    console.error("Approve Student Error:", err);
    res.status(500).json({ error: err.message });
  }
});

// Admin Delete User
app.post("/api/admin/users/delete-single", async (req, res) => {
  try {
    const { adminEmail, targetEmail } = req.body;
    if (!adminEmail || !isUserAdmin(adminEmail)) {
      return res.status(403).json({ error: "غير مصرح لك بحذف المستخدمين." });
    }

    const normalizedTarget = targetEmail.trim().toLowerCase();
    
    // Do not delete admins
    if (isUserAdmin(normalizedTarget)) {
      return res.status(403).json({ error: "لا يمكن حذف حساب الأدمن." });
    }

    await firestore.collection('users').doc(normalizedTarget).delete();
    
    // Cleanup payments
    const paymentsSnap = await firestore.collection('payments').where('email', '==', normalizedTarget).get();
    const batch = firestore.batch();
    paymentsSnap.docs.forEach(doc => batch.delete(doc.ref));
    await batch.commit();
    
    res.json({ success: true });
  } catch (err: any) {
    console.error("Delete Single User Error:", err);
    res.status(500).json({ error: err.message });
  }
});

// Admin Toggle Premium Status
app.post("/api/admin/users/toggle-premium", async (req, res) => {
  try {
    const { adminEmail, targetEmail } = req.body;
    if (!adminEmail || !isUserAdmin(adminEmail)) {
      return res.status(403).json({ error: "غير مصرح لك بالوصول إلى لوحة التحكم للأدمن." });
    }

    const normalizedTarget = targetEmail.trim().toLowerCase();
    const userDoc = await firestore.collection('users').doc(normalizedTarget).get();
    if (!userDoc.exists) {
      return res.status(404).json({ error: "المستخدم غير موجود." });
    }

    const user = userDoc.data() as UserDB;
    const newPremium = !user.isPremium;
    await firestore.collection('users').doc(normalizedTarget).update({ isPremium: newPremium });

    res.json({ success: true, isPremium: newPremium, message: `تم تعديل حالة بريميوم للمستخدم ${user.username} بنجاح.` });
  } catch (err: any) {
    console.error("Toggle Premium Error:", err);
    res.status(500).json({ error: err.message });
  }
});

// Admin Bulk Delete Users
app.post("/api/admin/users/delete", async (req, res) => {
  try {
    const { adminEmail, userEmails } = req.body;
    if (!adminEmail || !isUserAdmin(adminEmail)) {
      return res.status(403).json({ error: "غير مصرح لك بالوصول إلى لوحة التحكم للأدمن." });
    }
    if (!Array.isArray(userEmails)) {
       return res.status(400).json({ error: "رسائل البريد الإلكتروني غير صالحة." });
    }

    const batch = firestore.batch();
    for (const email of userEmails) {
      if (!isUserAdmin(email)) {
        batch.delete(firestore.collection('users').doc(email.toLowerCase()));
        
        // Find and delete payments too
        const pSnap = await firestore.collection('payments').where('email', '==', email.toLowerCase()).get();
        pSnap.docs.forEach(d => batch.delete(d.ref));
      }
    }
    await batch.commit();

    res.json({ success: true, message: "تم حذف المستخدمين بنجاح." });
  } catch (err: any) {
    console.error("Bulk Delete Users Error:", err);
    res.status(500).json({ error: err.message });
  }
});

// Get App Config (Accessible by all users to view dynamic pricing/instructions)
app.get("/api/config", async (req, res) => {
  try {
    const config = await getFirestoreConfig();
    res.json({ config });
  } catch (err: any) {
    console.error("Get Config Error:", err);
    res.status(500).json({ error: err.message });
  }
});

// Update App Config (Admin Only)
app.post("/api/admin/config/update", async (req, res) => {
  try {
    const { adminEmail, plans, features, premiumPrice, premiumFeatures, instaPayAddress, fawryCode, bankAccount, vodafoneCashNumber } = req.body;
    if (!adminEmail || !isUserAdmin(adminEmail)) {
      return res.status(403).json({ error: "غير مصرح لك بالوصول إلى لوحة التحكم للأدمن." });
    }

    const config = await getFirestoreConfig();
    
    if (plans !== undefined) config.plans = plans;
    if (features !== undefined) config.features = features;
    if (premiumFeatures !== undefined) config.premiumFeatures = premiumFeatures;
    if (instaPayAddress !== undefined) config.instaPayAddress = instaPayAddress;
    if (fawryCode !== undefined) config.fawryCode = fawryCode;
    if (bankAccount !== undefined) config.bankAccount = bankAccount;
    if (vodafoneCashNumber !== undefined) config.vodafoneCashNumber = vodafoneCashNumber;
    
    await firestore.collection('config').doc('main').set(config);

    res.json({ success: true, message: "تم تحديث إعدادات المنصة بنجاح.", config });
  } catch (err: any) {
    console.error("Update Config Error:", err);
    res.status(500).json({ error: err.message });
  }
});

// Backward compatibility or legacy config update
app.post("/api/admin/config", async (req, res) => {
  try {
    const { adminEmail, config } = req.body;
    if (!adminEmail || !isUserAdmin(adminEmail)) {
      return res.status(403).json({ error: "غير مصرح لك بالوصول إلى لوحة التحكم للأدمن." });
    }

    if (!config) {
      return res.status(400).json({ error: "بيانات الإعدادات المدخلة غير صالحة." });
    }

    await firestore.collection('config').doc('main').set(config);

    res.json({ success: true, message: "تم حفظ الإعدادات والأسعار والمميزات بنجاح وتفعيلها للمستخدمين.", config });
  } catch (err: any) {
    console.error("Legacy Config Error:", err);
    res.status(500).json({ error: err.message });
  }
});

// Generate Exam from file
app.post("/api/exam/generate", async (req, res) => {
  try {
    const { file, mimeType } = req.body;
    if (!file || !mimeType) {
      return res.status(400).json({ error: "الرجاء رفع ملف صالح." });
    }
    const ai = getAiClient();
    const result = await ai.models.generateContent({
      model: "gemini-1.5-flash",
      contents: [
        {
          inlineData: {
            data: file,
            mimeType: mimeType,
          },
        },
        {
          text: "Generate 5 multiple choice questions based on this document. Return in JSON format with fields: id (number), text (string), options (array of 4 strings), correctIdx (number 0-3), explanation (string). The output should be a single JSON object with a 'questions' key containing the array of questions. Use Arabic language for the content since this is for Egyptian students."
        }
      ],
      config: {
        responseMimeType: "application/json"
      }
    });
    
    const responseText = result.text;
    if (responseText) {
      res.json(JSON.parse(responseText));
    } else {
      res.status(500).json({ error: "لم يتم توليد أسئلة." });
    }
  } catch (error: any) {
    console.error("Exam Generation Error:", error);
    res.status(500).json({ error: "فشل توليد الأسئلة من الملف." });
  }
});

// AI Exam Explanation endpoint
app.post("/api/exam/explain", async (req, res) => {
  try {
    const { question, userAnswer, correctAnswer, options } = req.body;
    const ai = getAiClient();
    const prompt = `You are a helpful Egyptian Academic Coach for Thanaweya Amma students.
A student answered a question incorrectly or wants a deeper explanation.
Question: "${question}"
User's Answer: "${userAnswer}"
Correct Answer: "${correctAnswer}"
Options: ${options.join(", ")}

Provide a clear, detailed, and encouraging explanation in Arabic. Explain why the correct answer is right and why the student's answer might be wrong if applicable. Focus on the scientific/academic logic. Use a friendly tone and Egyptian study culture context (e.g. mention "التفوق" and "اللجنة").`;

    const result = await ai.models.generateContent({
      model: "gemini-1.5-flash",
      contents: [{ text: prompt }]
    });
    
    res.json({ explanation: result.text });
  } catch (error: any) {
    console.error("Exam Explanation Error:", error);
    res.status(500).json({ error: "Failed to generate explanation." });
  }
});

// AI Coach endpoint - Secured for Premium Students & Admins
app.post("/api/ai/coach", async (req, res) => {
  try {
    const userEmail = req.headers["x-user-email"] as string;
    if (!userEmail) {
      return res.status(401).json({ error: "الرجاء تسجيل الدخول أولاً للوصول للمدرب الأكاديمي." });
    }

    const normalizedEmail = userEmail.trim().toLowerCase();
    const userDoc = await firestore.collection('users').doc(normalizedEmail).get();
    
    if (!userDoc.exists) {
      return res.status(401).json({ error: "المستخدم غير موجود بالخادم." });
    }
    const user = userDoc.data() as UserDB;

    // Check if AI Coach feature is disabled in global configuration
    const appConfig = await getFirestoreConfig();
    if (!isFeatureEnabled(appConfig, 'aiCoach')) {
      return res.status(403).json({ error: "عذراً، ميزة المرشد الذكي معطلة مؤقتاً من قبل الإدارة لمراجعة الصيانة." });
    }

    // Verify premium status
    const isOwnerAdmin = isUserAdmin(user.email);
    if (!user.isPremium && !isOwnerAdmin) {
      return res.status(403).json({ error: "عذراً، هذه ميزة بريميوم! يرجى تقديم طلب تفعيل وتثبيت الدفع." });
    }

    const { subjects, tasks, currentSection, prompt, focusSubject } = req.body;
    const ai = getAiClient();

    // Build context
    const subjectSummary = subjects?.map((s: any) => {
      const totalLessons = s.chapters?.reduce((acc: number, c: any) => acc + (c.lessons?.length || 0), 0) || 0;
      const completedLessons = s.chapters?.reduce((acc: number, c: any) => acc + (c.lessons?.filter((l: any) => l.isCompleted).length || 0), 0) || 0;
      const progressPercent = totalLessons ? Math.round((completedLessons / totalLessons) * 100) : 0;
      return `${s.titleAr} (${s.titleEn}): الثقة ${s.confidence}/5, نسبة الإنجاز ${progressPercent}%, تاريخ الامتحان ${s.examDate}`;
    }).join("\n") || "No subjects loaded.";

    const pendingTasks = tasks?.filter((t: any) => !t.isCompleted).map((t: any) => `- ${t.title} (الأولوية: ${t.priority})`).join("\n") || "لا توجد مهام معلقة.";

    const systemPrompt = `أنت "المرشد الأكاديمي البريميوم الذكي لطلاب الثانوية العامة بمصر" (Third Secondary Premium AI Academic Coach).
    مهمتك هي تقديم دعم معنوي فائق، ونصائح تنظيمية مخصصة، وجدول مراجعة ذكي ومثالي باللغة العربية بأسلوب راقٍ وملهم ومحفز ومريح نفسياً، لمساعدة الطالب على اجتياز امتحانات الثانوية العامة بتفوق.
    بما أن الطالب يمتلك الآن حساباً بريميوم مفعلاً وموثقاً، عامل الطالب كعضو VIP مميز جداً وقدم له إجابات تفصيلية للغاية، مقسمة بنقاط واضحة وخطوات عملية محددة باليوم والساعة.
    يجب أن تركز إجابتك على نظام الثانوية العامة المصري (علمي علوم، علمي رياضة، أو أدبي).
    عند اقتراح جداول أو مهام، اجعلها واقعية جداً، ومقسّمة بذكاء بناءً على قرب موعد الامتحان، ومدى ثقة الطالب في المادة (المواد ذات الثقة المنخفضة والامتحانات القريبة تأخذ الأولوية القصوى!).

    بيانات الطالب الحالية:
    الشعبة: ${currentSection}
    المواد وحالة المذاكرة:
    ${subjectSummary}

    المهام المعلقة:
    ${pendingTasks}
    ${focusSubject ? `المادة التي يريد التركيز عليها الآن: ${focusSubject}` : ""}`;

    const userPrompt = prompt || "أعطني خطة مراجعة مخصصة للأسبوع القادم ونصائح للتغلب على التوتر والتشتت.";

    const result = await ai.models.generateContent({
      model: "gemini-1.5-flash",
      contents: userPrompt,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.7,
      }
    });

    res.json({ text: result.text });
  } catch (error: any) {
    console.error("AI Coach Error:", error);
    res.status(500).json({ error: error.message || "فشل الاتصال بالمدرب الذكي. يرجى التحقق من مفتاح API." });
  }
});

// Notifications Endpoints

// Get Notifications for User
app.get("/api/notifications", async (req, res) => {
  try {
    const email = req.query.email as string;
    const allNotifs = await getFirestoreNotifications();
    
    // Simple global notifications for all students
    const notifications = allNotifs.map(n => ({
      ...n,
      isRead: (email && n.isReadBy) ? n.isReadBy.includes(email.trim().toLowerCase()) : false
    })).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    res.json({ notifications });
  } catch (err: any) {
    console.error("Get Notifs Error:", err);
    res.status(500).json({ error: err.message });
  }
});

// Admin Send Notification
app.post("/api/admin/notifications/send", async (req, res) => {
  try {
    const { adminEmail, title, message } = req.body;
    if (!adminEmail || !isUserAdmin(adminEmail)) {
      return res.status(403).json({ error: "غير مصرح لك بالوصول إلى لوحة التحكم للأدمن." });
    }

    const notifId = `notif_${Date.now()}`;
    const newNotif: Notification = {
      id: notifId,
      title,
      message,
      type: 'info',
      createdAt: new Date().toISOString(),
      isReadBy: []
    };

    await firestore.collection('notifications').doc(notifId).set(newNotif);

    res.json({ success: true, notification: newNotif });
  } catch (err: any) {
    console.error("Send Notif Error:", err);
    res.status(500).json({ error: err.message });
  }
});

// Mark notification as read
app.post("/api/notifications/read", async (req, res) => {
  try {
    const { email, notifId } = req.body;
    if (!email || !notifId) return res.status(400).json({ error: "Email and notifId are required" });

    const normalizedEmail = email.trim().toLowerCase();
    const notifDoc = await firestore.collection('notifications').doc(notifId).get();
    
    if (notifDoc.exists) {
      const notif = notifDoc.data() as Notification;
      const isReadBy = notif.isReadBy || [];
      if (!isReadBy.includes(normalizedEmail)) {
        isReadBy.push(normalizedEmail);
        await firestore.collection('notifications').doc(notifId).update({ isReadBy });
      }
    }
    
    res.json({ success: true });
  } catch (err: any) {
    console.error("Mark Read Error:", err);
    res.status(500).json({ error: err.message });
  }
});

// Admin Clear All Notifications
app.post("/api/admin/notifications/clear", async (req, res) => {
  try {
    const { adminEmail } = req.body;
    if (!adminEmail || !isUserAdmin(adminEmail)) {
      return res.status(403).json({ error: "غير مصرح لك بالوصول إلى لوحة التحكم للأدمن." });
    }

    const snap = await firestore.collection('notifications').get();
    const batch = firestore.batch();
    snap.docs.forEach(doc => batch.delete(doc.ref));
    await batch.commit();

    res.json({ success: true, message: "تم مسح كافة الإشعارات بنجاح." });
  } catch (err: any) {
    console.error("Clear Notifs Error:", err);
    res.status(500).json({ error: err.message });
  }
});

// Setup Vite middleware for development or Static Server for production
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
