import React, { useState } from 'react';
import { Subject, Chapter, Lesson } from '../types';
import { BookOpen, CheckCircle, ChevronDown, ChevronUp, Plus, Star, Award, Clock, Sparkles } from 'lucide-react';

interface SmartPlannerProps {
  lang: 'ar' | 'en';
  subjects: Subject[];
  onToggleLessonComplete: (subjectId: string, chapterId: string, lessonId: string) => void;
  onToggleLessonRevised: (subjectId: string, chapterId: string, lessonId: string) => void;
  onChangeLessonConfidence: (subjectId: string, chapterId: string, lessonId: string, confidence: number) => void;
  onAddSubject: (subject: Subject) => void;
  onAddLesson: (subjectId: string, chapterId: string, titleAr: string, titleEn: string) => void;
}

export default function SmartPlanner({
  lang,
  subjects,
  onToggleLessonComplete,
  onToggleLessonRevised,
  onChangeLessonConfidence,
  onAddSubject,
  onAddLesson,
}: SmartPlannerProps) {
  const [activeSubjectId, setActiveSubjectId] = useState<string>(subjects[0]?.id || '');
  const [expandedChapterId, setExpandedChapterId] = useState<string | null>(null);

  // New Subject creation state
  const [showAddSubject, setShowAddSubject] = useState(false);
  const [newSubAr, setNewSubAr] = useState('');
  const [newSubEn, setNewSubEn] = useState('');
  const [newSubExam, setNewSubExam] = useState('2026-06-15');
  const [newSubMark, setNewSubMark] = useState(60);

  // New Lesson state
  const [newLessonAr, setNewLessonAr] = useState('');
  const [newLessonEn, setNewLessonEn] = useState('');
  const [addingLessonChapterId, setAddingLessonChapterId] = useState<string | null>(null);

  const activeSubject = subjects.find((s) => s.id === activeSubjectId) || subjects[0];

  const handleCreateSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (newSubAr && newSubEn) {
      const created: Subject = {
        id: newSubEn.toLowerCase().replace(/\s+/g, '_'),
        titleAr: newSubAr,
        titleEn: newSubEn,
        examDate: newSubExam,
        confidence: 3,
        totalMark: Number(newSubMark),
        chapters: [
          {
            id: `ch_custom_${Date.now()}`,
            titleAr: 'الفصل الأول التمهيدي',
            titleEn: 'Chapter 1 Overview',
            lessons: []
          }
        ]
      };
      onAddSubject(created);
      setActiveSubjectId(created.id);
      setNewSubAr('');
      setNewSubEn('');
      setShowAddSubject(false);
    }
  };

  const handleCreateLesson = (chapterId: string) => {
    if (newLessonAr && newLessonEn && activeSubject) {
      onAddLesson(activeSubject.id, chapterId, newLessonAr, newLessonEn);
      setNewLessonAr('');
      setNewLessonEn('');
      setAddingLessonChapterId(null);
    }
  };

  // Calculations for active subject
  const totalLessons = activeSubject?.chapters?.reduce((acc, c) => acc + (c.lessons?.length || 0), 0) || 0;
  const completedLessons = activeSubject?.chapters?.reduce((acc, c) => acc + (c.lessons?.filter(l => l.isCompleted).length || 0), 0) || 0;
  const progressPercent = totalLessons ? Math.round((completedLessons / totalLessons) * 100) : 0;

  const totalStudyHours = activeSubject?.chapters?.reduce((acc, c) => acc + (c.lessons?.reduce((hSum, l) => hSum + (l.studyHours || 0), 0) || 0), 0) || 0;

  // Revision suggestions logic
  const revisionSuggestions = subjects.flatMap(s => 
    s.chapters.flatMap(c => 
      c.lessons.filter(l => 
        l.isCompleted && 
        (l.confidence <= 2 || (l.lastRevisedAt && (Date.now() - new Date(l.lastRevisedAt).getTime() > 7 * 24 * 60 * 60 * 1000)))
      ).map(l => ({ subjectTitle: s.titleAr, chapterTitle: c.titleAr, lesson: l }))
    )
  ).slice(0, 5);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      
      {/* Subjects Sidebar Tabs */}
      <div className="lg:col-span-4 space-y-6">
        
        {/* Revision Scheduler Suggestions */}
        <div className="bg-emerald-50/50 dark:bg-emerald-950/20 p-5 rounded-3xl border border-emerald-100/50 dark:border-emerald-900/30 space-y-4">
          <h3 className="text-sm font-black text-emerald-900 dark:text-emerald-100 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-500" />
            <span>{lang === 'ar' ? 'جدول المراجعة الذكي 💡' : 'Smart Revision Scheduler 💡'}</span>
          </h3>
          <p className="text-[10px] text-emerald-600/70 dark:text-emerald-400 leading-relaxed">
            {lang === 'ar' 
              ? 'بناءً على مستوى ثقتك والوقت المنقضي، نقترح مراجعة هذه الدروس لضمان تثبيت المعلومة:'
              : 'Based on your confidence and time elapsed, we suggest reviewing these lessons:'}
          </p>
          <div className="space-y-2">
            {revisionSuggestions.length > 0 ? (
              revisionSuggestions.map((suggestion, idx) => (
                <div key={idx} className="p-2.5 bg-white dark:bg-slate-900 rounded-xl border border-emerald-100/50 dark:border-emerald-800/50 shadow-sm">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-black text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950 px-1.5 py-0.5 rounded">
                      {suggestion.subjectTitle}
                    </span>
                    <span className="text-[9px] text-slate-400 font-mono">
                      {suggestion.lesson.confidence <= 2 ? (lang === 'ar' ? 'ثقة منخفضة' : 'Low confidence') : (lang === 'ar' ? 'مر وقت طويل' : 'Time elapsed')}
                    </span>
                  </div>
                  <p className="text-[11px] font-bold text-slate-800 dark:text-slate-200 mt-1">
                    {suggestion.lesson.titleAr}
                  </p>
                  <p className="text-[9px] text-slate-500 mt-0.5">{suggestion.chapterTitle}</p>
                </div>
              ))
            ) : (
              <div className="text-[10px] text-slate-400 italic py-2 text-center">
                {lang === 'ar' ? 'أنت في المسار الصحيح! لا توجد اقتراحات حالياً.' : 'You are on track! No suggestions currently.'}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-indigo-500" />
            <span>{lang === 'ar' ? 'المقررات والمناهج' : 'Subjects & Syllabus'}</span>
          </h3>
          <button
            onClick={() => setShowAddSubject(!showAddSubject)}
            className="p-1.5 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950 dark:hover:bg-indigo-900 text-indigo-600 dark:text-indigo-400 rounded-lg transition-colors text-xs font-bold flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{lang === 'ar' ? 'مادة جديدة' : 'Add Subject'}</span>
          </button>
        </div>

        {/* Create Subject Modal/Form dropdown */}
        {showAddSubject && (
          <form onSubmit={handleCreateSubject} className="bg-slate-50 dark:bg-slate-800 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-3 text-sm animate-fade-in">
            <h4 className="font-bold text-slate-800 dark:text-slate-200">{lang === 'ar' ? 'إضافة مادة مخصصة جديدة' : 'Add Custom Subject'}</h4>
            <div className="space-y-2">
              <input
                type="text"
                placeholder={lang === 'ar' ? 'اسم المادة باللغة العربية' : 'Subject Name (Arabic)'}
                value={newSubAr}
                onChange={(e) => setNewSubAr(e.target.value)}
                className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-900 dark:text-white"
                required
              />
              <input
                type="text"
                placeholder={lang === 'ar' ? 'اسم المادة باللغة الإنجليزية' : 'Subject Name (English)'}
                value={newSubEn}
                onChange={(e) => setNewSubEn(e.target.value)}
                className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-900 dark:text-white"
                required
              />
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] text-slate-400 font-bold mb-1">{lang === 'ar' ? 'تاريخ الامتحان' : 'Exam Date'}</label>
                  <input
                    type="date"
                    value={newSubExam}
                    onChange={(e) => setNewSubExam(e.target.value)}
                    className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-2 py-1 text-xs text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 font-bold mb-1">{lang === 'ar' ? 'الدرجة الكلية' : 'Total Mark'}</label>
                  <input
                    type="number"
                    value={newSubMark}
                    onChange={(e) => setNewSubMark(Number(e.target.value))}
                    className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-2 py-1 text-xs text-slate-900 dark:text-white"
                  />
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddSubject(false)}
                className="px-3 py-1.5 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg text-xs"
              >
                {lang === 'ar' ? 'إلغاء' : 'Cancel'}
              </button>
              <button
                type="submit"
                className="px-3 py-1.5 bg-indigo-600 text-white rounded-lg text-xs font-bold"
              >
                {lang === 'ar' ? 'حفظ المادة' : 'Save Subject'}
              </button>
            </div>
          </form>
        )}

        {/* Subject cards selector tabs list */}
        <div className="space-y-2 max-h-[450px] overflow-y-auto pr-1">
          {subjects.map((sub) => {
            const subTotal = sub.chapters?.reduce((acc, c) => acc + (c.lessons?.length || 0), 0) || 0;
            const subCompleted = sub.chapters?.reduce((acc, c) => acc + (c.lessons?.filter(l => l.isCompleted).length || 0), 0) || 0;
            const subPercent = subTotal ? Math.round((subCompleted / subTotal) * 100) : 0;

            return (
              <button
                key={sub.id}
                onClick={() => {
                  setActiveSubjectId(sub.id);
                  setExpandedChapterId(null);
                }}
                className={`w-full text-right p-3.5 rounded-2xl border transition-all flex flex-col gap-2 ${
                  activeSubjectId === sub.id
                    ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-100 dark:shadow-none'
                    : 'bg-white dark:bg-slate-800 border-slate-100 dark:border-slate-800 hover:border-indigo-100 dark:hover:border-indigo-950 text-slate-800 dark:text-slate-200'
                }`}
              >
                <div className="flex items-start justify-between w-full">
                  <div>
                    <h4 className="font-bold text-sm leading-tight text-left">
                      {lang === 'ar' ? sub.titleAr : sub.titleEn}
                    </h4>
                    <span className={`text-[10px] uppercase font-mono mt-1 px-1.5 py-0.5 rounded-full ${
                      activeSubjectId === sub.id ? 'bg-indigo-700 text-indigo-100' : 'bg-slate-100 dark:bg-slate-900 text-slate-500'
                    }`}>
                      {sub.totalMark} {lang === 'ar' ? 'درجة' : 'Marks'}
                    </span>
                  </div>
                  
                  {/* Subject overall performance star badge */}
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`w-3.5 h-3.5 ${
                          star <= sub.confidence
                            ? (activeSubjectId === sub.id ? 'text-amber-300 fill-amber-300' : 'text-amber-500 fill-amber-500')
                            : (activeSubjectId === sub.id ? 'text-indigo-400' : 'text-slate-300 dark:text-slate-700')
                        }`}
                      />
                    ))}
                  </div>
                </div>

                {/* Progress Mini bar inside sidebar card */}
                <div className="w-full mt-1.5">
                  <div className="flex items-center justify-between text-[10px] mb-1 font-mono">
                    <span>{subPercent}%</span>
                    <span>{subCompleted}/{subTotal} {lang === 'ar' ? 'دروس متمّة' : 'Lessons'}</span>
                  </div>
                  <div className={`w-full h-1.5 rounded-full overflow-hidden ${
                    activeSubjectId === sub.id ? 'bg-indigo-700' : 'bg-slate-100 dark:bg-slate-900'
                  }`}>
                    <div
                      className={`h-full transition-all duration-500 ${
                        activeSubjectId === sub.id ? 'bg-white' : 'bg-indigo-500'
                      }`}
                      style={{ width: `${subPercent}%` }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>

      {/* Main Study Details list */}
      <div className="lg:col-span-8 bg-white dark:bg-slate-900 rounded-3xl p-5 md:p-6 border border-slate-100 dark:border-slate-800 shadow-sm">
        {activeSubject ? (
          <div className="space-y-6">
            
            {/* Subject Overview Header panel */}
            <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-100 dark:border-slate-800/80 pb-5 gap-4">
              <div>
                <span className="text-xs font-mono text-indigo-600 dark:text-indigo-400 uppercase tracking-widest font-semibold">
                  {lang === 'ar' ? 'مقرر مادة الثانوية العامة' : 'Thanaweya Syllabus overview'}
                </span>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
                  {lang === 'ar' ? activeSubject.titleAr : activeSubject.titleEn}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1">
                  <span>📅 {lang === 'ar' ? `تاريخ الامتحان: ${activeSubject.examDate}` : `Exam Date: ${activeSubject.examDate}`}</span>
                </p>
              </div>

              {/* High precision metrics for the active subject */}
              <div className="flex items-center gap-4 bg-slate-50 dark:bg-slate-800/40 p-3 rounded-2xl border border-slate-100 dark:border-slate-800/50">
                <div className="text-center px-2">
                  <p className="text-[10px] font-bold text-slate-400 uppercase">{lang === 'ar' ? 'الوقت المستهلك' : 'Study hours'}</p>
                  <p className="text-base font-bold text-indigo-600 dark:text-indigo-400 flex items-center gap-1 justify-center mt-0.5">
                    <Clock className="w-4 h-4 text-indigo-400" />
                    <span>{totalStudyHours}h</span>
                  </p>
                </div>
                <div className="w-px h-8 bg-slate-200 dark:bg-slate-700" />
                <div className="text-center px-2">
                  <p className="text-[10px] font-bold text-slate-400 uppercase">{lang === 'ar' ? 'التقدم الإجمالي' : 'Total Progress'}</p>
                  <p className="text-base font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1 justify-center mt-0.5">
                    <Award className="w-4 h-4 text-emerald-400" />
                    <span>{progressPercent}%</span>
                  </p>
                </div>
              </div>
            </div>

            {/* Syllabus Chapters List */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300">
                  {lang === 'ar' ? 'الأبواب والفصول الدراسية' : 'Syllabus Units & Chapters'}
                </h4>
              </div>

              {activeSubject.chapters?.length === 0 ? (
                <div className="text-center py-8 text-slate-400 italic text-sm">
                  {lang === 'ar' ? 'لا توجد فصول دراسية مضافة حالياً.' : 'No chapters created yet.'}
                </div>
              ) : (
                <div className="space-y-3">
                  {activeSubject.chapters?.map((chapter) => {
                    const isExpanded = expandedChapterId === chapter.id;
                    const chTotal = chapter.lessons?.length || 0;
                    const chCompleted = chapter.lessons?.filter(l => l.isCompleted).length || 0;
                    const chPercent = chTotal ? Math.round((chCompleted / chTotal) * 100) : 0;

                    return (
                      <div 
                        key={chapter.id} 
                        className="border border-slate-100 dark:border-slate-800 rounded-2xl overflow-hidden transition-all duration-200 bg-slate-50/50 dark:bg-slate-800/10"
                      >
                        {/* Chapter Card Header toggler */}
                        <div 
                          onClick={() => setExpandedChapterId(isExpanded ? null : chapter.id)}
                          className="flex items-center justify-between p-4 cursor-pointer hover:bg-slate-100/40 dark:hover:bg-slate-800/30 transition-colors"
                        >
                          <div className="flex items-center gap-3">
                            <div className="p-2 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-xl">
                              <BookOpen className="w-4 h-4" />
                            </div>
                            <div>
                              <h5 className="font-bold text-sm text-slate-900 dark:text-white">
                                {lang === 'ar' ? chapter.titleAr : chapter.titleEn}
                              </h5>
                              <p className="text-xs text-slate-500 mt-0.5">
                                {chCompleted}/{chTotal} {lang === 'ar' ? 'دروس ممتّة' : 'Lessons completed'} • {chPercent}%
                              </p>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-3">
                            {/* Chapter Progress mini circle */}
                            <div className="w-12 h-1 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden hidden md:block">
                              <div className="h-full bg-indigo-500" style={{ width: `${chPercent}%` }} />
                            </div>
                            {isExpanded ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                          </div>
                        </div>

                        {/* Lessons List container under chapter */}
                        {isExpanded && (
                          <div className="p-4 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 space-y-3 animate-fade-in text-xs md:text-sm">
                            
                            {chapter.lessons?.length === 0 ? (
                              <p className="text-slate-400 italic text-xs py-2 text-center">
                                {lang === 'ar' ? 'لا توجد دروس مضافة لهذا الفصل بعد.' : 'No lessons in this chapter yet.'}
                              </p>
                            ) : (
                              <div className="space-y-2.5">
                                {chapter.lessons.map((lesson) => (
                                  <div 
                                    key={lesson.id} 
                                    className="flex flex-col md:flex-row md:items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/30 border border-slate-100 dark:border-slate-800 gap-3 hover:border-indigo-100 dark:hover:border-indigo-950/50 transition-colors"
                                  >
                                    {/* Completion mark and title */}
                                    <div className="flex items-start gap-3 flex-1">
                                      <button 
                                        onClick={() => onToggleLessonComplete(activeSubject.id, chapter.id, lesson.id)}
                                        className={`p-1 rounded-full transition-colors flex-shrink-0 ${
                                          lesson.isCompleted 
                                            ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30' 
                                            : 'text-slate-300 dark:text-slate-700 hover:text-slate-400'
                                        }`}
                                      >
                                        <CheckCircle className="w-5 h-5 fill-current" />
                                      </button>
                                      <div>
                                        <p className={`font-bold text-slate-900 dark:text-white ${lesson.isCompleted ? 'line-through text-slate-400 dark:text-slate-500' : ''}`}>
                                          {lang === 'ar' ? lesson.titleAr : lesson.titleEn}
                                        </p>
                                        <div className="flex flex-wrap items-center gap-2 mt-1">
                                          <span className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 px-1.5 py-0.5 rounded-full font-mono">
                                            ⏱️ {lesson.studyHours || 0}h logged
                                          </span>
                                          {lesson.isRevised && (
                                            <span className="text-[10px] bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 px-1.5 py-0.5 rounded-full font-medium">
                                              ✨ {lang === 'ar' ? 'تمت مراجعته' : 'Revised'}
                                            </span>
                                          )}
                                        </div>
                                      </div>
                                    </div>

                                    {/* Interactive tools: Rate lesson confidence & revision status toggle */}
                                    <div className="flex items-center gap-4 justify-between md:justify-end">
                                      
                                      {/* Revision trigger */}
                                      <button
                                        onClick={() => onToggleLessonRevised(activeSubject.id, chapter.id, lesson.id)}
                                        className={`px-2.5 py-1 rounded-lg text-[10px] md:text-xs font-bold border transition-colors ${
                                          lesson.isRevised
                                            ? 'bg-indigo-600 border-indigo-600 text-white'
                                            : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-50'
                                        }`}
                                      >
                                        {lang === 'ar' ? 'طلب مراجعة' : 'Mark Reviewed'}
                                      </button>

                                      {/* Star rating picker */}
                                      <div className="flex flex-col items-end">
                                        <span className="text-[9px] text-slate-400 font-bold mb-1 uppercase">
                                          {lang === 'ar' ? 'مستوى الفهم:' : 'Understanding:'}
                                        </span>
                                        <div className="flex items-center gap-0.5">
                                          {[1, 2, 3, 4, 5].map((star) => (
                                            <button
                                              key={star}
                                              type="button"
                                              onClick={() => onChangeLessonConfidence(activeSubject.id, chapter.id, lesson.id, star)}
                                              className="p-0.5 focus:outline-none transition-transform active:scale-125"
                                            >
                                              <Star
                                                className={`w-4 h-4 ${
                                                  star <= lesson.confidence
                                                    ? 'text-amber-500 fill-amber-500'
                                                    : 'text-slate-300 dark:text-slate-700 hover:text-amber-400'
                                                }`}
                                              />
                                            </button>
                                          ))}
                                        </div>
                                      </div>

                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}

                            {/* Add lesson quick creation bar */}
                            <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80">
                              {addingLessonChapterId === chapter.id ? (
                                <div className="space-y-2 p-3 bg-slate-50 dark:bg-slate-800/20 rounded-xl border border-slate-200/50 dark:border-slate-800">
                                  <div className="grid grid-cols-2 gap-2">
                                    <input
                                      type="text"
                                      placeholder={lang === 'ar' ? 'عنوان الدرس بالعربية' : 'Lesson title (Arabic)'}
                                      value={newLessonAr}
                                      onChange={(e) => setNewLessonAr(e.target.value)}
                                      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 dark:text-white"
                                    />
                                    <input
                                      type="text"
                                      placeholder={lang === 'ar' ? 'عنوان الدرس بالإنجليزية' : 'Lesson title (English)'}
                                      value={newLessonEn}
                                      onChange={(e) => setNewLessonEn(e.target.value)}
                                      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 dark:text-white"
                                    />
                                  </div>
                                  <div className="flex justify-end gap-2 pt-1 text-xs">
                                    <button
                                      onClick={() => setAddingLessonChapterId(null)}
                                      className="px-2.5 py-1 bg-slate-200 dark:bg-slate-700 rounded-md text-slate-600 dark:text-slate-300"
                                    >
                                      {lang === 'ar' ? 'إلغاء' : 'Cancel'}
                                    </button>
                                    <button
                                      onClick={() => handleCreateLesson(chapter.id)}
                                      className="px-3 py-1 bg-indigo-600 text-white font-bold rounded-md"
                                    >
                                      {lang === 'ar' ? 'إضافة درس' : 'Add Lesson'}
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <button
                                  onClick={() => setAddingLessonChapterId(chapter.id)}
                                  className="w-full py-1.5 border border-dashed border-slate-200 dark:border-slate-800 hover:border-indigo-400 text-slate-400 hover:text-indigo-500 rounded-xl text-xs font-semibold flex items-center justify-center gap-1 transition-all"
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                  <span>{lang === 'ar' ? 'إضافة درس جديد للفصل' : 'Add new lesson to chapter'}</span>
                                </button>
                              )}
                            </div>

                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

          </div>
        ) : (
          <div className="text-center py-12 text-slate-400 italic">
            {lang === 'ar' ? 'يرجى تحميل المواد أو مراجعة شعبتك من الأعلى.' : 'Please load subjects or verify school section.'}
          </div>
        )}
      </div>

    </div>
  );
}
