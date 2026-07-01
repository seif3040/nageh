import React, { useState, useEffect } from 'react';
import { Subject } from '../types';
import { Sparkles, Brain, Clock, Award, CheckCircle, XCircle, ChevronLeft, ChevronRight, Play, AlertCircle, RefreshCw } from 'lucide-react';

interface ExamSimulatorProps {
  lang: 'ar' | 'en';
  isPremium: boolean;
  onOpenCheckout: () => void;
  subjects: Subject[];
}

interface Question {
  id: number;
  text: string;
  options: string[];
  correctIdx: number;
  explanation: string;
}

const SAMPLE_EXAMS: Record<string, { title: string; duration: number; questions: Question[] }> = {
  physics: {
    title: 'امتحان الفيزياء الشامل لمحاكاة اللجنة الدراسية ⚡',
    duration: 15, // 15 minutes for mock
    questions: [
      {
        id: 1,
        text: 'في دائرة أوم المغلقة، إذا زادت المقاومة الخارجية للضعف، فإن فرق الجهد بين قطبي العمود الكهربي:',
        options: [
          'يقل للشرط الكلي',
          'يزداد مقترباً من القوة الدافعة الكهربية (VB)',
          'ينعدم تماماً',
          'يظل ثابتاً دون تغيير'
        ],
        correctIdx: 1,
        explanation: 'من العلاقة V = VB - I * r، عندما تزداد المقاومة الخارجية، يقل التيار الكلي (I)، مما يقلل المقدار المطروح (I * r)، بالتالي يزداد فرق الجهد V ويقترب من قيمة VB.'
      },
      {
        id: 2,
        text: 'مقاومتان متماثلتان وصلتا على التوالي فكانت المقاومة المكافئة لهما 20 أوم، فإذا وصلتا على التوازي تكون المقاومة المكافئة:',
        options: [
          '5 أوم',
          '10 أوم',
          '2.5 أوم',
          '40 أوم'
        ],
        correctIdx: 0,
        explanation: 'على التوالي المكافئة = R + R = 2R = 20، بالتالي المقاومة الواحدة R = 10 أوم. عند توصيلهما على التوازي، تكون المكافئة = R/2 = 10/2 = 5 أوم.'
      },
      {
        id: 3,
        text: 'ظاهرة انبعاث الإلكترونات من أسطح المعادن عند سقوط ضوء ذو تردد مناسب عليها تسمى:',
        options: [
          'ظاهرة كومتون',
          'الظاهرة الكهروضوئية',
          'الإشعاع الحراري الصادر من الجسم الأسود',
          'انبعاث الطيف الخطي المستمر'
        ],
        correctIdx: 1,
        explanation: 'الظاهرة الكهروضوئية (Photoelectric Effect) هي انبعاث الإلكترونات من الأسطح المعدنية نتيجة سقوط فوتونات ضوئية ذات طاقة وتردد أعلى من التردد الحرج للمعدن.'
      }
    ]
  },
  arabic: {
    title: 'امتحان اللغة العربية الشامل - النحو والبلاغة 📖',
    duration: 15,
    questions: [
      {
        id: 1,
        text: 'ما إعراب كلمة "مخلصين" في الجملة التالية: "عاش الطلاب في الثانوية العامة مخلصين لوطنهم" ؟',
        options: [
          'مفعول به منصوب وعلامة نصبه الياء',
          'حال منصوب وعلامة نصبه الياء',
          'تمييز منصوب وعلامة نصبه الفتحة',
          'مبتدأ مؤخر مرفوع'
        ],
        correctIdx: 1,
        explanation: 'كلمة "مخلصين" تبين هيئة الفاعل (الطلاب) عند حدوث الفعل (عاش)، بالتالي تعرب حالاً منصوبة وعلامة نصبها الياء لأنها جمع مذكر سالم.'
      },
      {
        id: 2,
        text: 'نوع الاستثناء في الجملة: "ما نجح من الطلاب إلا المتفوقُ" هو:',
        options: [
          'تام مثبت',
          'تام منفي',
          'ناقص منفي (مفرغ)',
          'منقطع مثبت'
        ],
        correctIdx: 2,
        explanation: 'بما أن المستثنى منه مجرور بـ "من" وحرف النفي موجود، فالكلام يعتبر ناقص منفي (مفرغ)، ويعرب ما بعد "إلا" حسب موقعه في الجملة فاعل (نجح المتفوقُ).'
      }
    ]
  }
};

