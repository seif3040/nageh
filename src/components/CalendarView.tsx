import React, { useState, useMemo } from 'react';
import { Subject, Task } from '../types';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Plus, Info } from 'lucide-react';

interface CalendarViewProps {
  lang: 'ar' | 'en';
  subjects: Subject[];
  tasks: Task[];
  onAddTask?: (date: string, title: string) => void;
}

export default function CalendarView({ lang, subjects, tasks, onAddTask }: CalendarViewProps) {
  // Use today's date for highlighting
  const today = new Date();
  const todayDateStr = today.toISOString().split('T')[0];

  const [currentYear, setCurrentYear] = useState(2026);
  const [currentMonth, setCurrentMonth] = useState(5); // June 2026

  const months = {
    ar: [
      'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
      'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
    ],
    en: [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ]
  };

  const daysOfWeek = {
    ar: ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'],
    en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  };

  const getMonthDetails = (year: number, month: number) => {
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    return { firstDay, daysInMonth };
  };

  const { firstDay, daysInMonth } = getMonthDetails(currentYear, currentMonth);

  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear((y) => y - 1);
    } else {
      setCurrentMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((y) => y + 1);
    } else {
      setCurrentMonth((m) => m + 1);
    }
  };

  const handleToday = () => {
    const d = new Date();
    setCurrentYear(d.getFullYear());
    setCurrentMonth(d.getMonth());
  };

  const getEventsForDay = (day: number) => {
    const formattedMonth = String(currentMonth + 1).padStart(2, '0');
    const formattedDay = String(day).padStart(2, '0');
    const targetDateStr = `${currentYear}-${formattedMonth}-${formattedDay}`;

    const dayExams = subjects.filter((s) => s.examDate === targetDateStr);
    const dayTasks = tasks.filter((t) => t.dueDate === targetDateStr);

    return { dayExams, dayTasks, dateStr: targetDateStr };
  };

  const [quickAddDate, setQuickAddDate] = useState<string | null>(null);
  const [quickAddTitle, setQuickAddTitle] = useState('');

  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (quickAddTitle && quickAddDate && onAddTask) {
      onAddTask(quickAddDate, quickAddTitle);
      setQuickAddTitle('');
      setQuickAddDate(null);
    }
  };

  const gridCells = useMemo(() => {
    const cells = [];
    
    // Previous month filler
    const prevMonthLastDate = new Date(currentYear, currentMonth, 0).getDate();
    for (let i = firstDay - 1; i >= 0; i--) {
      cells.push(
        <div 
          key={`prev-${i}`} 
          className="min-h-[120px] p-2 border-b border-r border-slate-100 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-900/20 text-slate-300 dark:text-slate-700 select-none"
        >
          <span className="text-xs font-medium">{prevMonthLastDate - i}</span>
        </div>
      );
    }

    // Current month days
    for (let day = 1; day <= daysInMonth; day++) {
      const { dayExams, dayTasks, dateStr } = getEventsForDay(day);
      const isToday = dateStr === todayDateStr;
      const isQuickAdding = quickAddDate === dateStr;
      
      const dayOfWeekIndex = (firstDay + day - 1) % 7;
      const isWeekend = dayOfWeekIndex === 5 || dayOfWeekIndex === 6; // Fri & Sat for MENA region

      cells.push(
        <div 
          key={`day-${day}`} 
          className={`min-h-[120px] p-2 border-b border-r border-slate-100 dark:border-slate-800 group relative flex flex-col gap-1 transition-colors hover:bg-slate-50/50 dark:hover:bg-slate-800/30 ${
            isWeekend ? 'bg-slate-50/40 dark:bg-slate-900/40' : 'bg-white dark:bg-slate-900'
          }`}
        >
          <div className="flex items-center justify-between mb-1">
            <span className={`text-[11px] font-bold w-6 h-6 flex items-center justify-center rounded-full transition-all ${
              isToday 
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200 dark:shadow-none scale-110 ring-2 ring-indigo-100 dark:ring-indigo-900' 
                : 'text-slate-500 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-slate-200'
            }`}>
              {day}
            </span>
            
            <button 
              onClick={() => setQuickAddDate(isQuickAdding ? null : dateStr)}
              className={`${isQuickAdding ? 'opacity-100 text-indigo-600' : 'opacity-0 group-hover:opacity-100 text-slate-400'} p-1 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 rounded transition-all`}
              title={lang === 'ar' ? 'إضافة مهمة' : 'Add Task'}
            >
              <Plus className={`w-3.5 h-3.5 transition-transform ${isQuickAdding ? 'rotate-45' : ''}`} />
            </button>
          </div>

          <div className="flex flex-col gap-1 flex-1 overflow-y-auto scrollbar-none">
            {isQuickAdding && (
              <form onSubmit={handleQuickAdd} className="mb-1">
                <input
                  autoFocus
                  value={quickAddTitle}
                  onChange={(e) => setQuickAddTitle(e.target.value)}
                  onBlur={() => !quickAddTitle && setQuickAddDate(null)}
                  placeholder={lang === 'ar' ? 'مهمة جديدة...' : 'New task...'}
                  className="w-full text-[10px] bg-white dark:bg-slate-800 border border-indigo-300 dark:border-indigo-500 rounded px-1 py-0.5 outline-none ring-1 ring-indigo-200 dark:ring-indigo-900 shadow-sm"
                />
              </form>
            )}

            {dayExams.map((exam) => (
              <div 
                key={exam.id} 
                className="text-[10px] leading-tight font-semibold bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-400 px-1.5 py-0.5 rounded-sm border border-red-100 dark:border-red-900/50 truncate cursor-pointer hover:brightness-95 transition-all"
                title={lang === 'ar' ? `امتحان ${exam.titleAr}` : `${exam.titleEn} Exam`}
              >
                📝 {lang === 'ar' ? exam.titleAr : exam.titleEn}
              </div>
            ))}

            {dayTasks.map((task) => (
              <div 
                key={task.id} 
                className={`text-[10px] leading-tight font-medium px-1.5 py-0.5 rounded-sm border truncate cursor-pointer hover:brightness-95 transition-all ${
                  task.isCompleted
                    ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 border-emerald-100 dark:border-emerald-900/50 line-through'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
                title={task.title}
              >
                {task.title}
              </div>
            ))}
          </div>
        </div>
      );
    }

    // Next month filler
    const totalCells = cells.length;
    const remainingCells = 42 - totalCells; // 6 rows of 7 days
    for (let i = 1; i <= remainingCells; i++) {
      cells.push(
        <div 
          key={`next-${i}`} 
          className="min-h-[100px] p-2 border-b border-r border-slate-100 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-900/20 text-slate-300 dark:text-slate-700 select-none"
        >
          <span className="text-xs font-medium">{i}</span>
        </div>
      );
    }

    return cells;
  }, [currentYear, currentMonth, subjects, tasks, lang, todayDateStr, onAddTask]);

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden flex flex-col">
      
      {/* Notion-style Header */}
      <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <span className="bg-indigo-50 dark:bg-indigo-950 p-1.5 rounded-lg text-indigo-600 dark:text-indigo-400">
              <CalendarIcon className="w-5 h-5" />
            </span>
            {months[lang][currentMonth]} {currentYear}
          </h2>
          
          <div className="flex items-center gap-1 bg-slate-50 dark:bg-slate-800 p-1 rounded-lg border border-slate-200 dark:border-slate-700">
            <button
              onClick={handlePrevMonth}
              className="p-1 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-white dark:hover:bg-slate-700 rounded transition-all"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={handleToday}
              className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-500 hover:text-indigo-600 transition-colors"
            >
              {lang === 'ar' ? 'اليوم' : 'Today'}
            </button>
            <button
              onClick={handleNextMonth}
              className="p-1 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-white dark:hover:bg-slate-700 rounded transition-all"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-400">
          <Info className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">
            {lang === 'ar' ? 'اضغط على أي يوم لإضافة مهام' : 'Click on any day to add tasks'}
          </span>
        </div>
      </div>

      {/* Week Day Labels */}
      <div className="grid grid-cols-7 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
        {daysOfWeek[lang].map((day) => (
          <div key={day} className="py-2 text-center text-[10px] font-bold text-slate-400 uppercase tracking-widest border-r border-slate-100 dark:border-slate-800 last:border-r-0">
            {day}
          </div>
        ))}
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-7 border-l border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900">
        {gridCells}
      </div>

      {/* Legend & Info */}
      <div className="p-4 bg-slate-50/50 dark:bg-slate-900/50 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-6">
        <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
          <span className="w-3 h-3 bg-red-100 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-sm" />
          <span>{lang === 'ar' ? 'امتحان نهائي' : 'Final Exam'}</span>
        </div>
        <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
          <span className="w-3 h-3 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-sm" />
          <span>{lang === 'ar' ? 'مهمة مضافة' : 'Planned Task'}</span>
        </div>
        <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
          <span className="w-3 h-3 bg-emerald-100 dark:bg-emerald-900/30 border border-emerald-200 dark:border-emerald-800 rounded-sm" />
          <span>{lang === 'ar' ? 'مكتمل' : 'Completed'}</span>
        </div>
      </div>

    </div>
  );
}

