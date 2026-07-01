import { useState } from 'react';
import { Habit } from '../types';
import { Check, Flame, Award, HelpCircle, Heart, Moon, Compass, Waves } from 'lucide-react';

interface HabitTrackerProps {
  lang: 'ar' | 'en';
  habits: Habit[];
  onToggleHabit: (id: string) => void;
  onAddHabit: (nameAr: string, nameEn: string, icon: string, category: 'prayer' | 'lifestyle' | 'study') => void;
}

export default function HabitTracker({ lang, habits, onToggleHabit, onAddHabit }: HabitTrackerProps) {
  const todayStr = '2026-06-27'; // baseline target date matching current local timestamps
  const [newHabitNameAr, setNewHabitNameAr] = useState('');
  const [newHabitNameEn, setNewHabitNameEn] = useState('');
  const [newHabitIcon, setNewHabitIcon] = useState('✨');
  const [newHabitCategory, setNewHabitCategory] = useState<'prayer' | 'lifestyle' | 'study'>('lifestyle');

  const prayers = habits.filter((h) => h.category === 'prayer');
  const lifestyle = habits.filter((h) => h.category === 'lifestyle');

  const getCompletedTodayCount = (list: Habit[]) => {
    return list.filter((h) => h.completedDays.includes(todayStr)).length;
  };

  const isCompletedToday = (h: Habit) => h.completedDays.includes(todayStr);

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 md:p-6 border border-slate-100 dark:border-slate-800 shadow-sm space-y-8">
      
      {/* 1. Islamic Prayer Tracking Indicator - Essential for student peacefulness & consistency */}
      <div className="space-y-4">
        <div className="border-b border-slate-100 dark:border-slate-800/80 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <span className="text-xs font-mono text-emerald-600 dark:text-emerald-400 font-bold uppercase tracking-widest">
              {lang === 'ar' ? '🕌 الالتزام بالصلوات الخمس اليومية' : '🕌 Daily 5 Prayers Consistency Tracker'}
            </span>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">
              {lang === 'ar' ? 'حافظ على صلواتك الخمس لتنال التيسير والتوفيق والهدوء النفسي' : 'Protect your 5 daily prayers for mental peace, tranquility and focus'}
            </h3>
          </div>
          <div className="bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/30 px-3.5 py-1.5 rounded-2xl text-xs font-bold font-mono text-center">
            {lang === 'ar' ? 'الصلوات المكتملة اليوم:' : 'Completed Today:'} {getCompletedTodayCount(prayers)}/5
          </div>
        </div>

        {/* Five prayers grid layout row */}
        <div className="grid grid-cols-5 gap-2 sm:gap-4 text-center">
          {prayers.map((prayer) => {
            const done = isCompletedToday(prayer);
            return (
              <button
                key={prayer.id}
                onClick={() => onToggleHabit(prayer.id)}
                className={`p-3 rounded-2xl border transition-all flex flex-col items-center justify-center gap-2 ${
                  done
                    ? 'bg-emerald-600 border-emerald-600 text-white shadow-md shadow-emerald-50 dark:shadow-none scale-105'
                    : 'bg-slate-50 dark:bg-slate-800/30 border-slate-100 dark:border-slate-800 hover:border-emerald-200 dark:hover:border-emerald-950 text-slate-800 dark:text-slate-200'
                }`}
              >
                <span className="text-xl sm:text-2xl">{prayer.icon}</span>
                <p className="text-xs font-bold truncate max-w-full">
                  {lang === 'ar' ? prayer.nameAr : prayer.nameEn}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Core Lifestyle & Custom Habits list */}
      <div className="space-y-4">
        <div className="border-b border-slate-100 dark:border-slate-800/80 pb-3 flex justify-between items-center">
          <div>
            <span className="text-xs font-mono text-indigo-600 dark:text-indigo-400 font-bold uppercase tracking-widest">
              {lang === 'ar' ? '🏃 العادات اليومية والصحة البدنية' : '🏃 Healthy Habits & Lifestyle Tracker'}
            </span>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">
              {lang === 'ar' ? 'بناء عادات يومية سليمة يغذي قدراتك الذهنية' : 'Build strong daily habits to feed your mental and cognitive powers'}
            </h3>
          </div>
          <span className="text-xs text-slate-400 font-mono font-bold">
            {getCompletedTodayCount(lifestyle)}/{lifestyle.length} {lang === 'ar' ? 'منتهية' : 'completed'}
          </span>
        </div>

        {/* Lifestyle list grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {lifestyle.map((habit) => {
            const done = isCompletedToday(habit);
            return (
              <div 
                key={habit.id}
                className={`p-4 rounded-2xl border transition-all flex flex-col justify-between h-36 ${
                  done
                    ? 'bg-indigo-50 border-indigo-200 dark:bg-indigo-950/20 dark:border-indigo-900/50 text-slate-900 dark:text-white'
                    : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 text-slate-800 dark:text-slate-200'
                }`}
              >
                <div className="flex justify-between items-start">
                  <span className="text-2xl p-2 bg-slate-50 dark:bg-slate-800 rounded-xl">
                    {habit.icon}
                  </span>
                  
                  {/* Circular action button */}
                  <button
                    onClick={() => onToggleHabit(habit.id)}
                    className={`p-1 rounded-full border transition-all ${
                      done
                        ? 'bg-indigo-600 border-indigo-600 text-white'
                        : 'border-slate-300 dark:border-slate-700 hover:border-indigo-500 text-transparent'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5 fill-current" />
                  </button>
                </div>

                <div className="mt-2.5">
                  <p className="font-bold text-sm leading-tight text-slate-900 dark:text-white">
                    {lang === 'ar' ? habit.nameAr : habit.nameEn}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Habits motivation card */}
      <div className="bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/50 p-5 rounded-2xl space-y-4">
        <h4 className="text-sm font-bold text-slate-900 dark:text-white">
          {lang === 'ar' ? '➕ إضافة عادة جديدة' : '➕ Add New Habit'}
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <input
            placeholder={lang === 'ar' ? 'اسم العادة (عربي)' : 'Habit Name (AR)'}
            value={newHabitNameAr}
            onChange={(e) => setNewHabitNameAr(e.target.value)}
            className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
          />
          <input
            placeholder={lang === 'ar' ? 'اسم العادة (إنجليزي)' : 'Habit Name (EN)'}
            value={newHabitNameEn}
            onChange={(e) => setNewHabitNameEn(e.target.value)}
            className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
          />
          <input
            placeholder="Icon (e.g. ✨)"
            value={newHabitIcon}
            onChange={(e) => setNewHabitIcon(e.target.value)}
            className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
          />
          <select
            value={newHabitCategory}
            onChange={(e) => setNewHabitCategory(e.target.value as 'prayer' | 'lifestyle' | 'study')}
            className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
          >
            <option value="lifestyle">{lang === 'ar' ? 'عادات يومية' : 'Lifestyle'}</option>
            <option value="study">{lang === 'ar' ? 'دراسة' : 'Study'}</option>
            <option value="prayer">{lang === 'ar' ? 'صلاة' : 'Prayer'}</option>
          </select>
        </div>
        <button
          onClick={() => {
            if (newHabitNameAr && newHabitNameEn) {
              onAddHabit(newHabitNameAr, newHabitNameEn, newHabitIcon, newHabitCategory);
              setNewHabitNameAr('');
              setNewHabitNameEn('');
            }
          }}
          className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-sm transition-all"
        >
          {lang === 'ar' ? 'إضافة العادة' : 'Add Habit'}
        </button>
      </div>

      <div className="bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/50 p-4 rounded-2xl flex items-start gap-3.5 text-xs">
        <div className="p-2 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 rounded-xl">
          <Heart className="w-5 h-5" />
        </div>
        <div>
          <p className="font-bold text-slate-950 dark:text-white">{lang === 'ar' ? 'عقل سليم في جسم سليم!' : 'Sound mind in a healthy body!'}</p>
          <p className="text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
            {lang === 'ar'
              ? 'صحة الجسم والنوم المريح (7-8 ساعات) ليلاً من أهم مقومات الاستيعاب العالي. شرب المياه بشكل مستمر وتفادي التصفح العشوائي للهاتف يضمن توازن هرمون الدوبامين لتركيز عميق.'
              : 'Hydrating, sleeping early, and avoiding doomscrolling keeps your brain fresh. Consistency in small daily habits accumulates huge results over time.'}
          </p>
        </div>
      </div>

    </div>
  );
}
