import { useState } from 'react';
import { Subject } from '../types';
import { Calendar, ShieldAlert, Zap, Clock, TrendingUp, AlertCircle, HelpCircle, Edit2, Check, X } from 'lucide-react';

interface ExamTrackerProps {
  lang: 'ar' | 'en';
  subjects: Subject[];
  onUpdateSubject: (sub: Subject) => void;
}

export default function ExamTracker({ lang, subjects, onUpdateSubject }: ExamTrackerProps) {
  const [availableStudyTime, setAvailableStudyTime] = useState<number>(6); // Default 6 hours available today
  const [editingExamDateId, setEditingExamDateId] = useState<string | null>(null);
  const [tempExamDate, setTempExamDate] = useState<string>('');

  // 1. Calculations: Countdown, Preparation Percentage
  const getDaysRemaining = (examDateStr: string) => {
    const examDate = new Date(examDateStr);
    const today = new Date('2026-06-27T00:00:00'); // Consistent baseline matching current local dates
    const diffTime = examDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getPrepStats = (sub: Subject) => {
    const totalLessons = sub.chapters?.reduce((acc, c) => acc + (c.lessons?.length || 0), 0) || 0;
    const completedLessons = sub.chapters?.reduce((acc, c) => acc + (c.lessons?.filter(l => l.isCompleted).length || 0), 0) || 0;
    const revisedLessons = sub.chapters?.reduce((acc, c) => acc + (c.lessons?.filter(l => l.isRevised).length || 0), 0) || 0;
    
    const completionPercent = totalLessons ? Math.round((completedLessons / totalLessons) * 100) : 0;
    const revisionPercent = totalLessons ? Math.round((revisedLessons / totalLessons) * 100) : 0;
    
    return {
      completionPercent,
      revisionPercent,
      totalLessons,
      completedLessons
    };
  };

  // 2. Weak Areas Detection (lessons with confidence < 3)
  const detectWeakAreas = () => {
    const weakList: { subjectAr: string; subjectEn: string; lessonAr: string; lessonEn: string; confidence: number }[] = [];
    
    subjects.forEach((sub) => {
      sub.chapters?.forEach((chap) => {
        chap.lessons?.forEach((les) => {
          if (les.confidence <= 2) {
            weakList.push({
              subjectAr: sub.titleAr,
              subjectEn: sub.titleEn,
              lessonAr: les.titleAr,
              lessonEn: les.titleEn,
              confidence: les.confidence
            });
          }
        });
      });
    });

    return weakList;
  };

  const weakAreas = detectWeakAreas();

  // 3. SPECIAL FEATURE: Third Secondary Success Mode Prioritization Algorithm
  // Priorities are calculated on:
  // - Exam Proximity (Days left): closer exam = higher weight (formula: max(1, 30 - days_left))
  // - User Performance/Confidence: lower confidence = higher weight (formula: 6 - confidence)
  // - Revision Completion: lower completion percentage = higher weight (formula: 100 - revision_percent)
  const calculatePriorities = () => {
    const priorityList = subjects.map((sub) => {
      const daysLeft = getDaysRemaining(sub.examDate);
      const { revisionPercent } = getPrepStats(sub);
      
      // Safe scores
      const proximityScore = daysLeft <= 0 ? 100 : Math.max(1, 40 - daysLeft) * 2; // high weight for upcoming exams
      const confidenceScore = (6 - sub.confidence) * 15; // lower confidence -> higher weight
      const revisionWeight = (100 - revisionPercent) * 0.5; // lower revision -> higher weight

      const totalPriorityWeight = proximityScore + confidenceScore + revisionWeight;

      return {
        subject: sub,
        weight: totalPriorityWeight,
        daysLeft,
        revisionPercent
      };
    });

    // Sort by weight descending
    const sorted = priorityList.sort((a, b) => b.weight - a.weight);

    // Distribute available study time proportionally based on weights
    const totalWeight = sorted.reduce((sum, item) => sum + item.weight, 0) || 1;
    const allocation = sorted.map((item) => {
      const share = item.weight / totalWeight;
      const allocatedHours = Math.round(share * availableStudyTime * 2) / 2; // round to nearest 0.5 hours
      return {
        ...item,
        allocatedHours: Math.max(0.5, allocatedHours) // guarantee at least 30 mins if prioritized
      };
    });

    return allocation;
  };

  const priorityAllocation = calculatePriorities();

  return (
    <div className="space-y-6">
      
      {/* 1. Exam countdown board grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {subjects.map((sub) => {
          const daysLeft = getDaysRemaining(sub.examDate);
          const { completionPercent, revisionPercent } = getPrepStats(sub);

          return (
            <div 
              key={sub.id} 
              className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 rounded-2xl shadow-sm relative overflow-hidden flex flex-col justify-between h-48 hover:shadow-md transition-shadow"
            >
              {/* Exam proximity top indicator badge */}
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white text-base">
                    {lang === 'ar' ? sub.titleAr : sub.titleEn}
                  </h4>
                  <span className="text-[10px] text-slate-400 block mt-0.5">
                    {lang === 'ar' ? 'الدرجة:' : 'Mark:'} {sub.totalMark}
                  </span>
                </div>
                
                <div className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                  daysLeft <= 3 
                    ? 'bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-400' 
                    : daysLeft <= 7 
                      ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400' 
                      : 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-400'
                }`}>
                  {daysLeft <= 0 
                    ? (lang === 'ar' ? 'اليوم!' : 'Today!') 
                    : `${daysLeft} ${lang === 'ar' ? 'يوم متبقي' : 'days left'}`}
                </div>
              </div>

              {/* Progress bars inside each subject tracker card */}
              <div className="space-y-2.5 mt-4">
                {/* Completion tracker */}
                <div>
                  <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1 font-mono">
                    <span>{lang === 'ar' ? 'المذاكرة الأولى' : 'First study completed'}</span>
                    <span>{completionPercent}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${completionPercent}%` }} />
                  </div>
                </div>

                {/* Revision tracker */}
                <div>
                  <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1 font-mono">
                    <span>{lang === 'ar' ? 'المراجعة النهائية' : 'Final revision status'}</span>
                    <span>{revisionPercent}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${revisionPercent}%` }} />
                  </div>
                </div>
              </div>

              {/* Countdown Calendar label */}
              <div className="text-[10px] text-slate-400 font-mono mt-3 flex items-center gap-1">
                <Calendar className="w-3 h-3 text-slate-400" />
                {editingExamDateId === sub.id ? (
                  <div className="flex items-center gap-1">
                    <input
                      type="date"
                      value={tempExamDate}
                      onChange={(e) => setTempExamDate(e.target.value)}
                      className="bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded px-1"
                    />
                    <button onClick={() => { onUpdateSubject({...sub, examDate: tempExamDate}); setEditingExamDateId(null); }} className="text-emerald-500"><Check className="w-3 h-3"/></button>
                    <button onClick={() => setEditingExamDateId(null)} className="text-red-500"><X className="w-3 h-3"/></button>
                  </div>
                ) : (
                  <>
                    <span>{lang === 'ar' ? `الامتحان: ${sub.examDate}` : `Exam: ${sub.examDate}`}</span>
                    <button onClick={() => { setEditingExamDateId(sub.id); setTempExamDate(sub.examDate); }} className="hover:text-indigo-500"><Edit2 className="w-3 h-3"/></button>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* 2. SPECIAL FEATURE: Third Secondary Success Mode Priority Engine */}
      <div className="bg-gradient-to-r from-indigo-900 to-slate-900 text-white rounded-3xl p-6 border border-slate-800 shadow-xl relative overflow-hidden">
        {/* Decorative corner flash */}
        <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/20 rounded-full blur-2xl" />
        
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4 border-b border-slate-800 pb-5">
          <div>
            <span className="text-xs font-mono text-indigo-400 tracking-wider font-bold uppercase flex items-center gap-1">
              <Zap className="w-4 h-4 text-indigo-400 animate-bounce" />
              <span>{lang === 'ar' ? 'وضع نجاح الصف الثالث الثانوي' : 'Third Secondary Success Engine'}</span>
            </span>
            <h3 className="text-xl md:text-2xl font-bold font-sans mt-1">
              {lang === 'ar' ? '🔥 المجدول التلقائي الذكي للمذاكرة' : '🔥 Smart Revision Allocator'}
            </h3>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              {lang === 'ar'
                ? 'يقوم النظام بتحليل تواريخ الامتحانات، نقاط قوتك وضعفك، ونسب مراجعاتك لجدولة ساعات المذاكرة اليومية آلياً.'
                : 'Automatically assigns study weightings and hours based on exam proximity, weak chapters, and revision progress.'}
            </p>
          </div>

          {/* Slider input for available hours */}
          <div className="bg-slate-950/60 p-3 rounded-2xl border border-slate-800 min-w-[200px] text-center">
            <label className="block text-xs text-slate-300 font-bold mb-1.5">
              {lang === 'ar' ? 'ساعاتك المتاحة للمذاكرة اليوم:' : 'Available Study Hours Today:'}
            </label>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min="2"
                max="16"
                step="1"
                value={availableStudyTime}
                onChange={(e) => setAvailableStudyTime(Number(e.target.value))}
                className="w-full accent-indigo-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
              />
              <span className="text-sm font-mono font-bold text-amber-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                {availableStudyTime}h
              </span>
            </div>
          </div>
        </div>

        {/* Priority breakdown listing */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          {/* Detailed prioritizations list */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">
              {lang === 'ar' ? 'أولوية المذاكرة المقترحة وجدول الوقت' : 'Subject Priority Rankings & Allocation'}
            </h4>
            
            <div className="space-y-2 max-h-[250px] overflow-y-auto pr-1">
              {priorityAllocation.map((item, index) => {
                const sub = item.subject;
                const progressPercent = Math.round(item.weight);

                return (
                  <div 
                    key={sub.id} 
                    className="flex items-center justify-between p-3 rounded-xl bg-slate-950/50 border border-slate-800 hover:border-indigo-500 transition-all text-xs"
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-5 h-5 flex items-center justify-center bg-indigo-500/20 text-indigo-300 rounded-full font-bold font-mono">
                        {index + 1}
                      </span>
                      <div>
                        <p className="font-bold text-slate-100">
                          {lang === 'ar' ? sub.titleAr : sub.titleEn}
                        </p>
                        <p className="text-[10px] text-slate-500 font-mono">
                          {lang === 'ar' ? 'أيام متبقية:' : 'Days left:'} {item.daysLeft} • {lang === 'ar' ? 'ثقة:' : 'Conf:'} {sub.confidence}/5
                        </p>
                      </div>
                    </div>

                    {/* Allocated hours suggestion badge */}
                    <div className="text-right">
                      <div className="inline-flex items-center gap-1 px-2.5 py-1 bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded-lg font-mono font-bold">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{item.allocatedHours}h</span>
                      </div>
                      <span className="block text-[8px] text-slate-500 mt-0.5 uppercase tracking-tighter">
                        {lang === 'ar' ? 'مستحسن وموصى به' : 'Recommended allocation'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quick recommendations graphic/dashboard */}
          <div className="bg-slate-950/30 border border-slate-800 p-4 rounded-2xl flex flex-col justify-between">
            <div>
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                {lang === 'ar' ? '📊 التقرير التحليلي للأولوية' : '📊 Priority Diagnosis Summary'}
              </h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                {lang === 'ar'
                  ? `بناءً على المعايير المحسوبة، المادة الأعلى أولوية هي "${priorityAllocation[0]?.subject?.titleAr || ''}" تليها "${priorityAllocation[1]?.subject?.titleAr || ''}". نوصي بشدة بالبدء في المذاكرة المبكرة لـ "${priorityAllocation[0]?.subject?.titleAr || ''}" لتعزيز ثقتك وحصد درجات أفضل.`
                  : `According to standard parameters, your primary emphasis today should be placed on "${priorityAllocation[0]?.subject?.titleEn || ''}" followed closely by "${priorityAllocation[1]?.subject?.titleEn || ''}". Start by tackling hard topics in these subjects to optimize results.`}
              </p>
            </div>

            {/* Quick alert indicator */}
            <div className="bg-amber-500/10 text-amber-300 border border-amber-500/20 p-3 rounded-xl flex items-start gap-2 text-[11px] mt-4">
              <AlertCircle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">{lang === 'ar' ? 'تذكير للنجاح' : 'Success Tip'}</p>
                <p className="text-slate-400 mt-0.5">
                  {lang === 'ar'
                    ? 'امتحانات الفيزياء والكيمياء والرياضيات البحتة تحتاج إلى حل يدوي مكثف. خصص وقتاً إضافياً للتطبيق العملي على أسئلة امتحانات السنوات السابقة.'
                    : 'Scientific and math subjects require extensive practice. Make sure you solve real high school exam papers from previous years.'}
                </p>
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* 3. WEAK AREAS DETECTION BOARD */}
      {weakAreas.length > 0 && (
        <div className="bg-red-50 dark:bg-red-950/10 border border-red-100 dark:border-red-900/30 p-5 rounded-3xl">
          <h4 className="text-sm font-bold text-red-700 dark:text-red-400 flex items-center gap-2 mb-3">
            <ShieldAlert className="w-4 h-4" />
            <span>{lang === 'ar' ? '🚨 كاشف مواطن الضعف (تحت خط الثقة)' : '🚨 Weak Spot Monitor (Low Confidence lessons)'}</span>
          </h4>
          <p className="text-xs text-red-600/80 dark:text-red-400/80 mb-4 leading-relaxed">
            {lang === 'ar'
              ? 'الدروس التالية مصنفة بمستوى فهم ضعيف (أقل من 3 نجوم). تداركها فوراً لرفع درجتك الإجمالية ومجموعك في الثانوية العامة:'
              : 'The following lessons are rated with lower confidence. Address them early to secure maximum marks on your exam sheet:'}
          </p>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {weakAreas.map((weak, i) => (
              <div 
                key={i} 
                className="bg-white dark:bg-slate-900/55 p-3 rounded-xl border border-red-200/50 dark:border-red-950/40 text-xs flex flex-col justify-between"
              >
                <div>
                  <span className="text-[9px] bg-red-100 dark:bg-red-950/80 text-red-700 dark:text-red-400 px-2 py-0.5 rounded-full font-bold">
                    {lang === 'ar' ? weak.subjectAr : weak.subjectEn}
                  </span>
                  <p className="font-bold text-slate-800 dark:text-slate-200 mt-1.5 leading-tight">
                    {lang === 'ar' ? weak.lessonAr : weak.lessonEn}
                  </p>
                </div>
                <div className="flex items-center gap-1 mt-2.5 text-[10px] text-slate-500 font-mono">
                  <span>{lang === 'ar' ? 'التقييم الحالي:' : 'Current state:'}</span>
                  <span className="text-amber-500 font-bold">★ {weak.confidence}/5</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}
