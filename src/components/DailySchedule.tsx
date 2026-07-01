import React, { useState, useEffect } from 'react';
import { Plus, Trash, Check, Clock, Sun, Moon, Coffee, Zap } from 'lucide-react';

interface ScheduleItem {
  id: string;
  time: string; // "05:00 AM" etc.
  activity: string;
  category: 'study' | 'prayer' | 'break' | 'exercise' | 'sleep' | 'personal';
  isCompleted: boolean;
}

interface DailyScheduleProps {
  lang: 'ar' | 'en';
  userEmail: string;
}

const INITIAL_SCHEDULE: ScheduleItem[] = [];

export default function DailySchedule({ lang, userEmail }: DailyScheduleProps) {
  const [schedule, setSchedule] = useState<ScheduleItem[]>(() => {
    if (userEmail) {
      const stored = localStorage.getItem(`success_${userEmail}_schedule`);
      if (stored) {
        try {
          return JSON.parse(stored);
        } catch (e) {
          console.error("Failed to parse schedule", e);
        }
      }
    }
    return INITIAL_SCHEDULE;
  });
  
  const [newActivity, setNewActivity] = useState('');
  const [newTime, setNewTime] = useState('08:00');
  const [newTimeAmpm, setNewTimeAmpm] = useState<'AM' | 'PM'>('AM');
  const [newCategory, setNewCategory] = useState<ScheduleItem['category']>('study');

  useEffect(() => {
    if (userEmail) {
      localStorage.setItem(`success_${userEmail}_schedule`, JSON.stringify(schedule));
    }
  }, [schedule, userEmail]);

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (newActivity) {
      const item: ScheduleItem = {
        id: `sc_custom_${Date.now()}`,
        time: `${newTime} ${newTimeAmpm}`,
        activity: newActivity,
        category: newCategory,
        isCompleted: false
      };
      // Sort schedule by simplified time
      const updated = [...schedule, item].sort((a, b) => {
        const getMinutes = (timeStr: string) => {
          const [t, ampm] = timeStr.split(' ');
          let [h, m] = t.split(':').map(Number);
          if (ampm === 'PM' && h < 12) h += 12;
          if (ampm === 'AM' && h === 12) h = 0;
          return h * 60 + m;
        };
        return getMinutes(a.time) - getMinutes(b.time);
      });
      setSchedule(updated);
      setNewActivity('');
    }
  };

  const handleToggleComplete = (id: string) => {
    setSchedule(
      schedule.map((item) =>
        item.id === id ? { ...item, isCompleted: !item.isCompleted } : item
      )
    );
  };

  const handleDeleteItem = (id: string) => {
    setSchedule(schedule.filter((item) => item.id !== id));
  };

  const categoryColors: Record<ScheduleItem['category'], string> = {
    study: 'bg-indigo-50 border-indigo-200 text-indigo-700 dark:bg-indigo-950/30 dark:border-indigo-900/50 dark:text-indigo-400',
    prayer: 'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-950/30 dark:border-emerald-900/50 dark:text-emerald-400',
    break: 'bg-amber-50 border-amber-200 text-amber-700 dark:bg-amber-950/30 dark:border-amber-900/50 dark:text-amber-400',
    exercise: 'bg-teal-50 border-teal-200 text-teal-700 dark:bg-teal-950/30 dark:border-teal-900/50 dark:text-teal-400',
    sleep: 'bg-purple-50 border-purple-200 text-purple-700 dark:bg-purple-950/30 dark:border-purple-900/50 dark:text-purple-400',
    personal: 'bg-slate-50 border-slate-200 text-slate-700 dark:bg-slate-800/30 dark:border-slate-800/50 dark:text-slate-300',
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 md:p-6 border border-slate-100 dark:border-slate-800 shadow-sm">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left column: Add activity planner form */}
        <div className="lg:col-span-4 space-y-4">
          <div className="border-b border-slate-100 dark:border-slate-800/80 pb-3">
            <h4 className="text-base font-bold text-slate-900 dark:text-white">
              {lang === 'ar' ? '➕ حجز وتخطيط نشاط يومي' : '➕ Plan Daily Activity'}
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {lang === 'ar' ? 'املأ جدول أعمالك بدقة لتتفادى تشتيت الوقت واجعل دراستك منسّقة.' : 'Fill out your schedule to stay organized and prevent wasting hours.'}
            </p>
          </div>

          <form onSubmit={handleAddItem} className="space-y-3.5 text-xs sm:text-sm">
            <div>
              <label className="block text-xs text-slate-400 font-bold mb-1 text-right">
                {lang === 'ar' ? 'النشاط / المذاكرة:' : 'Activity details:'}
              </label>
              <input
                type="text"
                value={newActivity}
                onChange={(e) => setNewActivity(e.target.value)}
                placeholder={lang === 'ar' ? 'مثال: مراجعة الباب الثاني كيمياء وتسميع المعادلات' : 'e.g., Study Physics Chapter 2 equations'}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-slate-900 dark:text-white text-right font-medium"
                required
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-2">
                <label className="block text-xs text-slate-400 font-bold mb-1 text-right">
                  {lang === 'ar' ? 'الوقت:' : 'Time:'}
                </label>
                <input
                  type="text"
                  value={newTime}
                  onChange={(e) => setNewTime(e.target.value)}
                  placeholder="08:30"
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-center font-mono text-slate-900 dark:text-white"
                  required
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 font-bold mb-1 text-center">
                  AM/PM
                </label>
                <select
                  value={newTimeAmpm}
                  onChange={(e) => setNewTimeAmpm(e.target.value as any)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl px-2 py-2 text-center text-slate-900 dark:text-white"
                >
                  <option value="AM">AM</option>
                  <option value="PM">PM</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs text-slate-400 font-bold mb-1 text-right">
                {lang === 'ar' ? 'تصنيف النشاط الدراسية:' : 'Category:'}
              </label>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as any)}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-right text-slate-900 dark:text-white"
              >
                <option value="study">{lang === 'ar' ? 'مذاكرة ومراجعة 📚' : 'Study 📚'}</option>
                <option value="prayer">{lang === 'ar' ? 'صلاة وعبادة 🕌' : 'Prayer 🕌'}</option>
                <option value="break">{lang === 'ar' ? 'استراحة وتغذية ☕' : 'Break ☕'}</option>
                <option value="exercise">{lang === 'ar' ? 'رياضة ونشاط 🏃' : 'Exercise 🏃'}</option>
                <option value="sleep">{lang === 'ar' ? 'نوم مريح 🌙' : 'Sleep 🌙'}</option>
                <option value="personal">{lang === 'ar' ? 'نشاط شخصي 📝' : 'Personal 📝'}</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-md transition-all text-xs"
            >
              {lang === 'ar' ? 'إضافة إلى اليومية 🚀' : 'Add to Schedule 🚀'}
            </button>
            <button
              type="button"
              className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-300 font-bold rounded-xl transition-all text-xs flex items-center justify-center gap-2"
              onClick={() => alert(lang === 'ar' ? 'هذه الميزة متاحة فقط للمشتركين في باقة البريميوم!' : 'This feature is only available for Premium subscribers!')}
            >
              <Zap className="w-4 h-4" />
              {lang === 'ar' ? 'اقتراح ذكي (بريميوم) 🤖' : 'AI Suggest Plan (Premium) 🤖'}
            </button>
          </form>
        </div>

        {/* Right column: Interactive Hour-by-hour visual timeline */}
        <div className="lg:col-span-8 space-y-4">
          <div className="border-b border-slate-100 dark:border-slate-800/80 pb-3 flex justify-between items-center">
            <h4 className="text-base font-bold text-slate-900 dark:text-white">
              {lang === 'ar' ? '📅 خطة اليوم التفصيلية ساعة بساعة' : '📅 Hour-by-Hour Interactive Timeline'}
            </h4>
            <span className="text-xs text-slate-400 font-mono font-bold">
              {schedule.length} {lang === 'ar' ? 'أنشطة مجدولة' : 'planned items'}
            </span>
          </div>

          <div className="space-y-3 max-h-[480px] overflow-y-auto pr-2">
            {schedule.map((item) => (
              <div 
                key={item.id}
                className={`flex items-start justify-between p-3.5 rounded-2xl border transition-all ${
                  item.isCompleted 
                    ? 'bg-slate-50/50 border-slate-200/50 opacity-60 dark:bg-slate-800/20 dark:border-slate-800/50' 
                    : 'bg-white dark:bg-slate-800/30 border-slate-100 dark:border-slate-800 shadow-sm'
                }`}
              >
                <div className="flex items-start gap-3.5 flex-1">
                  
                  {/* Circular check button for schedule completion */}
                  <button
                    onClick={() => handleToggleComplete(item.id)}
                    className={`p-1 rounded-full border transition-all ${
                      item.isCompleted 
                        ? 'bg-emerald-500 border-emerald-500 text-white' 
                        : 'border-slate-300 dark:border-slate-700 hover:border-indigo-500 text-transparent'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5 fill-current" />
                  </button>

                  {/* Time block and content layout */}
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40 px-2 py-0.5 rounded-lg flex items-center gap-1">
                        <Clock className="w-3 h-3 text-indigo-500" />
                        <span>{item.time}</span>
                      </span>
                      <span className={`text-[9px] uppercase font-bold border px-1.5 py-0.5 rounded-full ${categoryColors[item.category]}`}>
                        {item.category}
                      </span>
                    </div>
                    
                    <p className={`text-slate-800 dark:text-slate-200 text-sm font-medium ${item.isCompleted ? 'line-through text-slate-400 dark:text-slate-500' : ''}`}>
                      {item.activity}
                    </p>
                  </div>

                </div>

                {/* Trash/delete action button */}
                <button
                  onClick={() => handleDeleteItem(item.id)}
                  className="p-1.5 text-slate-300 hover:text-red-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                  title={lang === 'ar' ? 'حذف' : 'Delete'}
                >
                  <Trash className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