export default function ExamSimulator({ lang, isPremium, onOpenCheckout, subjects }: ExamSimulatorProps) {
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null);
  const [simulatorMode, setSimulatorMode] = useState<'exam' | 'quiz'>('exam');
  const [examStarted, setExamStarted] = useState(false);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<number, number>>({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [examFinished, setExamFinished] = useState(false);
  const [score, setScore] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiExplanations, setAiExplanations] = useState<Record<number, string>>({});
  const [explainingId, setExplainingId] = useState<number | null>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsGenerating(true);
    const reader = new FileReader();
    reader.onload = async (event) => {
      const base64Data = event.target?.result as string;
      try {
        const response = await fetch('/api/exam/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ file: base64Data.split(',')[1], mimeType: file.type })
        });
        const data = await response.json();
        if (data.questions) {
            setQuestions(data.questions);
            setSelectedSubject('generated');
            setCurrentIdx(0);
            setUserAnswers({});
            setTimeLeft(simulatorMode === 'exam' ? 15 * 60 : 0);
            setExamStarted(true);
            setExamFinished(false);
            setAiExplanations({});
        } else {
            alert('فشل توليد الأسئلة.');
        }
      } catch (err) {
          console.error(err);
          alert('حدث خطأ أثناء الاتصال بالخادم.');
      } finally {
        setIsGenerating(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const startExam = (subject: string, mode: 'exam' | 'quiz') => {
    const exam = SAMPLE_EXAMS[subject];
    setSelectedSubject(subject);
    setSimulatorMode(mode);
    setQuestions(exam.questions);
    setCurrentIdx(0);
    setUserAnswers({});
    setTimeLeft(mode === 'exam' ? exam.duration * 60 : 0);
    setExamStarted(true);
    setExamFinished(false);
    setAiExplanations({});
    setExplainingId(null);
  };

  const handleExplainWithAI = async (q: Question, userAnsIdx: number | undefined) => {
    setExplainingId(q.id);
    try {
      const response = await fetch('/api/exam/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: q.text,
          userAnswer: userAnsIdx !== undefined ? q.options[userAnsIdx] : 'لم يُجب',
          correctAnswer: q.options[q.correctIdx],
          options: q.options
        })
      });
      const data = await response.json();
      setAiExplanations({
        ...aiExplanations,
        [q.id]: data.explanation
      });
    } catch (err) {
      console.error(err);
      setAiExplanations({
        ...aiExplanations,
        [q.id]: 'عذراً، فشل الاتصال بمدرب الذكاء الاصطناعي.'
      });
    } finally {
      setExplainingId(null);
    }
  };

  // Countdown timer logic
  useEffect(() => {
    if (examStarted && timeLeft > 0 && !examFinished && simulatorMode === 'exam') {
      const timer = setTimeout(() => {
        setTimeLeft(timeLeft - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (examStarted && timeLeft === 0 && !examFinished && simulatorMode === 'exam') {
      finishExam();
    }
  }, [examStarted, timeLeft, examFinished, simulatorMode]);

  const handleSelectOption = (optIdx: number) => {
    setUserAnswers({
      ...userAnswers,
      [currentIdx]: optIdx
    });
  };

  const nextQuestion = () => {
    if (currentIdx < questions.length - 1) {
      setCurrentIdx(currentIdx + 1);
    }
  };

  const prevQuestion = () => {
    if (currentIdx > 0) {
      setCurrentIdx(currentIdx - 1);
    }
  };

  const finishExam = () => {
    let calculatedScore = 0;
    questions.forEach((q, idx) => {
      if (userAnswers[idx] === q.correctIdx) {
        calculatedScore += 1;
      }
    });
    setScore(calculatedScore);
    setExamFinished(true);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  // Lock screen wrapper for regular students
  if (!isPremium) {
    return (
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/50 dark:border-slate-800 shadow-sm text-center relative overflow-hidden dir-rtl">
        {/* Background grid visual overlay */}
        <div className="absolute top-0 left-0 w-full h-full bg-grid-pattern opacity-5 pointer-events-none" />

        <div className="max-w-md mx-auto py-10 space-y-6 relative z-10 text-right">
          <div className="flex justify-center text-center">
            <div className="p-4 bg-amber-50 dark:bg-amber-950/40 text-amber-500 rounded-3xl inline-block shadow-md">
              <Award className="w-10 h-10 animate-pulse" />
            </div>
          </div>

          <div className="text-center space-y-2">
            <h3 className="text-xl font-black text-slate-900 dark:text-white">
              {lang === 'ar' ? 'بوابة محاكاة الامتحانات الشاملة 👑' : 'Mock Exam Simulator 👑'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              {lang === 'ar' 
                ? 'ميزة بريميوم حصرية! تدرب على حل نماذج امتحانات شاملة بنظام بابل شيت واللجنة الدراسية بالعداد الزمني للحصول على الثقة الكافية قبل الامتحانات الرسمية.'
                : 'Premium Feature! Take full simulated high school exams under official timed school guidelines with instant answers and performance explanations.'}
            </p>
          </div>

          {/* Egyptian visual locked card items */}
          <div className="grid grid-cols-3 gap-2 text-center py-2">
            <div className="p-3 bg-slate-50 dark:bg-slate-950/40 rounded-xl border border-slate-100 dark:border-slate-800">
              <Clock className="w-5 h-5 text-indigo-500 mx-auto mb-1" />
              <p className="text-[10px] font-bold text-slate-700 dark:text-slate-300">عداد زمني حقيقي</p>
            </div>
            <div className="p-3 bg-slate-50 dark:bg-slate-950/40 rounded-xl border border-slate-100 dark:border-slate-800">
              <Brain className="w-5 h-5 text-emerald-500 mx-auto mb-1" />
              <p className="text-[10px] font-bold text-slate-700 dark:text-slate-300">تفسير الإجابات</p>
            </div>
            <div className="p-3 bg-slate-50 dark:bg-slate-950/40 rounded-xl border border-slate-100 dark:border-slate-800">
              <Sparkles className="w-5 h-5 text-amber-500 mx-auto mb-1" />
              <p className="text-[10px] font-bold text-slate-700 dark:text-slate-300">درجات فورية</p>
            </div>
          </div>

          <div className="pt-4 flex gap-3">
            <button
              onClick={onOpenCheckout}
              className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs sm:text-sm font-bold transition-all shadow-lg shadow-indigo-600/10 flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>{lang === 'ar' ? 'ترقية وتفعيل بريميوم الآن' : 'Upgrade to Premium Now'}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Active exam view
  if (examStarted) {
    const currentQuestion = questions[currentIdx];
    const isAnswered = userAnswers[currentIdx] !== undefined;

    return (
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 md:p-6 border border-slate-200/50 dark:border-slate-800 text-right dir-rtl space-y-6">
        
        {/* Exam Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div>
            <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
              {simulatorMode === 'exam' ? (lang === 'ar' ? 'محاكاة الامتحان الشامل' : 'Comprehensive Exam Simulation') : (lang === 'ar' ? 'وضع التدريب والأسئلة (كويز)' : 'Practice Quiz Mode')}
              {selectedSubject !== 'generated' && `: ${selectedSubject === 'physics' ? (lang === 'ar' ? 'الفيزياء' : 'Physics') : (lang === 'ar' ? 'اللغة العربية' : 'Arabic')}`}
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              السؤال {currentIdx + 1} من أصل {questions.length}
            </p>
          </div>

          {simulatorMode === 'exam' ? (
            <div className="flex items-center gap-2 px-3.5 py-1.5 bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-400 rounded-full border border-rose-100 dark:border-rose-900/40 font-mono font-bold text-sm">
              <Clock className="w-4 h-4 text-rose-500 shrink-0" />
              <span>{formatTime(timeLeft)}</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 px-3.5 py-1.5 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 rounded-full border border-emerald-100 dark:border-emerald-900/40 font-bold text-xs">
              <Sparkles className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>{lang === 'ar' ? 'وضع التدريب: حل وتعلّم' : 'Training Mode: Solve & Learn'}</span>
            </div>
          )}
        </div>

        {/* Progress bar */}
        <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
          <div 
            className="h-full bg-indigo-600 transition-all duration-300"
            style={{ width: `${((currentIdx + 1) / questions.length) * 100}%` }}
          />
        </div>

        {/* Question Panel */}
        {!examFinished ? (
          <div className="space-y-6">
            <div className="bg-slate-50 dark:bg-slate-950/40 p-5 rounded-2xl border border-slate-100 dark:border-slate-800/80">
              <p className="text-sm sm:text-base font-bold text-slate-800 dark:text-white leading-relaxed">
                {currentQuestion.text}
              </p>
            </div>

            {/* Answer Options */}
            <div className="grid grid-cols-1 gap-3">
              {currentQuestion.options.map((option, optIdx) => {
                const isSelected = userAnswers[currentIdx] === optIdx;
                return (
                  <button
                    key={optIdx}
                    onClick={() => handleSelectOption(optIdx)}
                    className={`p-4 rounded-xl border text-right text-xs sm:text-sm transition-all flex items-center justify-between cursor-pointer ${
                      isSelected
                        ? 'border-indigo-600 bg-indigo-50/10 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 font-bold'
                        : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/20'
                    }`}
                  >
                    <span>{option}</span>
                    <span className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                      isSelected 
                        ? 'border-indigo-600 bg-indigo-600 text-white font-mono text-xs' 
                        : 'border-slate-300 dark:border-slate-700'
                    }`}>
                      {isSelected && '✓'}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Pagination Controls */}
            <div className="flex justify-between items-center border-t border-slate-100 dark:border-slate-800 pt-4">
              <button
                onClick={prevQuestion}
                disabled={currentIdx === 0}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-xl text-xs font-bold text-slate-700 dark:text-white disabled:opacity-40 flex items-center gap-1.5 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
                <span>السابق</span>
              </button>

              {currentIdx === questions.length - 1 ? (
                <button
                  onClick={finishExam}
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl transition-all shadow-md shadow-indigo-600/10 cursor-pointer"
                >
                  إنهاء الامتحان وتسليم الإجابات 🏁
                </button>
              ) : (
                <button
                  onClick={nextQuestion}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <span>التالي</span>
                  <ChevronLeft className="w-4 h-4" />
                </button>
              )}
            </div>

          </div>
        ) : (
          /* Score Breakdown & Answers Review */
          <div className="space-y-6 text-center">
            
            {/* Score Ring Badge */}
            <div className="py-6 space-y-3">
              <div className="w-24 h-24 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border-4 border-emerald-500 text-emerald-600 dark:text-emerald-400 flex flex-col items-center justify-center mx-auto shadow-md">
                <span className="text-3xl font-black font-mono">{score}</span>
                <span className="text-[10px] font-bold">من {questions.length}</span>
              </div>
              <h4 className="text-base font-black text-slate-900 dark:text-white">
                {score === questions.length ? 'أداء مثالي ومبهر! 🌟' : 'أداء ممتاز، راجع الأخطاء بالأسفل للتفوق!'}
              </h4>
              <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                تذكر أن الغرض من الامتحان التجريبي هو التعلم من الخطأ، الأخطاء هي التي ترسم طريق العلامة الكاملة في اللجان النهائية.
              </p>
            </div>

            {/* Detailed Questions Explanations */}
            <div className="space-y-4 text-right pt-4 border-t border-slate-100 dark:border-slate-800">
              <h5 className="text-sm font-black text-slate-800 dark:text-white">تفصيل الأجوبة الصحيحة وتفسيراتها العلمية:</h5>
              
              {questions.map((q, idx) => {
                const userAnsIdx = userAnswers[idx];
                const isCorrect = userAnsIdx === q.correctIdx;

                return (
                  <div key={q.id} className="p-4 bg-slate-50 dark:bg-slate-950/30 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-2 text-xs sm:text-sm">
                    <p className="font-bold text-slate-800 dark:text-white">{q.id}. {q.text}</p>
                    <div className="space-y-1 pl-2 text-xs">
                      <p className="flex items-center gap-1.5">
                        <span className="text-slate-400">إجابتك:</span> 
                        {userAnsIdx !== undefined ? (
                          <span className={isCorrect ? 'text-emerald-600 dark:text-emerald-400 font-bold' : 'text-rose-600 dark:text-rose-400 font-bold'}>
                            {q.options[userAnsIdx]} {isCorrect ? '✓' : '✗'}
                          </span>
                        ) : (
                          <span className="text-rose-500 font-bold">لم تُجب</span>
                        )}
                      </p>
                      {!isCorrect && (
                        <p className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-bold">
                          <span>الإجابة الصحيحة:</span>
                          <span>{q.options[q.correctIdx]}</span>
                        </p>
                      )}
                    </div>
                    
                    <div className="mt-2.5 p-2.5 bg-indigo-50/30 dark:bg-indigo-950/10 rounded-xl text-xs text-indigo-700 dark:text-indigo-400 leading-relaxed border border-indigo-100/20 dark:border-indigo-900/10 relative">
                      💡 <span className="font-bold">التفسير والشرح:</span> {q.explanation}
                      
                      <div className="mt-3 pt-3 border-t border-indigo-100/30">
                        <button
                          onClick={() => handleExplainWithAI(q, userAnsIdx)}
                          disabled={explainingId === q.id}
                          className="flex items-center gap-1.5 text-[10px] font-black text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer disabled:opacity-50"
                        >
                          <Brain className={`w-3.5 h-3.5 ${explainingId === q.id ? 'animate-pulse' : ''}`} />
                          <span>{explainingId === q.id ? 'جاري استدعاء المدرب الذكي...' : 'اطلب من المدرب الذكي شرحاً أعمق لهذا السؤال'}</span>
                        </button>
                        
                        {explainingId === q.id && (
                           <div className="mt-2 p-3 bg-white/50 dark:bg-slate-900/50 rounded-lg animate-pulse">
                              <div className="h-2 bg-indigo-100 dark:bg-indigo-900/30 rounded w-3/4 mb-2"></div>
                              <div className="h-2 bg-indigo-100 dark:bg-indigo-900/30 rounded w-1/2"></div>
                           </div>
                        )}

                        {aiExplanations[q.id] && (
                          <div className="mt-2 p-3 bg-indigo-600 text-white rounded-xl text-[11px] leading-relaxed shadow-lg animate-fade-in">
                            <p className="font-black mb-1 flex items-center gap-1">
                              <Sparkles className="w-3 h-3" />
                              <span>شرح المدرب الأكاديمي:</span>
                            </p>
                            {aiExplanations[q.id]}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Exit button */}
            <div className="pt-6 border-t border-slate-100 dark:border-slate-800 flex justify-center">
              <button
                onClick={() => setExamStarted(false)}
                className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl cursor-pointer"
              >
                العودة لقائمة الامتحانات الشاملة
              </button>
            </div>

          </div>
        )}

      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 md:p-6 border border-slate-200/50 dark:border-slate-800 shadow-sm text-right dir-rtl space-y-6">
      
      {/* Subject list */}
      <div>
        <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
          <Award className="w-5.5 h-5.5 text-indigo-500" />
          <span>محاكي امتحانات الثانوية العامة الشاملة 👑</span>
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          اختر موضوع مادة لتوليد محاكاة امتحان شامل بالعداد والحل الفوري:
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        
        <div className="p-5 bg-indigo-50 dark:bg-indigo-950/20 rounded-3xl border border-indigo-100 dark:border-indigo-900/50 space-y-3 relative overflow-hidden flex flex-col justify-between group">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-indigo-600 text-white rounded-lg">
                <Brain className="w-4 h-4" />
              </div>
              <h4 className="text-sm font-black text-indigo-900 dark:text-indigo-100">
                  {lang === 'ar' ? 'توليد ذكي من ملفاتك' : 'Smart Generate from Files'}
              </h4>
            </div>
            <p className="text-[10px] sm:text-xs text-indigo-600/70 dark:text-indigo-400 leading-relaxed">
              {lang === 'ar' 
                ? 'ارفع صورة أو PDF لملخصك أو كتابك وسيقوم الذكاء الاصطناعي بتوليد امتحان مخصص لك فوراً.' 
                : 'Upload an image or PDF of your summary or book and the AI will generate a custom exam for you immediately.'}
            </p>
          </div>
          
          <label className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 cursor-pointer mt-3 transition-all transform group-hover:scale-[1.02] active:scale-95 shadow-lg shadow-indigo-600/20">
            {isGenerating ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Sparkles className="w-3.5 h-3.5" />
            )}
            <span>
              {isGenerating 
                ? (lang === 'ar' ? 'جاري تحليل الملف وتوليد الأسئلة...' : 'Analyzing and generating...') 
                : (lang === 'ar' ? 'اختر ملف للمذاكرة 📁' : 'Choose Study File 📁')}
            </span>
            <input type="file" className="hidden" onChange={(e) => handleFileUpload(e)} disabled={isGenerating} accept=".pdf,.png,.jpg,.jpeg,.txt" />
          </label>
        </div>

        {subjects.map((sub) => {
            const isHardcoded = SAMPLE_EXAMS[sub.titleEn.toLowerCase()];
            return (
              <div key={sub.id} className="p-5 bg-slate-50 dark:bg-slate-950/40 rounded-3xl border border-slate-100 dark:border-slate-800/80 space-y-3 relative overflow-hidden flex flex-col justify-between">
                <div className="space-y-2">
                  <span className="text-[10px] bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-400 px-2 py-0.5 rounded font-bold font-mono">15 MINUTES MOCK</span>
                  <h4 className="text-sm font-black text-slate-900 dark:text-white">{lang === 'ar' ? sub.titleAr : sub.titleEn}</h4>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    {isHardcoded ? (lang === 'ar' ? 'امتحان محاكاة جاهز' : 'Ready mock exam') : (lang === 'ar' ? 'مادة مضافة - قم برفع ملف لتوليد امتحان' : 'Added subject - upload file to generate exam')}
                  </p>
                </div>
                
                {isHardcoded ? (
                  <div className="grid grid-cols-2 gap-2 mt-3">
                    <button
                      onClick={() => startExam(sub.titleEn.toLowerCase(), 'exam')}
                      className="py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-bold rounded-xl flex items-center justify-center gap-1 cursor-pointer shadow-md shadow-indigo-600/10 transition-all"
                    >
                      <Award className="w-3 h-3" />
                      <span>{lang === 'ar' ? 'امتحان شامل' : 'Full Exam'}</span>
                    </button>
                    <button
                      onClick={() => startExam(sub.titleEn.toLowerCase(), 'quiz')}
                      className="py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-bold rounded-xl flex items-center justify-center gap-1 cursor-pointer shadow-md shadow-emerald-600/10 transition-all"
                    >
                      <Brain className="w-3 h-3" />
                      <span>{lang === 'ar' ? 'وضع الكويز' : 'Quiz Mode'}</span>
                    </button>
                  </div>
                ) : (
                  <label className="w-full py-2 bg-slate-600 hover:bg-slate-500 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 cursor-pointer mt-3">
                    <Play className="w-3.5 h-3.5 fill-white" />
                    <span>{lang === 'ar' ? 'رفع ملف للبدء' : 'Upload File to Start'}</span>
                    <input type="file" className="hidden" onChange={(e) => handleFileUpload(e)} disabled={isGenerating} />
                  </label>
                )}
              </div>
            );
        })}

      </div>

    </div>
  );
}
