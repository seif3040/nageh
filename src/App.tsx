import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  getInitialSubjects, 
  INITIAL_HABITS, 
  INITIAL_GOALS, 
  INITIAL_TASKS, 
  INITIAL_NOTES, 
  INITIAL_HOURS_LOG,
  StudentSection,
  Subject,
  Task,
  Habit,
  Goal,
  Note,
  StudySession
} from './types';

// Component imports
import Header from './components/Header';
import { Sidebar } from './components/Sidebar';
import SmartPlanner from './components/SmartPlanner';
import ExamTracker from './components/ExamTracker';
import DailySchedule from './components/DailySchedule';
import TaskManagement from './components/TaskManagement';
import HabitTracker from './components/HabitTracker';
import NotesSection from './components/NotesSection';
import AICoach from './components/AICoach';
import AnalyticsView from './components/AnalyticsView';
import CalendarView from './components/CalendarView';

// Student Auth, Premium Egyptian Checkout, and Admin Approvals Components
import AuthScreen from './components/AuthScreen';
import PremiumCheckout from './components/PremiumCheckout';
import AdminPanel from './components/AdminPanel';
import ExamSimulator from './components/ExamSimulator';
import SettingsPanel from './components/SettingsPanel';
import { UserSession } from './types';

// Icons
import { 
  LayoutDashboard, 
  BookOpen, 
  Calendar, 
  Clock, 
  CheckSquare, 
  Flame, 
  BookOpenText, 
  Sparkles, 
  Brain, 
  BarChart3, 
  Trophy, 
  Award, 
  Moon, 
  Sun, 
  Globe, 
  AlertCircle,
  FolderSync,
  HeartHandshake,
  ShieldAlert,
  Settings as SettingsIcon
} from 'lucide-react';

const MOTIVATIONAL_QUOTES = [
  { ar: '“تعب اليوم هو راحة الغد.. فرحة الثانوية العامة تستحق كل ثانية من الصبر!”', en: '“Todays work is tomorrows rest.. Thanaweya Amma success is worth every second of patience!”' },
  { ar: '“سهر الليالي بيتعب أيام.. والنجاح الكلي بيفرح سنين وعمر طويل!”', en: '“Late night studies tire you for days.. general success brings joy for years and a lifetime!”' },
  { ar: '“الثانوية العامة معركة نفس ونَفَس طويل.. فاصبر صبراً جميلاً والقمة بانتظارك.”', en: '“Thanaweya Amma is a mental battle of long patience.. be beautifully patient, the top awaits you.”' },
  { ar: '“اتعب النهاردة وفرح قلب أمك وأبوك بكرة.. هانت ومفيش مستحيل على الطموحين!”', en: '“Work hard today to make your parents proud tomorrow.. it is almost done, nothing is impossible!”' },
  { ar: '“النجاح ليس صدفة، بل هو مجموع خطوات صغيرة مكررة يوماً بعد يوم.”', en: '“Success is not accidental, it is the sum of small steps repeated day in and day out.”' }
];

