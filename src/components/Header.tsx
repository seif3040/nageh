import { StudentSection, Notification } from '../types';
import { Award, BookOpen, Moon, Sun, Globe, Flame, ShieldAlert, Sparkles, LogOut, ShieldCheck, Bell } from 'lucide-react';
import { useState } from 'react';

interface HeaderProps {
  currentSection: StudentSection;
  onSectionChange: (section: StudentSection) => void;
  lang: 'ar' | 'en';
  onLangChange: (lang: 'ar' | 'en') => void;
  theme: 'dark' | 'light';
  onThemeToggle: () => void;
  user: any;
  onLogout: () => void;
  notifications: Notification[];
  onMarkRead: (id: string) => void;
}

export default function Header({
  currentSection,
  onSectionChange,
  lang,
  onLangChange,
  theme,
  onThemeToggle,
  user,
  onLogout,
  notifications,
  onMarkRead
}: HeaderProps) {
  const [showNotifs, setShowNotifs] = useState(false);
  const unreadCount = notifications.filter(n => !n.isRead).length;

  const sectionLabels = {
    ar: {
      science_science: 'علمي علوم 🧬',
      science_math: 'علمي رياضة 📐',
      literary: 'أدبي 📚',
    },
    en: {
      science_science: 'Scientific (Biology) 🧬',
      science_math: 'Scientific (Math) 📐',
      literary: 'Literary 📚',
    },
  };

  return (
    <header className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 sticky top-0 z-40 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between py-2 md:py-3 gap-2 md:gap-0">
          
          {/* Brand Logo and Title */}
          <div className="flex items-center space-x-2 space-x-reverse">
            <div className="p-1.5 sm:p-2 bg-indigo-600 dark:bg-indigo-500 rounded-lg text-white shadow-sm shrink-0">
              <Award className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-black tracking-tight text-slate-900 dark:text-white font-sans flex flex-wrap items-center gap-1">
                {lang === 'ar' ? `مرحباً، ${user?.username || 'يا بطل'} 👋` : `Hello, ${user?.username || 'Hero'} 👋`}
                {user && (
                  <span className="text-[8px] sm:text-[10px] bg-indigo-100 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-400 px-1.5 py-0 rounded-full font-mono font-medium border border-indigo-200/50 dark:border-indigo-800/30 shrink-0">
                    {user.stage === 'preparatory' 
                      ? (lang === 'ar' ? `إعدادي - ${user.grade}` : `Prep - ${user.grade}`)
                      : (lang === 'ar' ? `ثانوي - ${user.grade}` : `Sec - ${user.grade}`)}
                  </span>
                )}
              </h1>
              {user?.isPremium && (
                <p className="text-[9px] text-amber-600 dark:text-amber-400 font-bold flex items-center gap-0.5">
                  👑 {lang === 'ar' ? 'بريميوم' : 'Premium'}
                </p>
              )}
            </div>
          </div>

          {/* Gamification, Stats & Controls Section */}
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-3 justify-between md:justify-end">
            
            {/* User Session Info Block - Made more compact */}
            {user && (
              <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-950 p-1 px-2 rounded-lg border border-slate-100 dark:border-slate-800 shrink-0">
                <div className="text-right">
                  <span className="text-[10px] font-bold text-slate-800 dark:text-slate-200 block truncate max-w-[80px]">{user.username}</span>
                </div>
                
                {/* Logout Button */}
                <button
                  onClick={onLogout}
                  className="p-1 text-slate-400 hover:text-rose-500 rounded-lg transition-all"
                  title={lang === 'ar' ? 'تسجيل الخروج' : 'Log Out'}
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Active system badge */}
            <div className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/20 rounded-full border border-emerald-100 dark:border-emerald-900/30 text-xs font-medium">
              <Sparkles className="w-3.5 h-3.5" />
              <span>
                {lang === 'ar' ? 'نظام النجاح النشط مفعّل' : 'Thanaweya Engine Active'}
              </span>
            </div>

            {/* Language Toggle */}
            <button
              onClick={() => onLangChange(lang === 'ar' ? 'en' : 'ar')}
              className="p-2 text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              title={lang === 'ar' ? 'تغيير اللغة إلى الإنجليزية' : 'Switch language to Arabic'}
            >
              <Globe className="w-5 h-5" />
            </button>

            {/* Dark Mode Toggle */}
            <button
              onClick={onThemeToggle}
              className="p-2 text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              title={lang === 'ar' ? 'تبديل المظهر' : 'Toggle Theme'}
            >
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>

            {/* Notification Bell */}
            <div className="relative">
              <button
                onClick={() => setShowNotifs(!showNotifs)}
                className="p-2 text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer relative"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center rounded-full border-2 border-white dark:border-slate-900">
                    {unreadCount}
                  </span>
                )}
              </button>

              {showNotifs && (
                <div className="absolute top-full right-0 mt-2 w-72 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl z-50 overflow-hidden text-start">
                  <div className="p-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                    <h3 className="text-xs font-black text-slate-900 dark:text-white">{lang === 'ar' ? 'الإشعارات التنبيهية 🔔' : 'Announcements 🔔'}</h3>
                  </div>
                  <div className="max-h-64 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="p-4 text-center text-xs text-slate-400 italic">
                        {lang === 'ar' ? 'لا توجد إشعارات حالياً.' : 'No notifications yet.'}
                      </p>
                    ) : (
                      notifications.map(n => (
                        <div 
                          key={n.id} 
                          className={`p-3 border-b border-slate-50 dark:border-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors cursor-pointer ${!n.isRead ? 'bg-indigo-50/30 dark:bg-indigo-950/10' : ''}`}
                          onClick={() => onMarkRead(n.id)}
                        >
                          <h4 className="text-[11px] font-black text-slate-900 dark:text-white mb-0.5">{n.title}</h4>
                          <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-relaxed">{n.message}</p>
                          <span className="text-[8px] text-slate-400 mt-1 block">{new Date(n.createdAt).toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-US')}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

      </div>
    </header>
  );
}
