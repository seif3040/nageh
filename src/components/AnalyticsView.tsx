import { Subject, StudySession } from '../types';
import { Clock, CheckCircle2, Award, Zap, BarChart3, TrendingUp } from 'lucide-react';

interface AnalyticsViewProps {
  lang: 'ar' | 'en';
  subjects: Subject[];
  sessionsLog: StudySession[];
}

export default function AnalyticsView({ lang, subjects, sessionsLog }: AnalyticsViewProps) {
  
  // Stats calculations
  const totalStudyMinutes = sessionsLog.reduce((acc, s) => acc + s.durationMinutes, 0);
  const totalStudyHours = Math.round((totalStudyMinutes / 60) * 10) / 10;

  const totalPossibleLessons = subjects.reduce((acc, s) => acc + (s.chapters?.reduce((cAcc, c) => cAcc + (c.lessons?.length || 0), 0) || 0), 0);
  const totalCompletedLessons = subjects.reduce((acc, s) => acc + (s.chapters?.reduce((cAcc, c) => cAcc + (c.lessons?.filter(l => l.isCompleted).length || 0), 0) || 0), 0);
  
  const averageCompletionPercent = totalPossibleLessons ? Math.round((totalCompletedLessons / totalPossibleLessons) * 100) : 0;

  // Build hours per subject statistics for SVG chart
  const hoursPerSubject = subjects.map((sub) => {
    const subSessions = sessionsLog.filter((s) => s.subjectId === sub.id);
    const mins = subSessions.reduce((acc, s) => acc + s.durationMinutes, 0);
    const hrs = Math.round((mins / 60) * 10) / 10;
    return {
      titleAr: sub.titleAr,
      titleEn: sub.titleEn,
      hours: hrs,
    };
  });

  const maxHours = Math.max(...hoursPerSubject.map((h) => h.hours), 1);

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 md:p-6 border border-slate-100 dark:border-slate-800 shadow-sm space-y-8">
      
      {/* 1. Statistics Cards summary row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Total hours */}
        <div className="bg-slate-50 dark:bg-slate-800 p-4.5 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-center gap-3.5">
          <div className="p-3 bg-indigo-500 text-white rounded-xl shadow">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase">{lang === 'ar' ? 'إجمالي الساعات' : 'Total Study Hours'}</span>
            <p className="text-xl font-mono font-bold text-slate-900 dark:text-white mt-0.5">
              {totalStudyHours} <span className="text-xs font-normal text-slate-500">{lang === 'ar' ? 'ساعة' : 'hrs'}</span>
            </p>
          </div>
        </div>

        {/* Average completion */}
        <div className="bg-slate-50 dark:bg-slate-800 p-4.5 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-center gap-3.5">
          <div className="p-3 bg-emerald-500 text-white rounded-xl shadow">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase">{lang === 'ar' ? 'معدل إنجاز المنهج' : 'Syllabus Progress'}</span>
            <p className="text-xl font-mono font-bold text-slate-900 dark:text-white mt-0.5">
              {averageCompletionPercent}%
            </p>
          </div>
        </div>

        {/* Total Lessons completed */}
        <div className="bg-slate-50 dark:bg-slate-800 p-4.5 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-center gap-3.5">
          <div className="p-3 bg-amber-500 text-white rounded-xl shadow">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase">{lang === 'ar' ? 'الدروس المنتهية' : 'Completed Lessons'}</span>
            <p className="text-xl font-mono font-bold text-slate-900 dark:text-white mt-0.5">
              {totalCompletedLessons}/{totalPossibleLessons}
            </p>
          </div>
        </div>

        {/* Productivity score calculated from logged session quality */}
        <div className="bg-slate-50 dark:bg-slate-800 p-4.5 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-center gap-3.5">
          <div className="p-3 bg-rose-500 text-white rounded-xl shadow">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase">{lang === 'ar' ? 'مؤشر جودة التركيز' : 'Focus Quality Score'}</span>
            <p className="text-xl font-mono font-bold text-slate-900 dark:text-white mt-0.5">
              {sessionsLog.length 
                ? `${Math.round((sessionsLog.reduce((acc, s) => acc + s.quality, 0) / sessionsLog.length) * 20)}%`
                : '0%'}
            </p>
          </div>
        </div>

      </div>

      {/* 2. Visual Charts Row using High Quality CSS vectors */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Subject Hour distribution chart */}
        <div className="lg:col-span-8 bg-slate-50/50 dark:bg-slate-800/20 border border-slate-100 dark:border-slate-800/80 p-5 rounded-2xl space-y-4">
          <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
            <h4 className="text-sm font-bold text-slate-950 dark:text-white flex items-center gap-1.5">
              <BarChart3 className="w-4 h-4 text-indigo-500" />
              <span>{lang === 'ar' ? 'توزيع ساعات المذاكرة لكل مادة' : 'Study Hour Distribution by Subject'}</span>
            </h4>
            <span className="text-xs text-slate-400 font-mono">Max: {maxHours}h</span>
          </div>

          <div className="space-y-3.5">
            {hoursPerSubject.map((item, idx) => {
              const pct = Math.max(8, Math.round((item.hours / maxHours) * 100));
              return (
                <div key={idx} className="space-y-1">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">{item.hours}h</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                      {lang === 'ar' ? item.titleAr : item.titleEn}
                    </span>
                  </div>
                  <div className="w-full h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-full transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Quality indicator breakdown and summary */}
        <div className="lg:col-span-4 bg-slate-50/50 dark:bg-slate-800/20 border border-slate-100 dark:border-slate-800/80 p-5 rounded-2xl flex flex-col justify-between">
          <div>
            <h4 className="text-sm font-bold text-slate-950 dark:text-white flex items-center gap-1.5 border-b border-slate-100 dark:border-slate-800 pb-3 mb-4">
              <TrendingUp className="w-4 h-4 text-emerald-500" />
              <span>{lang === 'ar' ? 'التحليلات والمشورة الذكية' : 'Intelligent Performance Analytics'}</span>
            </h4>
            
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed text-right">
              {lang === 'ar'
                ? `معدل ساعات المذاكرة الحالي الخاص بك يبلغ ${totalStudyHours} ساعة. لمجاراة خطة المراجعة المثالية للثانوية العامة، يجب رفع المذاكرة اليومية إلى 5-7 ساعات مقسمة بالتساوي.`
                : `Your current cumulative study stands at ${totalStudyHours} hours. To keep pace with optimal Thanaweya Amma revision templates, aim for 5-7 daily hours structured using Focus modes.`}
            </p>
          </div>

          <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="font-mono font-bold text-emerald-500">
                {sessionsLog.filter(s => s.quality >= 4).length}
              </span>
              <span className="text-slate-500">{lang === 'ar' ? 'جلسات عالية الجودة (4-5 نجوم)' : 'High Quality Sessions (4-5★)'}</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="font-mono font-bold text-amber-500">
                {sessionsLog.filter(s => s.quality < 4).length}
              </span>
              <span className="text-slate-500">{lang === 'ar' ? 'جلسات تحتاج تحسين (1-3 نجوم)' : 'Sessions needing focus (1-3★)'}</span>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
