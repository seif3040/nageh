import React, { useState } from 'react';
import { StudentSection, UserSession, Subject, Chapter, Lesson, EducationSystem } from '../types';
import { 
  Settings, User, Lock, BookOpen, Check, AlertCircle, Sparkles, 
  Trash2, Plus, Edit2, Save, X, ChevronDown, ChevronUp, GraduationCap, 
  RefreshCw, Layers, ClipboardList
} from 'lucide-react';

interface SettingsPanelProps {
  lang: 'ar' | 'en';
  user: UserSession;
  onUpdateUser: (updatedUser: UserSession) => void;
  onSectionChange: (section: StudentSection, updatedUser?: UserSession) => void;
  subjects: Subject[];
  setSubjects: React.Dispatch<React.SetStateAction<Subject[]>>;
}

type ActiveSubTab = 'profile' | 'syllabus';

export default function SettingsPanel({
  lang,
  user,
  onUpdateUser,
  onSectionChange,
  subjects,
  setSubjects,
}: SettingsPanelProps) {
  const [activeSubTab, setActiveSubTab] = useState<ActiveSubTab>('profile');
  
  // Profile settings state
  const [username, setUsername] = useState(user.username);
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [phoneNumber, setPhoneNumber] = useState(user.phoneNumber || '');
  const [schoolName, setSchoolName] = useState(user.schoolName || '');
  const [section, setSection] = useState<StudentSection>(user.section || 'science_science');
  const [system, setSystem] = useState<EducationSystem>((user.system as EducationSystem) || 'egyptian_thanaweya');
  const [grade, setGrade] = useState<string>(user.grade || '3');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Syllabus management state
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(subjects[0]?.id || '');
  const [isAddingSubject, setIsAddingSubject] = useState(false);
  const [newSubTitleAr, setNewSubTitleAr] = useState('');
  const [newSubTitleEn, setNewSubTitleEn] = useState('');
  const [newSubExamDate, setNewSubExamDate] = useState('2026-06-15');
  const [newSubTotalMark, setNewSubTotalMark] = useState(60);

  // Subject Edit state
  const [editingSubjectId, setEditingSubjectId] = useState<string | null>(null);
  const [editSubTitleAr, setEditSubTitleAr] = useState('');
  const [editSubTitleEn, setEditSubTitleEn] = useState('');
  const [editSubExamDate, setEditSubExamDate] = useState('');
  const [editSubTotalMark, setEditSubTotalMark] = useState(60);

  // Add Chapter state
  const [addingChapterSubId, setAddingChapterSubId] = useState<string | null>(null);
  const [newChapTitleAr, setNewChapTitleAr] = useState('');
  const [newChapTitleEn, setNewChapTitleEn] = useState('');

  // Edit Chapter state
  const [editingChapterId, setEditingChapterId] = useState<string | null>(null);
  const [editChapTitleAr, setEditChapTitleAr] = useState('');
  const [editChapTitleEn, setEditChapTitleEn] = useState('');

  // Add Lesson state
  const [addingLessonChapId, setAddingLessonChapId] = useState<string | null>(null);
  const [newLessonTitleAr, setNewLessonTitleAr] = useState('');
  const [newLessonTitleEn, setNewLessonTitleEn] = useState('');

  // Edit Lesson state
  const [editingLessonId, setEditingLessonId] = useState<string | null>(null);
  const [editLessonTitleAr, setEditLessonTitleAr] = useState('');
  const [editLessonTitleEn, setEditLessonTitleEn] = useState('');

  const sectionLabels = {
    ar: {
      science_science: 'علمي علوم 🧬',
      science_math: 'علمي رياضة 📐',
      literary: 'أدبي 📚',
      scientific: 'علمي 🔬',
      general: 'عام',
    },
    en: {
      science_science: 'Scientific (Biology) 🧬',
      science_math: 'Scientific (Math) 📐',
      literary: 'Literary 📚',
      scientific: 'Scientific 🔬',
      general: 'General',
    },
  };

  const systemLabels = {
    ar: {
      thanaweya_amma: 'الثانوية العامة المصرية 🇪🇬',
      azhar: 'الثانوية الأزهرية 🕌',
      stem: 'مدارس المتفوقين (STEM) 🧪',
      american_diploma: 'الدبلومة الأمريكية 🇺🇸',
      igcse: 'الشهادة البريطانية (IGCSE) 🇬🇧',
      ib: 'البكالوريا الدولية (IB) 🌍',
    },
    en: {
      thanaweya_amma: 'Egyptian Thanaweya Amma 🇪🇬',
      azhar: 'Al-Azhar High School 🕌',
      stem: 'STEM High School 🧪',
      american_diploma: 'American Diploma 🇺🇸',
      igcse: 'British IGCSE 🇬🇧',
      ib: 'International Baccalaureate (IB) 🌍',
    },
  };

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      const finalSection = grade === '1' ? 'general' : section;
      const response = await fetch('/api/auth/update', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: user.email,
          username,
          oldPassword: oldPassword || undefined,
          newPassword: newPassword || undefined,
          phoneNumber,
          schoolName,
          section: finalSection,
          system,
          stage: 'secondary',
          grade,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to update settings');
      }

      const isSectionChanged = user.section !== finalSection;
      const isSystemChanged = user.system !== system;
      const isGradeChanged = user.grade !== grade;

      onUpdateUser(data.user);

      if (isSectionChanged || isSystemChanged || isGradeChanged) {
        onSectionChange(finalSection, data.user);
      }

      setMessage({
        type: 'success',
        text: lang === 'ar' ? 'تم تحديث إعدادات الحساب والنظام بنجاح!' : 'Account & educational system updated successfully!',
      });
      setOldPassword('');
      setNewPassword('');
    } catch (err: any) {
      setMessage({
        type: 'error',
        text: err.message || (lang === 'ar' ? 'حدث خطأ أثناء حفظ الإعدادات.' : 'Error saving settings.'),
      });
    } finally {
      setLoading(false);
    }
  };

  // Syllabus CRUD functions
  const handleAddSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubTitleAr || !newSubTitleEn) return;

    const newSubject: Subject = {
      id: 'custom_sub_' + Date.now(),
      titleAr: newSubTitleAr,
      titleEn: newSubTitleEn,
      examDate: newSubExamDate,
      confidence: 3,
      totalMark: Number(newSubTotalMark) || 60,
      chapters: []
    };

    setSubjects(prev => [...prev, newSubject]);
    setSelectedSubjectId(newSubject.id);
    setIsAddingSubject(false);
    setNewSubTitleAr('');
    setNewSubTitleEn('');
  };

  const handleStartEditSubject = (sub: Subject) => {
    setEditingSubjectId(sub.id);
    setEditSubTitleAr(sub.titleAr);
    setEditSubTitleEn(sub.titleEn);
    setEditSubExamDate(sub.examDate || '2026-06-15');
    setEditSubTotalMark(sub.totalMark || 60);
  };

  const handleSaveSubjectEdit = (id: string) => {
    setSubjects(prev => prev.map(s => {
      if (s.id === id) {
        return {
          ...s,
          titleAr: editSubTitleAr,
          titleEn: editSubTitleEn,
          examDate: editSubExamDate,
          totalMark: Number(editSubTotalMark)
        };
      }
      return s;
    }));
    setEditingSubjectId(null);
  };

  const handleDeleteSubject = (id: string) => {
    const messageConfirm = lang === 'ar' 
      ? 'هل أنت متأكد من حذف هذه المادة تماماً؟ سيتم مسح جميع الفصول والدروس بداخلها.' 
      : 'Are you sure you want to delete this subject completely? This removes all its chapters and lessons.';
    if (window.confirm(messageConfirm)) {
      setSubjects(prev => prev.filter(s => s.id !== id));
      if (selectedSubjectId === id) {
        const remaining = subjects.filter(s => s.id !== id);
        setSelectedSubjectId(remaining[0]?.id || '');
      }
    }
  };

  // Chapter CRUD
  const handleAddChapter = (subId: string) => {
    if (!newChapTitleAr || !newChapTitleEn) return;

    const newChapter: Chapter = {
      id: 'custom_chap_' + Date.now(),
      titleAr: newChapTitleAr,
      titleEn: newChapTitleEn,
      lessons: []
    };

    setSubjects(prev => prev.map(s => {
      if (s.id === subId) {
        return {
          ...s,
          chapters: [...(s.chapters || []), newChapter]
        };
      }
      return s;
    }));

    setNewChapTitleAr('');
    setNewChapTitleEn('');
    setAddingChapterSubId(null);
  };

  const handleStartEditChapter = (chap: Chapter) => {
    setEditingChapterId(chap.id);
    setEditChapTitleAr(chap.titleAr);
    setEditChapTitleEn(chap.titleEn);
  };

  const handleSaveChapterEdit = (subId: string, chapId: string) => {
    setSubjects(prev => prev.map(s => {
      if (s.id === subId) {
        return {
          ...s,
          chapters: s.chapters.map(c => {
            if (c.id === chapId) {
              return {
                ...c,
                titleAr: editChapTitleAr,
                titleEn: editChapTitleEn
              };
            }
            return c;
          })
        };
      }
      return s;
    }));
    setEditingChapterId(null);
  };

  const handleDeleteChapter = (subId: string, chapId: string) => {
    if (window.confirm(lang === 'ar' ? 'هل تود حذف هذا الفصل بكل دروسه؟' : 'Delete this chapter and all its lessons?')) {
      setSubjects(prev => prev.map(s => {
        if (s.id === subId) {
          return {
            ...s,
            chapters: s.chapters.filter(c => c.id !== chapId)
          };
        }
        return s;
      }));
    }
  };

  // Lesson CRUD
  const handleAddLesson = (subId: string, chapId: string) => {
    if (!newLessonTitleAr || !newLessonTitleEn) return;

    const newLesson: Lesson = {
      id: 'custom_les_' + Date.now(),
      titleAr: newLessonTitleAr,
      titleEn: newLessonTitleEn,
      isCompleted: false,
      isRevised: false,
      confidence: 1,
      studyHours: 0
    };

    setSubjects(prev => prev.map(s => {
      if (s.id === subId) {
        return {
          ...s,
          chapters: s.chapters.map(c => {
            if (c.id === chapId) {
              return {
                ...c,
                lessons: [...(c.lessons || []), newLesson]
              };
            }
            return c;
          })
        };
      }
      return s;
    }));

    setNewLessonTitleAr('');
    setNewLessonTitleEn('');
    setAddingLessonChapId(null);
  };

  const handleStartEditLesson = (les: Lesson) => {
    setEditingLessonId(les.id);
    setEditLessonTitleAr(les.titleAr);
    setEditLessonTitleEn(les.titleEn);
  };

  const handleSaveLessonEdit = (subId: string, chapId: string, lesId: string) => {
    setSubjects(prev => prev.map(s => {
      if (s.id === subId) {
        return {
          ...s,
          chapters: s.chapters.map(c => {
            if (c.id === chapId) {
              return {
                ...c,
                lessons: c.lessons.map(l => {
                  if (l.id === lesId) {
                    return {
                      ...l,
                      titleAr: editLessonTitleAr,
                      titleEn: editLessonTitleEn
                    };
                  }
                  return l;
                })
              };
            }
            return c;
          })
        };
      }
      return s;
    }));
    setEditingLessonId(null);
  };

  const handleDeleteLesson = (subId: string, chapId: string, lesId: string) => {
    if (window.confirm(lang === 'ar' ? 'حذف هذا الدرس؟' : 'Delete this lesson?')) {
      setSubjects(prev => prev.map(s => {
        if (s.id === subId) {
          return {
            ...s,
            chapters: s.chapters.map(c => {
              if (c.id === chapId) {
                return {
                  ...c,
                  lessons: c.lessons.filter(l => l.id !== lesId)
                };
              }
              return c;
            })
          };
        }
        return s;
      }));
    }
  };

  const activeSubject = subjects.find(s => s.id === selectedSubjectId);

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-xl overflow-hidden max-w-4xl mx-auto p-4 sm:p-8">
      
      {/* Title block */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 dark:border-slate-800/80 pb-6 mb-8 text-start">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-2xl">
            <Settings className="w-6 h-6 animate-spin-slow" />
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-900 dark:text-white">
              {lang === 'ar' ? 'لوحة الإعدادات والتحكم بالمناهج' : 'Syllabus & Account Control Panel'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {lang === 'ar' 
                ? `النظام التعليمي المفعل: ${systemLabels[lang][system as keyof typeof systemLabels['ar']] || system}`
                : `Active System: ${systemLabels[lang][system as keyof typeof systemLabels['en']] || system}`}
            </p>
          </div>
        </div>

        {/* Dynamic sub tabs switcher */}
        <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200/40 dark:border-slate-700/40 self-start">
          <button
            onClick={() => setActiveSubTab('profile')}
            className={`px-4 py-2 rounded-lg text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer ${
              activeSubTab === 'profile'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>{lang === 'ar' ? 'إعدادات الحساب والنظام' : 'Profile & Educational System'}</span>
          </button>
          <button
            onClick={() => {
              setActiveSubTab('syllabus');
              if (subjects.length > 0 && !selectedSubjectId) {
                setSelectedSubjectId(subjects[0].id);
              }
            }}
            className={`px-4 py-2 rounded-lg text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer ${
              activeSubTab === 'syllabus'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>{lang === 'ar' ? 'إدارة المواد والدروس' : 'Subjects & Syllabus Manager'}</span>
          </button>
        </div>
      </div>

      {message && (
        <div 
          className={`mb-6 p-4 rounded-2xl flex items-center gap-3 text-sm leading-relaxed ${
            message.type === 'success' 
              ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-800 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/30' 
              : 'bg-rose-50 dark:bg-rose-950/20 text-rose-800 dark:text-rose-400 border border-rose-100 dark:border-rose-900/30'
          }`}
        >
          {message.type === 'success' ? <Check className="w-5 h-5 shrink-0" /> : <AlertCircle className="w-5 h-5 shrink-0" />}
          <span className="font-medium flex-1 text-start">{message.text}</span>
        </div>
      )}

      {/* --- SUB TAB 1: Profile & Educational System --- */}
      {activeSubTab === 'profile' && (
        <form onSubmit={handleProfileSubmit} className="space-y-6 text-start">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Username */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider">
                {lang === 'ar' ? 'اسم الطالب الرباعي' : 'Full Name'}
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-600 text-sm transition-all text-start"
                  placeholder={lang === 'ar' ? 'أدخل اسمك كاملاً' : 'Enter your full name'}
                />
              </div>
            </div>

            {/* Phone Number */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider">
                {lang === 'ar' ? 'رقم الهاتف' : 'Phone Number'}
              </label>
              <div className="relative">
                <input
                  type="tel"
                  required
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-600 text-sm transition-all text-start"
                  placeholder="01xxxxxxxxx"
                />
              </div>
            </div>

            {/* School Name */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider">
                {lang === 'ar' ? 'اسم المدرسة' : 'School Name'}
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  value={schoolName}
                  onChange={(e) => setSchoolName(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-600 text-sm transition-all text-start"
                  placeholder={lang === 'ar' ? 'أدخل اسم مدرستك' : 'Enter school name'}
                />
              </div>
            </div>

            {/* Email (Read Only) */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">
                {lang === 'ar' ? 'البريد الإلكتروني (لا يمكن تغييره)' : 'Email (Cannot be changed)'}
              </label>
              <div className="bg-slate-50 dark:bg-slate-950 px-4 py-3 rounded-2xl border border-slate-100 dark:border-slate-800 text-slate-500 font-mono text-sm leading-6">
                {user.email}
              </div>
            </div>

          </div>

          {/* Grade Selection */}
          <div className="bg-slate-50/50 dark:bg-slate-950/20 p-5 rounded-2xl border border-slate-200/50 dark:border-slate-800/50">
            {/* Grade Selector */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider">
                {lang === 'ar' ? 'الصف الدراسي / السنة الدراسية' : 'Grade / School Year'}
              </label>
              <select
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
                className="w-full bg-white dark:bg-slate-950 px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 text-slate-900 dark:text-white text-sm focus:outline-none transition-all text-start"
              >
                <option value="1">{lang === 'ar' ? 'الصف الأول الثانوي' : '1st Secondary Grade'}</option>
                <option value="2">{lang === 'ar' ? 'الصف الثاني الثانوي' : '2nd Secondary Grade'}</option>
                <option value="3">{lang === 'ar' ? 'الصف الثالث الثانوي (الثانوية العامة)' : '3rd Secondary Grade (Thanaweya)'}</option>
              </select>
            </div>
          </div>

          {/* Educational System Selector */}
          <div className="space-y-3 bg-indigo-50/20 dark:bg-indigo-950/10 p-5 rounded-2xl border border-indigo-100/50 dark:border-indigo-900/20">
            <label className="block text-xs font-bold text-indigo-700 dark:text-indigo-400 uppercase tracking-wider flex items-center gap-1">
              <GraduationCap className="w-4 h-4" />
              <span>{lang === 'ar' ? 'النظام التعليمي الأساسي' : 'Primary Educational System'}</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {(Object.keys(systemLabels.ar) as Array<keyof typeof systemLabels.ar>).map((sysKey) => (
                <button
                  type="button"
                  key={sysKey}
                  onClick={() => setSystem(sysKey)}
                  className={`py-3 px-4 rounded-xl border text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
                    system === sysKey
                      ? 'bg-indigo-600 border-indigo-600 text-white shadow-md'
                      : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900'
                  }`}
                >
                  <span className="truncate">{systemLabels[lang][sysKey]}</span>
                </button>
              ))}
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              * {lang === 'ar' ? 'يسمح لك النظام بتغيير المناهج تماماً بما يناسب النظام الدراسي المختار.' : 'This configures the core educational terminology and syllabus layouts of the system.'}
            </p>
          </div>

          {/* Section Picker / الشعبة الدراسية */}
          {(grade === '2' || grade === '3') && (
            <div className="space-y-3">
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider">
                {lang === 'ar' ? 'الشعبة التخصصية' : 'Academic Specialization Branch'}
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {(grade === '2' 
                  ? (['scientific', 'literary'] as StudentSection[]) 
                  : (['science_science', 'science_math', 'literary'] as StudentSection[])
                ).map((sect) => (
                  <button
                    type="button"
                    key={sect}
                    onClick={() => setSection(sect)}
                    className={`py-3 px-4 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                      section === sect
                        ? 'bg-indigo-600 border-indigo-600 text-white shadow-md'
                        : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900'
                    }`}
                  >
                    <span>{sectionLabels[lang][sect as keyof typeof sectionLabels.ar]}</span>
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-amber-600 dark:text-amber-400/80 mt-1 leading-relaxed">
                ⚠️ {lang === 'ar' ? 'تنبيه: تغيير الشعبة أو النظام التعليمي سيؤدي إلى إعادة تعيين جدول المناهج والامتحانات للمواد الافتراضية المناسبة لاختيارك.' : 'Warning: Changing branches or education systems resets default syllabus lists.'}
              </p>
            </div>
          )}

          {/* Password update */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider">
                {lang === 'ar' ? 'كلمة المرور القديمة' : 'Old Password'}
              </label>
              <div className="relative">
                <input
                  type="password"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-600 text-sm transition-all text-start"
                  placeholder={lang === 'ar' ? 'مطلوب للتحديث' : 'Required for update'}
                />
                <Lock className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              </div>
            </div>
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider">
                {lang === 'ar' ? 'كلمة المرور الجديدة' : 'New Password'}
              </label>
              <div className="relative">
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-600 text-sm transition-all text-start"
                  placeholder={lang === 'ar' ? 'أدخل الجديدة' : 'Enter new one'}
                />
                <Lock className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              </div>
            </div>
          </div>

          {/* Accent Color Selection */}
          <div className="space-y-4 bg-slate-50 dark:bg-slate-950/30 p-5 rounded-2xl border border-slate-100 dark:border-slate-800">
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>{lang === 'ar' ? 'لون واجهة المنصة المفضل (Accent Color)' : 'Preferred Theme Accent Color'}</span>
            </label>
            <div className="flex flex-wrap gap-3">
              {[
                { name: 'Indigo', color: '#4f46e5' },
                { name: 'Blue', color: '#3b82f6' },
                { name: 'Sky', color: '#0ea5e9' },
                { name: 'Emerald', color: '#10b981' },
                { name: 'Rose', color: '#f43f5e' },
                { name: 'Amber', color: '#f59e0b' },
                { name: 'Violet', color: '#8b5cf6' },
                { name: 'Slate', color: '#475569' },
              ].map((c) => (
                <button
                  key={c.color}
                  type="button"
                  onClick={async () => {
                    // Update locally and on server
                    onUpdateUser({ ...user, accentColor: c.color });
                    try {
                      await fetch('/api/auth/theme', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ email: user.email, accentColor: c.color })
                      });
                    } catch (e) {
                      console.error('Failed to save theme preference');
                    }
                  }}
                  className={`w-10 h-10 rounded-full border-2 transition-all flex items-center justify-center cursor-pointer hover:scale-110 ${
                    user.accentColor === c.color 
                      ? 'border-white ring-2 ring-indigo-500' 
                      : 'border-transparent'
                  }`}
                  style={{ backgroundColor: c.color }}
                  title={c.name}
                >
                  {user.accentColor === c.color && <Check className="w-5 h-5 text-white" />}
                </button>
              ))}
              <div className="flex items-center gap-2 ml-2">
                <input 
                  type="color" 
                  value={user.accentColor || '#4f46e5'}
                  onChange={async (e) => {
                    const color = e.target.value;
                    onUpdateUser({ ...user, accentColor: color });
                    try {
                      await fetch('/api/auth/theme', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ email: user.email, accentColor: color })
                      });
                    } catch (e) {
                      console.error('Failed to save theme preference');
                    }
                  }}
                  className="w-10 h-10 rounded-full border-2 border-slate-200 dark:border-slate-700 p-0 overflow-hidden cursor-pointer bg-transparent"
                />
                <span className="text-[10px] text-slate-400 font-bold uppercase">{lang === 'ar' ? 'لون مخصص' : 'Custom'}</span>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-300 dark:disabled:bg-slate-800 text-white font-black rounded-2xl transition-all shadow-lg flex items-center justify-center gap-2 text-sm cursor-pointer"
          >
            {loading ? (
              <span className="animate-pulse">{lang === 'ar' ? 'جاري حفظ التغييرات...' : 'Saving changes...'}</span>
            ) : (
              <>
                <Check className="w-4 h-4" />
                <span>{lang === 'ar' ? 'حفظ إعدادات الحساب والنظام' : 'Save Account Settings'}</span>
              </>
            )}
          </button>

        </form>
      )}

      {/* --- SUB TAB 2: Custom Subjects & Syllabus Manager --- */}
      {activeSubTab === 'syllabus' && (
        <div className="space-y-8 text-start">
          
          {/* Quick Explainer */}
          <div className="p-4 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/30 rounded-2xl text-xs text-emerald-800 dark:text-emerald-400 leading-relaxed flex items-start gap-2.5">
            <Sparkles className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold mb-1">
                {lang === 'ar' ? 'نظام تحكم المناهج المفتوح' : 'Open Curriculum Customizer'}
              </p>
              <p>
                {lang === 'ar' 
                  ? 'هنا يمكنك التحكم الكامل بموادك الدراسية. يمكنك إضافة مادة جديدة، إعادة تسمية مادة حالية، تعديل درجتها النهائية، تغيير تاريخ الامتحان، بالإضافة لإضافة الفصول والدروس وحذفها بالكامل لتناسب جدول مذاكرتك الشخصي.'
                  : 'Full controller over your study load. Add custom subjects, rename them, edit marks, set individual exam dates, and customize Chapters and Lessons fully.'}
              </p>
            </div>
          </div>

          {/* Core grid: Left sidebar with subject list, Right with detailed syllabus edit */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* Subject List & Actions */}
            <div className="lg:col-span-4 bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-black uppercase text-slate-400 tracking-wider">
                  {lang === 'ar' ? 'قائمة المواد المتوفرة' : 'My Subject List'}
                </h3>
                <button
                  onClick={() => setIsAddingSubject(!isAddingSubject)}
                  className="p-1.5 bg-indigo-100 hover:bg-indigo-200 dark:bg-indigo-950 dark:hover:bg-indigo-900 text-indigo-600 dark:text-indigo-400 rounded-lg transition-all text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{lang === 'ar' ? 'مادة +' : 'Add'}</span>
                </button>
              </div>

              {/* Add Subject form inline */}
              {isAddingSubject && (
                <form onSubmit={handleAddSubject} className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3">
                  <h4 className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                    {lang === 'ar' ? 'إضافة مادة جديدة' : 'Add New Subject'}
                  </h4>
                  <input
                    type="text"
                    required
                    placeholder={lang === 'ar' ? 'اسم المادة بالعربية (مثال: فيزياء)' : 'Arabic name'}
                    value={newSubTitleAr}
                    onChange={(e) => setNewSubTitleAr(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-2.5 py-1.5 rounded-lg text-xs"
                  />
                  <input
                    type="text"
                    required
                    placeholder={lang === 'ar' ? 'اسم المادة بالإنجليزية (Physics)' : 'English name'}
                    value={newSubTitleEn}
                    onChange={(e) => setNewSubTitleEn(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-2.5 py-1.5 rounded-lg text-xs"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[10px] text-slate-400 block mb-0.5">{lang === 'ar' ? 'الدرجة الكلية:' : 'Total Mark:'}</label>
                      <input
                        type="number"
                        required
                        value={newSubTotalMark}
                        onChange={(e) => setNewSubTotalMark(Number(e.target.value))}
                        className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-2 py-1.5 rounded-lg text-xs"
                      />
                    </div>
                    {/* Removed exam date input here */}
                  </div>
                  <div className="flex gap-1.5 justify-end">
                    <button
                      type="button"
                      onClick={() => setIsAddingSubject(false)}
                      className="px-2 py-1 text-[10px] text-slate-500 bg-slate-100 hover:bg-slate-200 rounded"
                    >
                      {lang === 'ar' ? 'إلغاء' : 'Cancel'}
                    </button>
                    <button
                      type="submit"
                      className="px-2 py-1 text-[10px] text-white bg-indigo-600 hover:bg-indigo-500 rounded font-bold"
                    >
                      {lang === 'ar' ? 'إضافة' : 'Save'}
                    </button>
                  </div>
                </form>
              )}

              {/* List of current subjects */}
              <div className="space-y-1.5 max-h-[400px] overflow-y-auto pr-1">
                {subjects.map((sub) => {
                  const isActive = selectedSubjectId === sub.id;
                  return (
                    <div
                      key={sub.id}
                      onClick={() => setSelectedSubjectId(sub.id)}
                      className={`w-full p-3 rounded-xl border text-start cursor-pointer transition-all flex items-center justify-between gap-2 ${
                        isActive
                          ? 'bg-indigo-600 border-indigo-600 text-white shadow-md'
                          : 'bg-white dark:bg-slate-900 border-slate-200/50 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <div className="truncate flex-1">
                        <p className="text-xs font-black truncate">
                          {lang === 'ar' ? sub.titleAr : sub.titleEn}
                        </p>
                        <p className={`text-[10px] mt-0.5 font-mono ${isActive ? 'text-indigo-200' : 'text-slate-400'}`}>
                          {sub.chapters?.length || 0} {lang === 'ar' ? 'فصول' : 'Chapters'} • {sub.totalMark || 60} {lang === 'ar' ? 'درجة' : 'marks'}
                        </p>
                      </div>
                      
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleStartEditSubject(sub);
                          }}
                          className={`p-1 rounded hover:bg-black/10 text-xs ${isActive ? 'text-white' : 'text-slate-400 hover:text-slate-600'}`}
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteSubject(sub.id);
                          }}
                          className={`p-1 rounded hover:bg-black/10 text-xs ${isActive ? 'text-white' : 'text-rose-500'}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}

                {subjects.length === 0 && (
                  <p className="text-xs text-slate-400 text-center py-4">
                    {lang === 'ar' ? 'لا يوجد مواد مضافة بعد. اضغط مادة +' : 'No subjects available.'}
                  </p>
                )}
              </div>

            </div>

            {/* Subject Detail, Chapters and Lessons Edit Section */}
            <div className="lg:col-span-8 space-y-6">
              
              {/* If Subject Edit dialog is active */}
              {editingSubjectId && (
                <div className="bg-amber-50 dark:bg-amber-950/20 p-4 rounded-2xl border border-amber-100 dark:border-amber-900/30 space-y-3 text-xs">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-amber-700 dark:text-amber-400 flex items-center gap-1">
                      <Edit2 className="w-4 h-4" />
                      <span>{lang === 'ar' ? 'تعديل تفاصيل المادة الدراسية' : 'Edit Subject Details'}</span>
                    </h4>
                    <button onClick={() => setEditingSubjectId(null)} className="text-slate-400 hover:text-slate-600">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 block mb-1">{lang === 'ar' ? 'الاسم بالعربية:' : 'Arabic Title:'}</label>
                      <input
                        type="text"
                        value={editSubTitleAr}
                        onChange={(e) => setEditSubTitleAr(e.target.value)}
                        className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-2 rounded-xl text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 block mb-1">{lang === 'ar' ? 'الاسم بالإنجليزية:' : 'English Title:'}</label>
                      <input
                        type="text"
                        value={editSubTitleEn}
                        onChange={(e) => setEditSubTitleEn(e.target.value)}
                        className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-2 rounded-xl text-xs"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 block mb-1">{lang === 'ar' ? 'الدرجة الكلية للمادة:' : 'Total Subject Marks:'}</label>
                      <input
                        type="number"
                        value={editSubTotalMark}
                        onChange={(e) => setEditSubTotalMark(Number(e.target.value))}
                        className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-2 rounded-xl text-xs"
                      />
                    </div>
                    {/* Removed exam date input here */}
                    <div>
                    </div>
                  </div>
                  <div className="flex justify-end gap-1.5">
                    <button
                      onClick={() => setEditingSubjectId(null)}
                      className="px-3 py-1.5 text-xs text-slate-500 bg-slate-100 hover:bg-slate-200 rounded-xl"
                    >
                      {lang === 'ar' ? 'إلغاء' : 'Cancel'}
                    </button>
                    <button
                      onClick={() => handleSaveSubjectEdit(editingSubjectId)}
                      className="px-3 py-1.5 text-xs text-white bg-indigo-600 hover:bg-indigo-500 rounded-xl font-bold flex items-center gap-1"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>{lang === 'ar' ? 'حفظ المادة' : 'Save'}</span>
                    </button>
                  </div>
                </div>
              )}

              {activeSubject ? (
                <div className="space-y-6">
                  
                  {/* Subject Title display with counters */}
                  <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                      <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                        <Layers className="w-5 h-5 text-indigo-500" />
                        <span>{lang === 'ar' ? activeSubject.titleAr : activeSubject.titleEn}</span>
                      </h3>
                      <p className="text-xs text-slate-400 mt-1 font-mono">
                        {lang === 'ar' ? 'جدول الفصول والدروس الخاصة بالمادة:' : 'Chapters and Syllabus content details:'}
                      </p>
                    </div>

                    <button
                      onClick={() => {
                        setAddingChapterSubId(activeSubject.id);
                        setNewChapTitleAr('');
                        setNewChapTitleEn('');
                      }}
                      className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
                    >
                      <Plus className="w-4 h-4" />
                      <span>{lang === 'ar' ? 'إضافة فصل جديد' : 'New Chapter'}</span>
                    </button>
                  </div>

                  {/* Add Chapter Inline form */}
                  {addingChapterSubId === activeSubject.id && (
                    <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-dashed border-slate-400 dark:border-slate-800 space-y-3">
                      <h4 className="text-xs font-bold text-slate-800 dark:text-white">
                        {lang === 'ar' ? 'إضافة فصل دراسي جديد للمادة:' : 'Add New Chapter to Subject:'}
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          type="text"
                          placeholder={lang === 'ar' ? 'اسم الفصل بالعربية (مثال: الباب الأول)' : 'Chapter Title in Arabic'}
                          value={newChapTitleAr}
                          onChange={(e) => setNewChapTitleAr(e.target.value)}
                          className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-2 rounded-xl text-xs text-start"
                        />
                        <input
                          type="text"
                          placeholder={lang === 'ar' ? 'اسم الفصل بالإنجليزية (e.g., Chapter 1)' : 'Chapter Title in English'}
                          value={newChapTitleEn}
                          onChange={(e) => setNewChapTitleEn(e.target.value)}
                          className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-2 rounded-xl text-xs text-start"
                        />
                      </div>
                      <div className="flex justify-end gap-1.5">
                        <button
                          onClick={() => setAddingChapterSubId(null)}
                          className="px-3 py-1.5 text-xs text-slate-500 bg-slate-100 hover:bg-slate-200 rounded-xl"
                        >
                          {lang === 'ar' ? 'إلغاء' : 'Cancel'}
                        </button>
                        <button
                          onClick={() => handleAddChapter(activeSubject.id)}
                          className="px-3 py-1.5 text-xs text-white bg-indigo-600 hover:bg-indigo-500 rounded-xl font-bold"
                        >
                          {lang === 'ar' ? 'إضافة الفصل الدراسى' : 'Save Chapter'}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Chapter syllabus layout */}
                  <div className="space-y-4">
                    {activeSubject.chapters?.map((chap) => {
                      const isEditingChap = editingChapterId === chap.id;
                      return (
                        <div key={chap.id} className="border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden bg-white dark:bg-slate-900 shadow-sm p-4 space-y-4">
                          
                          {/* Chapter Header */}
                          <div className="flex items-center justify-between border-b border-slate-50 dark:border-slate-800 pb-3">
                            <div className="flex-1">
                              {isEditingChap ? (
                                <div className="flex gap-2 items-center max-w-md">
                                  <input
                                    type="text"
                                    value={editChapTitleAr}
                                    onChange={(e) => setEditChapTitleAr(e.target.value)}
                                    className="bg-slate-50 dark:bg-slate-950 px-2 py-1 rounded text-xs w-1/2"
                                  />
                                  <input
                                    type="text"
                                    value={editChapTitleEn}
                                    onChange={(e) => setEditChapTitleEn(e.target.value)}
                                    className="bg-slate-50 dark:bg-slate-950 px-2 py-1 rounded text-xs w-1/2"
                                  />
                                  <button
                                    onClick={() => handleSaveChapterEdit(activeSubject.id, chap.id)}
                                    className="p-1 bg-emerald-500 text-white rounded hover:bg-emerald-600"
                                  >
                                    <Check className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => setEditingChapterId(null)}
                                    className="p-1 bg-slate-400 text-white rounded hover:bg-slate-500"
                                  >
                                    <X className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              ) : (
                                <h4 className="text-xs font-black text-slate-800 dark:text-slate-200 flex items-center gap-1">
                                  <span>{lang === 'ar' ? chap.titleAr : chap.titleEn}</span>
                                  <span className="text-[10px] text-slate-400 font-normal">({chap.lessons?.length || 0} {lang === 'ar' ? 'دروس' : 'lessons'})</span>
                                </h4>
                              )}
                            </div>

                            <div className="flex items-center gap-1.5">
                              <button
                                onClick={() => {
                                  setAddingLessonChapId(chap.id);
                                  setNewLessonTitleAr('');
                                  setNewLessonTitleEn('');
                                }}
                                className="px-2 py-1 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950 dark:hover:bg-indigo-900 text-indigo-600 dark:text-indigo-400 rounded-lg text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                              >
                                <Plus className="w-3 h-3" />
                                <span>{lang === 'ar' ? 'درس +' : 'Add Lesson'}</span>
                              </button>
                              <button
                                onClick={() => handleStartEditChapter(chap)}
                                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-white"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteChapter(activeSubject.id, chap.id)}
                                className="p-1 text-rose-400 hover:text-rose-600"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          {/* Add Lesson Inline form */}
                          {addingLessonChapId === chap.id && (
                            <div className="p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800/80 rounded-xl space-y-3">
                              <h5 className="text-[10px] font-bold text-slate-600 dark:text-slate-300">
                                {lang === 'ar' ? 'إضافة درس جديد للفصل:' : 'Add New Lesson to Chapter:'}
                              </h5>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                <input
                                  type="text"
                                  placeholder={lang === 'ar' ? 'اسم الدرس بالعربية' : 'Lesson name in Arabic'}
                                  value={newLessonTitleAr}
                                  onChange={(e) => setNewLessonTitleAr(e.target.value)}
                                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 px-2.5 py-1.5 rounded-lg text-xs"
                                />
                                <input
                                  type="text"
                                  placeholder={lang === 'ar' ? 'اسم الدرس بالإنجليزية' : 'Lesson name in English'}
                                  value={newLessonTitleEn}
                                  onChange={(e) => setNewLessonTitleEn(e.target.value)}
                                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 px-2.5 py-1.5 rounded-lg text-xs"
                                />
                              </div>
                              <div className="flex justify-end gap-1.5">
                                <button
                                  onClick={() => setAddingLessonChapId(null)}
                                  className="px-2 py-1 text-[10px] text-slate-500 bg-slate-100 hover:bg-slate-200 rounded"
                                >
                                  {lang === 'ar' ? 'إلغاء' : 'Cancel'}
                                </button>
                                <button
                                  onClick={() => handleAddLesson(activeSubject.id, chap.id)}
                                  className="px-2 py-1 text-[10px] text-white bg-indigo-600 hover:bg-indigo-500 rounded font-bold"
                                >
                                  {lang === 'ar' ? 'حفظ الدرس' : 'Save Lesson'}
                                </button>
                              </div>
                            </div>
                          )}

                          {/* Lessons list */}
                          <div className="space-y-1.5 pl-2">
                            {chap.lessons?.map((les) => {
                              const isEditingLes = editingLessonId === les.id;
                              return (
                                <div key={les.id} className="group p-2.5 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-100/50 dark:border-slate-800 flex items-center justify-between gap-3 text-xs">
                                  <div className="flex-1">
                                    {isEditingLes ? (
                                      <div className="flex gap-2 items-center">
                                        <input
                                          type="text"
                                          value={editLessonTitleAr}
                                          onChange={(e) => setEditLessonTitleAr(e.target.value)}
                                          className="bg-white dark:bg-slate-900 px-2 py-1 rounded border text-[11px] w-1/2"
                                        />
                                        <input
                                          type="text"
                                          value={editLessonTitleEn}
                                          onChange={(e) => setEditLessonTitleEn(e.target.value)}
                                          className="bg-white dark:bg-slate-900 px-2 py-1 rounded border text-[11px] w-1/2"
                                        />
                                        <button
                                          onClick={() => handleSaveLessonEdit(activeSubject.id, chap.id, les.id)}
                                          className="p-1 bg-emerald-500 text-white rounded"
                                        >
                                          <Check className="w-3 h-3" />
                                        </button>
                                        <button
                                          onClick={() => setEditingLessonId(null)}
                                          className="p-1 bg-slate-400 text-white rounded"
                                        >
                                          <X className="w-3 h-3" />
                                        </button>
                                      </div>
                                    ) : (
                                      <div className="flex items-center gap-2">
                                        <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full"></span>
                                        <p className="font-semibold text-slate-700 dark:text-slate-300">
                                          {lang === 'ar' ? les.titleAr : les.titleEn}
                                        </p>
                                      </div>
                                    )}
                                  </div>

                                  <div className="flex items-center gap-2 shrink-0 opacity-80 group-hover:opacity-100 transition-opacity">
                                    {!isEditingLes && (
                                      <>
                                        <button
                                          onClick={() => handleStartEditLesson(les)}
                                          className="p-1 text-slate-400 hover:text-indigo-500 rounded hover:bg-slate-100 dark:hover:bg-slate-800"
                                        >
                                          <Edit2 className="w-3 h-3" />
                                        </button>
                                        <button
                                          onClick={() => handleDeleteLesson(activeSubject.id, chap.id, les.id)}
                                          className="p-1 text-rose-400 hover:text-rose-600 rounded hover:bg-slate-100 dark:hover:bg-slate-800"
                                        >
                                          <Trash2 className="w-3 h-3" />
                                        </button>
                                      </>
                                    )}
                                  </div>
                                </div>
                              );
                            })}

                            {(!chap.lessons || chap.lessons.length === 0) && (
                              <p className="text-[10px] text-slate-400 text-center py-2 italic">
                                {lang === 'ar' ? 'لا يوجد دروس مضافة بعد في هذا الفصل.' : 'No lessons listed yet.'}
                              </p>
                            )}
                          </div>

                        </div>
                      );
                    })}

                    {(!activeSubject.chapters || activeSubject.chapters.length === 0) && (
                      <div className="text-center py-10 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
                        <p className="text-xs text-slate-400">
                          {lang === 'ar' ? 'لا توجد فصول دراسية مضافة لهذه المادة بعد.' : 'No chapters registered under this subject.'}
                        </p>
                        <button
                          onClick={() => {
                            setAddingChapterSubId(activeSubject.id);
                            setNewChapTitleAr('');
                            setNewChapTitleEn('');
                          }}
                          className="mt-3 px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 text-xs font-bold rounded-xl inline-flex items-center gap-1.5"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>{lang === 'ar' ? 'إضافة أول فصل' : 'Add Chapter'}</span>
                        </button>
                      </div>
                    )}
                  </div>

                </div>
              ) : (
                <div className="bg-slate-50 dark:bg-slate-950 p-12 text-center rounded-3xl border border-slate-200 dark:border-slate-800">
                  <BookOpen className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-3" />
                  <p className="text-sm font-bold text-slate-500 dark:text-slate-400">
                    {lang === 'ar' ? 'يرجى اختيار مادة من القائمة الجانبية لتخصيص فصولها ودروسها.' : 'Select a subject from the left panel to modify chapters and lessons.'}
                  </p>
                </div>
              )}

            </div>

          </div>

        </div>
      )}

    </div>
  );
}
