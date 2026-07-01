import React, { useState } from 'react';
import { Task, Subject } from '../types';
import { Plus, Check, Trash, AlertTriangle, Calendar, ClipboardList } from 'lucide-react';

interface TaskManagementProps {
  lang: 'ar' | 'en';
  tasks: Task[];
  subjects: Subject[];
  onToggleTask: (id: string) => void;
  onAddTask: (task: Task) => void;
  onDeleteTask: (id: string) => void;
}

export default function TaskManagement({
  lang,
  tasks,
  subjects,
  onToggleTask,
  onAddTask,
  onDeleteTask,
}: TaskManagementProps) {
  const [newTitle, setNewTitle] = useState('');
  const [newPriority, setNewPriority] = useState<Task['priority']>('medium');
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('');
  const [newDueDate, setNewDueDate] = useState('2026-06-28');

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTitle) {
      const task: Task = {
        id: `task_${Date.now()}`,
        title: newTitle,
        priority: newPriority,
        subjectId: selectedSubjectId || undefined,
        isCompleted: false,
        dueDate: newDueDate
      };
      onAddTask(task);
      setNewTitle('');
    }
  };

  const priorityColors: Record<Task['priority'], string> = {
    high: 'text-red-600 bg-red-50 border-red-200 dark:bg-red-950/20 dark:border-red-900/40 dark:text-red-400',
    medium: 'text-amber-600 bg-amber-50 border-amber-200 dark:bg-amber-950/20 dark:border-amber-900/40 dark:text-amber-400',
    low: 'text-indigo-600 bg-indigo-50 border-indigo-200 dark:bg-indigo-950/20 dark:border-indigo-900/40 dark:text-indigo-400',
  };

  const priorityLabels = {
    ar: { high: 'هام جداً وجوهري 🔥', medium: 'متوسط الأهمية 📝', low: 'أولوية عادية ⚙️' },
    en: { high: 'Critical priority 🔥', medium: 'Medium priority 📝', low: 'Normal priority ⚙️' }
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 md:p-6 border border-slate-100 dark:border-slate-800 shadow-sm">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left column: Add quick task manager form */}
        <div className="lg:col-span-4 space-y-4">
          <div className="border-b border-slate-100 dark:border-slate-800/80 pb-3">
            <h4 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <ClipboardList className="w-5 h-5 text-indigo-500" />
              <span>{lang === 'ar' ? '📝 إضافة مهمة للمذاكرة أو المراجعة' : '📝 Add New Study Task'}</span>
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {lang === 'ar' ? 'حدد المهام الصغيرة وقسم مذاكرتك اليومية لتسهل السيطرة على المناهج الكبيرة.' : 'Define bite-sized tasks to prevent getting overwhelmed by huge high school syllabi.'}
            </p>
          </div>

          <form onSubmit={handleCreateTask} className="space-y-3.5 text-xs sm:text-sm">
            <div>
              <label className="block text-xs text-slate-400 font-bold mb-1 text-right">
                {lang === 'ar' ? 'ما الذي تود إنجازه؟' : 'What needs to be done?'}
              </label>
              <textarea
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder={lang === 'ar' ? 'مثال: حل النموذج التجريبي الأول لغة عربية لعام 2026' : 'e.g. Solve English revision mock exam paper 1'}
                className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-slate-100 text-right text-xs font-medium focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                rows={2}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs text-slate-400 font-bold mb-1 text-right">{lang === 'ar' ? 'الأولوية:' : 'Priority:'}</label>
                <select
                  value={newPriority}
                  onChange={(e) => setNewPriority(e.target.value as any)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl px-2 py-2 text-right text-slate-900 dark:text-white"
                >
                  <option value="high">{lang === 'ar' ? 'قصوى 🔥' : 'Critical'}</option>
                  <option value="medium">{lang === 'ar' ? 'متوسطة 📝' : 'Medium'}</option>
                  <option value="low">{lang === 'ar' ? 'منخفضة ⚙️' : 'Low'}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-400 font-bold mb-1 text-right">{lang === 'ar' ? 'اربط بمادة:' : 'Link Subject:'}</label>
                <select
                  value={selectedSubjectId}
                  onChange={(e) => setSelectedSubjectId(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl px-2 py-2 text-right text-slate-900 dark:text-white"
                >
                  <option value="">{lang === 'ar' ? 'عام / غير محدد' : 'General'}</option>
                  {subjects.map((sub) => (
                    <option key={sub.id} value={sub.id}>
                      {lang === 'ar' ? sub.titleAr : sub.titleEn}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs text-slate-400 font-bold mb-1 text-right">
                {lang === 'ar' ? 'الموعد النهائي للتسليم:' : 'Target Deadline:'}
              </label>
              <input
                type="date"
                value={newDueDate}
                onChange={(e) => setNewDueDate(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-center text-slate-900 dark:text-white font-mono"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-md transition-all text-xs"
            >
              {lang === 'ar' ? 'إضافة المهمة للجدول 🚀' : 'Add Task to Board 🚀'}
            </button>
          </form>
        </div>

        {/* Right column: Interactive lists grouping */}
        <div className="lg:col-span-8 space-y-4">
          <div className="border-b border-slate-100 dark:border-slate-800/80 pb-3 flex justify-between items-center">
            <h4 className="text-base font-bold text-slate-900 dark:text-white">
              {lang === 'ar' ? '📋 قائمة المهام النشطة والمعلقة' : '📋 Active Study Tasks Board'}
            </h4>
            <span className="text-xs text-slate-400 font-mono font-bold">
              {tasks.filter((t) => !t.isCompleted).length} {lang === 'ar' ? 'مهام معلقة' : 'pending tasks'}
            </span>
          </div>

          <div className="space-y-3 max-h-[480px] overflow-y-auto pr-2">
            {tasks.map((task) => {
              const sub = subjects.find((s) => s.id === task.subjectId);

              return (
                <div 
                  key={task.id}
                  className={`flex items-start justify-between p-3.5 rounded-2xl border transition-all ${
                    task.isCompleted 
                      ? 'bg-slate-50/50 border-slate-200/50 opacity-60 dark:bg-slate-800/20 dark:border-slate-800/50' 
                      : 'bg-white dark:bg-slate-800/30 border-slate-100 dark:border-slate-800 shadow-sm'
                  }`}
                >
                  <div className="flex items-start gap-3.5 flex-1">
                    
                    {/* Circle check trigger */}
                    <button
                      onClick={() => onToggleTask(task.id)}
                      className={`p-1.5 rounded-full border transition-all flex-shrink-0 ${
                        task.isCompleted 
                          ? 'bg-emerald-500 border-emerald-500 text-white' 
                          : 'border-slate-300 dark:border-slate-700 hover:border-indigo-500 text-transparent'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5 fill-current" />
                    </button>

                    {/* Task Content layout */}
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className={`text-[9px] uppercase font-bold border px-1.5 py-0.5 rounded-full ${priorityColors[task.priority]}`}>
                          {priorityLabels[lang][task.priority]}
                        </span>
                        
                        {sub && (
                          <span className="text-[9px] bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/30 px-1.5 py-0.5 rounded-full font-bold">
                            {lang === 'ar' ? sub.titleAr : sub.titleEn}
                          </span>
                        )}

                        <span className="text-[9px] text-slate-400 font-mono flex items-center gap-0.5">
                          <Calendar className="w-3 h-3 text-slate-400" />
                          <span>{task.dueDate}</span>
                        </span>
                      </div>

                      <p className={`text-slate-800 dark:text-slate-200 text-sm font-semibold text-right leading-relaxed ${task.isCompleted ? 'line-through text-slate-400 dark:text-slate-500' : ''}`}>
                        {task.title}
                      </p>
                    </div>

                  </div>

                  {/* Trash button */}
                  <button
                    onClick={() => onDeleteTask(task.id)}
                    className="p-1.5 text-slate-300 hover:text-red-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors flex-shrink-0"
                    title={lang === 'ar' ? 'حذف' : 'Delete'}
                  >
                    <Trash className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
}