export default function App() {
  // Theme and language selection
  const [lang, setLang] = useState<'ar' | 'en'>('ar');
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [notifications, setNotifications] = useState<Notification[]>([]);

  // User Authentication and Payment States
  const [user, setUser] = useState<UserSession | null>(() => {
    try {
      const storedUser = localStorage.getItem('success_user');
      return storedUser ? JSON.parse(storedUser) : null;
    } catch {
      return null;
    }
  });
  const [paymentStatus, setPaymentStatus] = useState<'none' | 'pending' | 'approved' | 'rejected'>('none');
  const [paymentDetails, setPaymentDetails] = useState<any | null>(null);
  const [platformConfig, setPlatformConfig] = useState<any>(null);

  // Apply accent color to document
  useEffect(() => {
    if (user?.accentColor) {
      document.documentElement.style.setProperty('--accent-color', user.accentColor);
      // Also update a few more colors for better theme integration
      const r = parseInt(user.accentColor.slice(1, 3), 16);
      const g = parseInt(user.accentColor.slice(3, 5), 16);
      const b = parseInt(user.accentColor.slice(5, 7), 16);
      document.documentElement.style.setProperty('--accent-color-rgb', `${r}, ${g}, ${b}`);
    } else {
      document.documentElement.style.setProperty('--accent-color', '#4f46e5'); // default indigo-600
      document.documentElement.style.setProperty('--accent-color-rgb', '79, 70, 229');
    }
  }, [user?.accentColor]);

  useEffect(() => {
    if (user) {
      localStorage.setItem('success_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('success_user');
    }
  }, [user]);

  const fetchUserPremiumState = async (email: string) => {
    try {
      const response = await fetch(`/api/auth/user?email=${encodeURIComponent(email)}`);
      if (response.ok) {
        const data = await response.json();
        if (data.user) {
          setUser((prev) => prev ? { ...prev, ...data.user } : data.user);
          setPaymentStatus(data.paymentStatus);
          setPaymentDetails(data.paymentDetails);
        }
      }
    } catch (err) {
      console.error("Error fetching live premium status:", err);
    }
  };

  useEffect(() => {
    if (user?.email) {
      fetchUserPremiumState(user.email);
      // Auto-refresh premium status every 7 seconds to catch admin approval live!
      const interval = setInterval(() => {
        fetchUserPremiumState(user.email);
      }, 7000);
      return () => clearInterval(interval);
    }
  }, [user?.email]);

  const handleLoginSuccess = (loggedInUser: UserSession) => {
    setUser(loggedInUser);
    if (loggedInUser.section) {
      setCurrentSection(loggedInUser.section);
    }
    if (loggedInUser.isAdmin) {
      setActiveTab('admin');
    }
    fetchUserPremiumState(loggedInUser.email);
  };

  const handleLogout = () => {
    setUser(null);
    setPaymentStatus('none');
    setPaymentDetails(null);
    setActiveTab('dashboard');
  };

  const handleMarkNotifRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
  };

  const handlePremiumRequest = async (details: {
    paymentMethod: string;
    transactionId: string;
    phoneNumber?: string;
    amount: number;
    planId?: string;
    notes?: string;
    imageUrl?: string;
    location?: string;
  }) => {
    if (!user) return;
    try {
      const response = await fetch('/api/payments/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: user.email,
          username: user.username,
          ...details
        })
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to submit payment request.');
      }
      await fetchUserPremiumState(user.email);
    } catch (err: any) {
      throw err;
    }
  };
  
  // State variables
  const [currentSection, setCurrentSection] = useState<StudentSection>('science_science');
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);

  const lastNotifiedTaskRef = useRef<Record<string, number>>({});
  const notifiedIdsRef = useRef<Set<string>>(new Set());

  // Browser Push Notifications Logic
  useEffect(() => {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
  }, []);

  useEffect(() => {
    const checkNotifications = () => {
      if (!user || Notification.permission !== "granted") return;
      
      // Only notify for actual notification objects sent by admin/system to this user
      notifications.forEach(notif => {
        if (!notifiedIdsRef.current.has(notif.id)) {
          // Check if it's a new unread notification for the user
          const isRead = notif.isReadBy.includes(user.email);
          if (!isRead) {
            new Notification(notif.title, {
              body: notif.message,
              icon: '/favicon.ico'
            });
            notifiedIdsRef.current.add(notif.id);
          }
        }
      });
    };

    const interval = setInterval(checkNotifications, 300000); // 5 mins
    checkNotifications();

    return () => clearInterval(interval);
  }, [notifications, user]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [sessionsLog, setSessionsLog] = useState<StudySession[]>([]);

  const [quoteIndex, setQuoteIndex] = useState(0);
  const [syncFeedback, setSyncFeedback] = useState(false);

  // Helper functions to generate clean states starting from zero
  const getZeroedSubjects = (
    sect: StudentSection,
    stage: string = 'secondary',
    grade: string = '3',
    system: string = 'thanaweya'
  ): Subject[] => {
    const baseSubjects = getInitialSubjects(sect, stage, grade, system) || [];
    return baseSubjects.map(sub => ({
      ...sub,
      chapters: (sub.chapters || []).map(ch => ({
        ...ch,
        lessons: (ch.lessons || []).map(les => ({
          ...les,
          isCompleted: false,
          isRevised: false,
          confidence: 1,
          studyHours: 0
        }))
      }))
    }));
  };

  const getZeroedTasks = (): Task[] => {
    return INITIAL_TASKS.map(t => ({
      ...t,
      isCompleted: false
    }));
  };

  const getZeroedHabits = (): Habit[] => {
    return INITIAL_HABITS.map(h => ({
      ...h,
      streak: 0,
      completedDays: []
    }));
  };

  const getZeroedGoals = (): Goal[] => {
    return INITIAL_GOALS.map(g => ({
      ...g,
      progress: 0,
      milestones: g.milestones.map(m => ({
        ...m,
        isCompleted: false
      }))
    }));
  };

  // Load app preferences on mount
  useEffect(() => {
    try {
      const storedLang = localStorage.getItem('success_lang') as 'ar' | 'en';
      if (storedLang) setLang(storedLang);

      const storedTheme = localStorage.getItem('success_theme') as 'dark' | 'light';
      if (storedTheme) setTheme(storedTheme || 'dark');
    } catch (e) {
      console.error("Language or theme loading error:", e);
    }
  }, []);

  // Dynamic user-specific data loading
  useEffect(() => {
    if (user?.email) {
      try {
        const email = user.email;
        const storedSect = localStorage.getItem(`success_${email}_section`) as StudentSection;
        const activeSect = storedSect || user.section || 'science_science';
        setCurrentSection(activeSect);

        const storedSubjects = localStorage.getItem(`success_${email}_subjects`);
        let parsedSubjects = null;
        if (storedSubjects) {
          try { parsedSubjects = JSON.parse(storedSubjects); } catch (e) { console.error("Error parsing subjects", e); }
        }
        setSubjects(parsedSubjects && Array.isArray(parsedSubjects) ? parsedSubjects : getZeroedSubjects(activeSect, user.stage, user.grade, user.system));

        const storedTasks = localStorage.getItem(`success_${email}_tasks`);
        let parsedTasks = null;
        if (storedTasks) {
          try { parsedTasks = JSON.parse(storedTasks); } catch (e) { console.error("Error parsing tasks", e); }
        }
        setTasks(parsedTasks && Array.isArray(parsedTasks) ? parsedTasks : getZeroedTasks());

        const storedHabits = localStorage.getItem(`success_${email}_habits`);
        let parsedHabits = null;
        if (storedHabits) {
          try { parsedHabits = JSON.parse(storedHabits); } catch (e) { console.error("Error parsing habits", e); }
        }
        setHabits(parsedHabits && Array.isArray(parsedHabits) ? parsedHabits : getZeroedHabits());

        const storedGoals = localStorage.getItem(`success_${email}_goals`);
        let parsedGoals = null;
        if (storedGoals) {
          try { parsedGoals = JSON.parse(storedGoals); } catch (e) { console.error("Error parsing goals", e); }
        }
        setGoals(parsedGoals && Array.isArray(parsedGoals) ? parsedGoals : getZeroedGoals());

        const storedNotes = localStorage.getItem(`success_${email}_notes`);
        let parsedNotes = null;
        if (storedNotes) {
          try { parsedNotes = JSON.parse(storedNotes); } catch (e) { console.error("Error parsing notes", e); }
        }
        setNotes(parsedNotes && Array.isArray(parsedNotes) ? parsedNotes : []);

        const storedLogs = localStorage.getItem(`success_${email}_sessions_log`);
        let parsedLogs = null;
        if (storedLogs) {
          try { parsedLogs = JSON.parse(storedLogs); } catch (e) { console.error("Error parsing logs", e); }
        }
        setSessionsLog(parsedLogs && Array.isArray(parsedLogs) ? parsedLogs : []);
      } catch (e) {
        console.error("Local storage dynamic loading failed", e);
      }
    } else {
      // Clean states when user logged out
      setSubjects([]);
      setTasks([]);
      setHabits([]);
      setGoals([]);
      setNotes([]);
      setSessionsLog([]);
    }
  }, [user?.email]);

  // Save state to LocalStorage when changed (user-scoped)
  useEffect(() => {
    const fetchConfig = async () => {
      try {
        const response = await fetch('/api/config');
        if (response.ok) {
          const data = await response.json();
          setPlatformConfig(data.config);
        }
      } catch (err) {
        console.error('Failed to fetch platform config');
      }
    };
    fetchConfig();

    if (user?.email) {
      const fetchNotifications = async () => {
        try {
          const response = await fetch(`/api/notifications?email=${encodeURIComponent(user.email)}`);
          if (response.ok) {
            const data = await response.json();
            setNotifications(data.notifications || []);
          }
        } catch (err) {
          console.error('Failed to fetch notifications');
        }
      };

      fetchNotifications();
      const interval = setInterval(fetchNotifications, 60000);
      return () => clearInterval(interval);
    }
  }, [user?.email]);

  useEffect(() => {
    if (user?.email && subjects.length > 0) {
      localStorage.setItem(`success_${user.email}_subjects`, JSON.stringify(subjects));
    }
  }, [subjects, user?.email]);

  useEffect(() => {
    if (user?.email) {
      localStorage.setItem(`success_${user.email}_tasks`, JSON.stringify(tasks));
    }
  }, [tasks, user?.email]);

  useEffect(() => {
    if (user?.email) {
      localStorage.setItem(`success_${user.email}_habits`, JSON.stringify(habits));
    }
  }, [habits, user?.email]);

  useEffect(() => {
    if (user?.email) {
      localStorage.setItem(`success_${user.email}_goals`, JSON.stringify(goals));
    }
  }, [goals, user?.email]);

  useEffect(() => {
    if (user?.email) {
      localStorage.setItem(`success_${user.email}_notes`, JSON.stringify(notes));
    }
  }, [notes, user?.email]);

  useEffect(() => {
    if (user?.email) {
      localStorage.setItem(`success_${user.email}_sessions_log`, JSON.stringify(sessionsLog));
    }
  }, [sessionsLog, user?.email]);

  useEffect(() => {
    if (user?.email) {
      localStorage.setItem(`success_${user.email}_section`, currentSection);
    }
  }, [currentSection, user?.email]);

  useEffect(() => {
    localStorage.setItem('success_lang', lang);
  }, [lang]);

  useEffect(() => {
    localStorage.setItem('success_theme', theme);
  }, [theme]);

  // Handle section switching (reinits default subjects for that section starting from zero)
  const handleSectionChange = (sect: StudentSection) => {
    if (window.confirm(lang === 'ar' ? 'هل أنت متأكد من تغيير الشعبة؟ سيؤدي ذلك إلى إعادة ضبط المواد الافتراضية.' : 'Are you sure you want to change branches? This resets the subjects checklist.')) {
      setCurrentSection(sect);
      setSubjects(getZeroedSubjects(sect, user?.stage, user?.grade, user?.system));
      setActiveTab('dashboard');
    }
  };

  // Toggle tasks completion
  const handleToggleTask = (id: string) => {
    setTasks(
      tasks.map((task) => {
        if (task.id === id) {
          const toggled = !task.isCompleted;
          return { ...task, isCompleted: toggled };
        }
        return task;
      })
    );
  };

  const handleAddTask = (task: Task) => {
    setTasks([task, ...tasks]);
  };

  const handleDeleteTask = (id: string) => {
    setTasks(tasks.filter((t) => t.id !== id));
  };

  // Toggle lesson complete/revision status
  const handleToggleLessonComplete = (subjectId: string, chapterId: string, lessonId: string) => {
    setSubjects(
      subjects.map((sub) => {
        if (sub.id === subjectId) {
          return {
            ...sub,
            chapters: sub.chapters.map((chap) => {
              if (chap.id === chapterId) {
                return {
                  ...chap,
                  lessons: chap.lessons.map((les) => {
                    if (les.id === lessonId) {
                      const done = !les.isCompleted;
                      return { ...les, isCompleted: done };
                    }
                    return les;
                  }),
                };
              }
              return chap;
            }),
          };
        }
        return sub;
      })
    );
  };

  const handleToggleLessonRevised = (subjectId: string, chapterId: string, lessonId: string) => {
    setSubjects(
      subjects.map((sub) => {
        if (sub.id === subjectId) {
          return {
            ...sub,
            chapters: sub.chapters.map((chap) => {
              if (chap.id === chapterId) {
                return {
                  ...chap,
                  lessons: chap.lessons.map((les) => {
                    if (les.id === lessonId) {
                      const done = !les.isRevised;
                      return { 
                        ...les, 
                        isRevised: done, 
                        lastRevisedAt: done ? new Date().toISOString() : les.lastRevisedAt 
                      };
                    }
                    return les;
                  }),
                };
              }
              return chap;
            }),
          };
        }
        return sub;
      })
    );
  };

  const handleChangeLessonConfidence = (subjectId: string, chapterId: string, lessonId: string, val: number) => {
    setSubjects(
      subjects.map((sub) => {
        if (sub.id === subjectId) {
          return {
            ...sub,
            chapters: sub.chapters.map((chap) => {
              if (chap.id === chapterId) {
                return {
                  ...chap,
                  lessons: chap.lessons.map((les) => {
                    if (les.id === lessonId) {
                      return { ...les, confidence: val };
                    }
                    return les;
                  }),
                };
              }
              return chap;
            }),
          };
        }
        return sub;
      })
    );
  };

  const handleAddSubject = (sub: Subject) => {
    setSubjects([...subjects, sub]);
  };

  const handleAddLesson = (subjectId: string, chapterId: string, titleAr: string, titleEn: string) => {
    setSubjects(
      subjects.map((sub) => {
        if (sub.id === subjectId) {
          return {
            ...sub,
            chapters: sub.chapters.map((chap) => {
              if (chap.id === chapterId) {
                return {
                  ...chap,
                  lessons: [
                    ...chap.lessons,
                    {
                      id: `les_custom_${Date.now()}`,
                      titleAr,
                      titleEn,
                      isCompleted: false,
                      isRevised: false,
                      confidence: 3,
                      studyHours: 0
                    }
                  ]
                };
              }
              return chap;
            })
          };
        }
        return sub;
      })
    );
  };

  const handleAddHabit = (nameAr: string, nameEn: string, icon: string, category: 'prayer' | 'lifestyle' | 'study') => {
    const newHabit: Habit = {
      id: Date.now().toString(),
      nameAr,
      nameEn,
      category,
      streak: 0,
      completedDays: [],
      icon,
    };
    setHabits([...habits, newHabit]);
  };

  // Toggle habits logs
  const handleToggleHabit = (id: string) => {
    const todayStr = '2026-06-27';
    setHabits(
      habits.map((h) => {
        if (h.id === id) {
          const hasLoggedToday = h.completedDays.includes(todayStr);
          let updatedDays = [...h.completedDays];
          let updatedStreak = h.streak;

          if (hasLoggedToday) {
            updatedDays = updatedDays.filter((d) => d !== todayStr);
            updatedStreak = Math.max(0, updatedStreak - 1);
          } else {
            updatedDays.push(todayStr);
            updatedStreak += 1;
          }

          return {
            ...h,
            completedDays: updatedDays,
            streak: updatedStreak
          };
        }
        return h;
      })
    );
  };

  // Add notes logs
  const handleAddNote = (note: Note) => {
    setNotes([note, ...notes]);
  };

  const handleDeleteNote = (id: string) => {
    setNotes(notes.filter((n) => n.id !== id));
  };

  const handleUpdateNote = (updated: Note) => {
    setNotes(notes.map((n) => (n.id === updated.id ? updated : n)));
  };

  // Focus Complete Session logs
  const handleCompleteSession = (minutes: number, subjectId: string) => {
    const session: StudySession = {
      id: `session_${Date.now()}`,
      subjectId,
      durationMinutes: minutes,
      date: '2026-06-27',
      quality: 5
    };
    setSessionsLog([session, ...sessionsLog]);

    // Accumulate studyHours on specific lesson
    setSubjects(
      subjects.map((sub) => {
        if (sub.id === subjectId) {
          let foundIncomplete = false;
          return {
            ...sub,
            chapters: sub.chapters.map((chap) => ({
              ...chap,
              lessons: chap.lessons.map((les) => {
                if (!foundIncomplete && !les.isCompleted) {
                  foundIncomplete = true;
                  return { ...les, studyHours: (les.studyHours || 0) + (minutes / 60) };
                }
                return les;
              })
            }))
          };
        }
        return sub;
      })
    );
  };

  const rotateQuote = () => {
    setQuoteIndex((prev) => (prev + 1) % MOTIVATIONAL_QUOTES.length);
  };

  const handleForceBackup = () => {
    setSyncFeedback(true);
    setTimeout(() => setSyncFeedback(false), 2000);
  };

  // Sidebar navigation panel items config
  const baseMenuItems = [
    { id: 'dashboard', labelAr: 'اللوحة العامة 🏠', labelEn: 'Dashboard 🏠', icon: LayoutDashboard },
    { id: 'planner', labelAr: 'مجدول الدروس 📚', labelEn: 'Planner 📚', icon: BookOpen },
    { id: 'countdown', labelAr: 'عدّاد الامتحانات ⏱️', labelEn: 'Exam Tracker ⏱️', icon: Calendar },
    { id: 'schedule', labelAr: 'يومية الساعة ⏰', labelEn: 'Daily Schedule ⏰', icon: Clock },
    { id: 'tasks', labelAr: 'قائمة المهام 📋', labelEn: 'Tasks Board 📋', icon: CheckSquare },
    { id: 'habits', labelAr: 'متعقب العادات 🕌', labelEn: 'Habits Logger 🕌', icon: Flame },
    { id: 'notes', labelAr: 'كشكول الملاحظات 📓', labelEn: 'Notes Summary 📓', icon: BookOpenText },
    { id: 'coach', labelAr: 'المدرب الذكي 🤖', labelEn: 'AI Coach 🤖', icon: Brain },
    { id: 'simulator', labelAr: 'محاكي الامتحانات 👑', labelEn: 'Exam Simulator 👑', icon: Trophy },
    { id: 'analytics', labelAr: 'الإحصاءات 📊', labelEn: 'Analytics 📊', icon: BarChart3 },
    { id: 'calendar', labelAr: 'التقويم الشهري 📅', labelEn: 'Calendar 📅', icon: Calendar },
  ];

  let menuItems = [...baseMenuItems];

  if (user?.isAdmin) {
    menuItems = [
      { id: 'admin', labelAr: 'لوحة الأدمن 🛠️', labelEn: 'Admin Dashboard 🛠️', icon: ShieldAlert },
      { id: 'settings', labelAr: 'إعدادات الحساب ⚙️', labelEn: 'Account Settings ⚙️', icon: SettingsIcon }
    ];
  } else {
    if (user && !user.isPremium) {
      menuItems.push({
        id: 'checkout',
        labelAr: 'ترقية للبريميوم 👑',
        labelEn: 'Upgrade Premium 👑',
        icon: Sparkles
      });
    }
    if (user) {
      menuItems.push({
        id: 'settings',
        labelAr: 'إعدادات الحساب ⚙️',
        labelEn: 'Account Settings ⚙️',
        icon: SettingsIcon
      });
    }
  }

  const getEducationalBadge = () => {
    if (!user) return '';
    const isAr = lang === 'ar';
    const stageStr = user.stage === 'preparatory' 
      ? (isAr ? 'الإعدادية' : 'Prep') 
      : (isAr ? 'الثانوية' : 'Secondary');
    
    let gradeStr = '';
    if (user.grade === '1') gradeStr = isAr ? 'الأول' : '1st';
    else if (user.grade === '2') gradeStr = isAr ? 'الثاني' : '2nd';
    else gradeStr = isAr ? 'الثالث' : '3rd';

    let sysName = '';
    if (user.system === 'stem') sysName = 'STEM';
    else if (user.system === 'international_igcse') sysName = 'IGCSE/Intl';
    else if (user.system === 'azhar') sysName = isAr ? 'الأزهر الشريف' : 'Al-Azhar';
    else if (user.system === 'languages_experimental') sysName = isAr ? 'لغات' : 'Languages';
    else sysName = isAr ? 'عام' : 'General';

    let sectStr = '';
    if (user.stage === 'secondary' && user.grade === '3') {
      if (currentSection === 'science_science') sectStr = isAr ? ' - علمي علوم' : ' - Biology';
      else if (currentSection === 'science_math') sectStr = isAr ? ' - علمي رياضة' : ' - Math';
      else if (currentSection === 'literary') sectStr = isAr ? ' - أدبي' : ' - Literary';
    }

    return isAr 
      ? `🏆 الصف ${gradeStr} ${stageStr} (${sysName})${sectStr} ٢٠٢٦`
      : `🏆 ${gradeStr} ${stageStr} (${sysName})${sectStr} 2026`;
  };

  return (
    <div 
      dir={lang === 'ar' ? 'rtl' : 'ltr'} 
      className={`min-h-screen flex ${theme === 'dark' ? 'dark bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'} font-sans antialiased selection:bg-[var(--accent-color)] selection:text-white transition-colors duration-200`}
    >
      {!user ? (
        <div className="w-full h-full min-h-screen">
          <AuthScreen lang={lang} onLoginSuccess={handleLoginSuccess} />
        </div>
      ) : user && !user.isApproved && !user.isAdmin ? (
        <div className="w-full h-screen flex flex-col items-center justify-center p-6 text-center space-y-6 bg-slate-50 dark:bg-slate-950">
          <div className="w-20 h-20 bg-amber-100 dark:bg-amber-900/30 rounded-full flex items-center justify-center text-amber-600 animate-pulse">
            <ShieldAlert className="w-10 h-10" />
          </div>
          <div className="max-w-md space-y-2">
            <h1 className="text-2xl font-black text-slate-900 dark:text-white">
              {lang === 'ar' ? 'حسابك في انتظار المراجعة' : 'Your Account is Pending Review'}
            </h1>
            <p className="text-slate-600 dark:text-slate-400">
              {lang === 'ar' 
                ? 'أهلاً بك في ناجح! تم استلام طلب تسجيلك بنجاح. يرجى الانتظار حتى يقوم الأدمن بمراجعة حسابك والموافقة عليه.' 
                : 'Welcome to Nagih! Your registration request has been received. Please wait for the admin to review and approve your account.'}
            </p>
            <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs text-slate-500 italic">
              {lang === 'ar' 
                ? 'ملاحظة: "لا يمكن الوصول للمنصة إلا بموافقة الإدارة لضمان جودة الخدمة."' 
                : 'Note: "Platform access is restricted to approved members only to ensure quality of service."'}
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="px-6 py-2.5 bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-xl font-bold text-sm hover:bg-slate-300 dark:hover:bg-slate-700 transition-all"
          >
            {lang === 'ar' ? 'تسجيل الخروج' : 'Log Out'}
          </button>
        </div>
      ) : (
        <>
          {/* Side navigation drawer */}
          <div className="hidden lg:block w-64 fixed top-0 bottom-0 z-50 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 rtl:border-r-0 rtl:border-l overflow-y-auto">
            <div className="p-4 flex items-center gap-2 border-b border-slate-100 dark:border-slate-800">
              <div className="p-1.5 bg-indigo-600 rounded-lg text-white">
                <Award className="w-5 h-5" />
              </div>
              <h1 className="font-black tracking-tight text-slate-900 dark:text-white">
                {lang === 'ar' ? 'ناجح' : 'Nagih'}
              </h1>
            </div>
            
            <Sidebar 
                activeTab={activeTab} 
                setActiveTab={setActiveTab} 
                lang={lang} 
                user={user} 
                menuItems={menuItems} 
                handleForceBackup={handleForceBackup} 
                syncFeedback={syncFeedback} 
            />
          </div>

          {/* Main Frame layout */}
          <div className="flex-1 flex flex-col min-w-0 transition-all duration-300 lg:ms-64 h-screen overflow-y-auto">
            
            {/* 1. Compliant Full-Stack Header */}
            <Header 
              currentSection={currentSection}
              onSectionChange={handleSectionChange}
              lang={lang}
              onLangChange={setLang}
              theme={theme}
              onThemeToggle={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              user={user}
              onLogout={handleLogout}
              notifications={notifications}
              onMarkRead={handleMarkNotifRead}
            />

            {/* 2. Motivational Sticky Banner */}
            <div className="bg-indigo-50 dark:bg-indigo-950 border-b border-indigo-100 dark:border-indigo-900 py-2.5 px-4 text-center shrink-0">
              <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-center gap-3">
                <p className="text-xs sm:text-sm font-medium italic text-indigo-800 dark:text-indigo-200">
                  {lang === 'ar' ? MOTIVATIONAL_QUOTES[quoteIndex].ar : MOTIVATIONAL_QUOTES[quoteIndex].en}
                </p>
                <button 
                  onClick={rotateQuote}
                  className="text-[10px] bg-indigo-100 dark:bg-indigo-900/50 hover:bg-indigo-200 dark:hover:bg-indigo-800 text-indigo-800 dark:text-indigo-300 font-bold px-2 py-1 rounded-lg transition-colors border border-indigo-200 dark:border-indigo-800/50"
                >
                  {lang === 'ar' ? 'عبارة أخرى 🔄' : 'Next Quote 🔄'}
                </button>
              </div>
            </div>

            <main className="flex-1 p-4 sm:p-6 lg:p-8">
              {/* Mobile horizontal navigation tabs */}
              <div className="block lg:hidden w-full overflow-x-auto pb-4 scrollbar-none shrink-0">
                <div className="flex gap-2 min-w-max px-1">
                  {menuItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => setActiveTab(item.id)}
                        className={`px-3.5 py-2 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all whitespace-nowrap ${
                          isActive
                            ? 'bg-indigo-600 text-white shadow shadow-indigo-100 dark:shadow-none'
                            : 'bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/80 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{lang === 'ar' ? item.labelAr : item.labelEn}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="w-full">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeTab}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -15 }}
                    transition={{ duration: 0.2 }}
                    className="focus:outline-none"
                  >
                
                {/* Tab 1: Dashboard overview */}
                {activeTab === 'dashboard' && (
                  <div className="space-y-6">
                    {/* Welcome banner */}
                    <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 md:p-8 shadow-sm border border-slate-100 dark:border-slate-800">
                      <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                        {lang === 'ar' ? `أهلاً، ${user?.username}!` : `Hey ${user?.username}!`}
                      </h2>
                      <p className="text-slate-600 dark:text-slate-400 mt-1">
                        {lang === 'ar' ? 'رحلتك التعليمية هنا' : 'Here is your learning journey'}
                      </p>
                    </div>

                    {/* Stats Row */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      {[
                        { label: lang === 'ar' ? 'المواضيع المنتهية' : 'Topics Done', value: subjects.reduce((acc, sub) => acc + (sub.chapters?.filter(chap => chap.lessons?.length > 0 && chap.lessons?.every(l => l.isCompleted)).length || 0), 0), icon: BookOpen },
                        { label: lang === 'ar' ? 'الدروس المنتهية' : 'Lessons Done', value: subjects.reduce((acc, s) => acc + (s.chapters?.reduce((cAcc, c) => cAcc + (c.lessons?.filter(l => l.isCompleted).length || 0), 0) || 0), 0), icon: BookOpenText },
                        { label: lang === 'ar' ? 'الوقت الإجمالي (دقيقة)' : 'Total Minutes', value: sessionsLog.reduce((acc, s) => acc + s.durationMinutes, 0), icon: Brain },
                        { label: lang === 'ar' ? 'إجمالي الجلسات' : 'Total Sessions', value: sessionsLog.length, icon: Clock },
                      ].map((stat, i) => (
                        <div key={i} className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col gap-3">
                          <div className="flex justify-between items-start w-full">
                            <p className="text-3xl font-extrabold text-slate-900 dark:text-white leading-none">{stat.value}</p>
                            <div className="p-2.5 bg-indigo-50 dark:bg-indigo-950 text-indigo-600 rounded-xl shrink-0">
                              <stat.icon className="w-5 h-5" />
                            </div>
                          </div>
                          <p className="text-sm font-medium text-slate-500">{stat.label}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Tab 2: Smart Study Planner */}
                {activeTab === 'planner' && (
                  <SmartPlanner 
                    lang={lang}
                    subjects={subjects}
                    onToggleLessonComplete={handleToggleLessonComplete}
                    onToggleLessonRevised={handleToggleLessonRevised}
                    onChangeLessonConfidence={handleChangeLessonConfidence}
                    onAddSubject={handleAddSubject}
                    onAddLesson={handleAddLesson}
                  />
                )}

                {/* Tab 3: Countdowns */}
                {activeTab === 'countdown' && (
                  <ExamTracker 
                    lang={lang} 
                    subjects={subjects} 
                    onUpdateSubject={(updatedSub) => setSubjects(subjects.map(s => s.id === updatedSub.id ? updatedSub : s))}
                  />
                )}

                {/* Tab 4: Daily Schedule */}
                {activeTab === 'schedule' && (
                  <DailySchedule lang={lang} userEmail={user?.email || ''} />
                )}

                {/* Tab 5: Tasks */}
                {activeTab === 'tasks' && (
                  <TaskManagement 
                    lang={lang}
                    tasks={tasks}
                    subjects={subjects}
                    onToggleTask={handleToggleTask}
                    onAddTask={handleAddTask}
                    onDeleteTask={handleDeleteTask}
                  />
                )}

                {/* Tab 6: Habits */}
                {activeTab === 'habits' && (
                  <HabitTracker 
                    lang={lang}
                    habits={habits}
                    onToggleHabit={handleToggleHabit}
                    onAddHabit={handleAddHabit}
                  />
                )}

                {/* Tab 7: Notes summaries */}
                {activeTab === 'notes' && (
                  <NotesSection 
                    lang={lang}
                    notes={notes}
                    subjects={subjects}
                    onAddNote={handleAddNote}
                    onDeleteNote={handleDeleteNote}
                    onUpdateNote={handleUpdateNote}
                  />
                )}

                {/* Tab 9: AI Academic Coach */}
                {activeTab === 'coach' && (
                  <AICoach 
                    lang={lang}
                    subjects={subjects}
                    tasks={tasks}
                    currentSection={currentSection}
                    userEmail={user?.email || ''}
                    isPremium={user?.isPremium || false}
                    onOpenCheckout={() => setActiveTab('checkout')}
                  />
                )}

                {/* Tab 10: Analytics charts */}
                {activeTab === 'analytics' && (
                  <AnalyticsView 
                    lang={lang}
                    subjects={subjects}
                    sessionsLog={sessionsLog}
                  />
                )}

                {/* Tab 11: Calendar */}
                {activeTab === 'calendar' && (
                  <CalendarView 
                    lang={lang}
                    subjects={subjects}
                    tasks={tasks}
                    onAddTask={(date, title) => {
                      const newTask: Task = {
                        id: `task_${Date.now()}`,
                        title,
                        priority: 'medium',
                        isCompleted: false,
                        dueDate: date
                      };
                      handleAddTask(newTask);
                    }}
                  />
                )}

                {/* Tab 13: Premium payment gateway checkout */}
                {activeTab === 'checkout' && (
                  <PremiumCheckout 
                    lang={lang}
                    userEmail={user?.email || ''}
                    username={user?.username || ''}
                    currentPaymentStatus={paymentStatus}
                    paymentDetails={paymentDetails}
                    onSubmitRequest={handlePremiumRequest}
                    onClose={() => setActiveTab('dashboard')}
                    config={platformConfig}
                    isTrialUsed={user?.isTrialUsed}
                  />
                )}

                {/* Tab 14: Admin approvals panel */}
                {activeTab === 'admin' && user?.isAdmin && (
                  <AdminPanel 
                    lang={lang}
                    adminEmail={user.email}
                  />
                )}

                {/* Tab 15: Mock Exam Simulator */}
                {activeTab === 'simulator' && (
                  <ExamSimulator 
                    lang={lang}
                    isPremium={user?.isPremium || false}
                    onOpenCheckout={() => setActiveTab('checkout')}
                    subjects={subjects}
                  />
                )}

                {/* Tab 16: Account Settings Panel */}
                {activeTab === 'settings' && user && (
                  <SettingsPanel 
                    lang={lang}
                    user={user}
                    onUpdateUser={(updatedUser) => {
                      setUser(updatedUser);
                    }}
                    onSectionChange={(sect, updatedUser) => {
                      setCurrentSection(sect);
                      const targetUser = updatedUser || user;
                      setSubjects(getZeroedSubjects(sect, targetUser?.stage, targetUser?.grade, targetUser?.system));
                    }}
                    subjects={subjects}
                    setSubjects={setSubjects}
                  />
                )}

              </motion.div>
            </AnimatePresence>
          </div>
        </main>

        {/* Footer credits bar */}
        <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-6 mt-12 text-center text-xs text-slate-400 dark:text-slate-500 transition-colors shrink-0">
          <p className="flex items-center justify-center gap-1">
            <span>{lang === 'ar' ? 'صُنع بحب وتفوق لطلاب الثانوية العامة بمصر 🎓 ناجح' : 'Crafted with absolute dedication for Egyptian High School Seniors 🎓 Nagih'}</span>
          </p>
        </footer>

        {/* Floating WhatsApp Button */}
        <a
          href="https://wa.me/201123481071"
          target="_blank"
          rel="noopener noreferrer"
          className="fixed bottom-6 left-6 z-[100] bg-[#25D366] hover:bg-[#128C7E] text-white p-3.5 rounded-full shadow-2xl shadow-green-500/30 transition-all hover:scale-110 flex items-center justify-center group"
          title={lang === 'ar' ? 'تواصل مع خدمة العملاء' : 'Contact Support'}
        >
          <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-[10px] font-black py-1 px-2.5 rounded-lg shadow-xl opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none border border-slate-100 dark:border-slate-800">
            {lang === 'ar' ? 'الدعم الفني واتساب 👋' : 'WhatsApp Support 👋'}
          </div>
          <svg className="w-6 h-6 fill-current" viewBox="0 0 24 24">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.414 0 .018 5.396.015 12.03c0 2.12.554 4.189 1.602 6.06L0 24l6.12-1.605a11.778 11.778 0 005.925 1.577h.004c6.632 0 12.032-5.398 12.035-12.032.003-3.218-1.251-6.243-3.533-8.524"/>
          </svg>
        </a>

        </div>
        </>
      )}
    </div>
  );
}
