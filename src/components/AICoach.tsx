import { useState } from 'react';
import { Subject, Task } from '../types';
import { Sparkles, Send, Bot, User, Brain, AlertCircle, RefreshCw, Lock } from 'lucide-react';

interface AICoachProps {
  lang: 'ar' | 'en';
  subjects: Subject[];
  tasks: Task[];
  currentSection: string;
  userEmail: string;
  isPremium: boolean;
  onOpenCheckout: () => void;
}

const QUICK_SUGGESTIONS = [
  { ar: 'أعطني جدول مراجعة ذكي للأسبوع القادم 📅', en: 'Give me a smart revision plan for next week 📅', prompt: 'رتب لي جدول مراجعة ذكي وشامل للأسبوع القادم بناءً على حالة المذاكرة للمواد والدروس التي أكملتها والتي لم أكملها بعد.' },
  { ar: 'حلل نقاط ضعفي واقترح خطة لتداركها 🚨', en: 'Analyze my weak spots and suggest fixes 🚨', prompt: 'قم بمسح نقاط ضعفي والدروس ذات التقييم المنخفض (النجمي)، واقترح خطة عملية ومثالية بجدول زمني لإنهاء هذه الأجزاء تماماً.' },
  { ar: 'أعطني نصائح ذهبية لتقليل القلق والتوتر والنسيان 🧠', en: 'Provide advice for anxiety and memory 🧠', prompt: 'كطالب ثانوية عامة أعاني من الضغط، أريد نصائح علمية ونفسية لتقليل القلق والتوتر والنسيان، مع أدعية أو ممارسات للتركيز.' },
  { ar: 'رتب أولويات المذاكرة بناءً على قرب الامتحانات 🎯', en: 'Rank study priorities by exam closeness 🎯', prompt: 'بناءً على تواريخ امتحانات المواد والدروس الباقية، رتب لي أولويات المذاكرة القصوى للمواد الأكثر احتياجاً للتركيز.' }
];

export default function AICoach({ lang, subjects, tasks, currentSection, userEmail, isPremium, onOpenCheckout }: AICoachProps) {
  const [messages, setMessages] = useState<{ sender: 'user' | 'bot'; text: string }[]>([
    {
      sender: 'bot',
      text: lang === 'ar'
        ? 'مرحباً بك! أنا مدربك الأكاديمي الشخصي المدعوم بالذكاء الاصطناعي لتوجيه ومتابعة رحلتك في الثانوية العامة. يمكنني تحليل تقدمك واقتراح خطط دراسية مخصصة ونصائح للتركيز والتعامل مع ضغط المذاكرة. كيف يمكنني مساعدتك اليوم؟'
        : 'Welcome! I am your AI academic coach designed to guide and monitor your high school journey. I can analyze your study metrics, suggest personalized timetables, and help you beat anxiety. How can I assist you today?'
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeSubjectFilter, setActiveSubjectFilter] = useState('');

  const handleSendMessage = async (customPrompt?: string) => {
    const promptToSend = customPrompt || inputMessage;
    if (!promptToSend.trim()) return;

    // Add user message to state
    setMessages((prev) => [...prev, { sender: 'user', text: promptToSend }]);
    setInputMessage('');
    setLoading(true);

    try {
      const response = await fetch('/api/ai/coach', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-email': userEmail,
        },
        body: JSON.stringify({
          subjects,
          tasks,
          currentSection,
          prompt: promptToSend,
          focusSubject: activeSubjectFilter || undefined,
        }),
      });

      const data = await response.json();
      if (response.ok) {
        setMessages((prev) => [...prev, { sender: 'bot', text: data.text || 'فشل توليد الرد.' }]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            sender: 'bot',
            text: lang === 'ar'
              ? `عذراً، فشل الاتصال بالمدرب: ${data.error || 'يرجى التأكد من مفتاح API'}`
              : `Sorry, connection failed: ${data.error || 'Please verify your API key'}`
          }
        ]);
      }
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          sender: 'bot',
          text: lang === 'ar'
            ? 'خطأ في الاتصال بالسيرفر. يرجى التأكد من تشغيل الخادم وتثبيت مفتاح API.'
            : 'Server communication error. Please ensure the backend is running and API key is set.'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  // Lock UI wrapper for regular students
  if (!isPremium) {
    return (
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/50 dark:border-slate-800 shadow-sm text-center relative overflow-hidden dir-rtl">
        <div className="max-w-md mx-auto py-12 space-y-6 text-right">
          <div className="flex justify-center text-center">
            <div className="p-4 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-500 rounded-3xl inline-block shadow-md">
              <Lock className="w-10 h-10 animate-bounce" />
            </div>
          </div>

          <div className="text-center space-y-2">
            <h3 className="text-xl font-black text-slate-900 dark:text-white">
              {lang === 'ar' ? 'المدرب الأكاديمي الذكي مغلق 🔒' : 'AI Academic Coach is Locked 🔒'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              {lang === 'ar' 
                ? 'استمتع بخدمة إرشاد أكاديمي ونفسي ثنائية الاتجاه تعتمد على الذكاء الاصطناعي ومخصصة 100% لتنظيم جدول مراجعتك طبقًا لحالة مذاكرتك. هذه ميزة بريميوم تتطلب التفعيل.'
                : 'Get tailored academic and psychological support powered by AI to organize your study blocks and revisions. This feature requires a Premium account.'}
            </p>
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

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 md:p-6 border border-slate-100 dark:border-slate-800 shadow-sm">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left column: Study diagnostics and prompt suggestions */}
        <div className="lg:col-span-4 space-y-4">
          <div className="border-b border-slate-100 dark:border-slate-800/80 pb-3">
            <h4 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <Brain className="w-5 h-5 text-indigo-500" />
              <span>{lang === 'ar' ? 'التشخيص والذكاء الأكاديمي' : 'Diagnostic Coaching'}</span>
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {lang === 'ar' ? 'اختر مادة للتركيز عليها أو انقر على قالب ذكي لسؤال المدرب:' : 'Select a focus topic or tap a helper template to query:'}
            </p>
          </div>

          {/* Subject Filter Dropdown for coaching focus */}
          <div>
            <label className="block text-[10px] text-slate-400 font-bold mb-1.5 uppercase text-right">
              {lang === 'ar' ? 'مادة المذاكرة المعنية:' : 'Related Subject Focus:'}
            </label>
            <select
              value={activeSubjectFilter}
              onChange={(e) => setActiveSubjectFilter(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-right text-slate-900 dark:text-white dir-rtl"
            >
              <option value="">{lang === 'ar' ? 'جميع المواد بالتساوي' : 'All subjects equally'}</option>
              {subjects.map((sub) => (
                <option key={sub.id} value={sub.id}>
                  {lang === 'ar' ? sub.titleAr : sub.titleEn}
                </option>
              ))}
            </select>
          </div>

          {/* Prompt Templates Quick Buttons */}
          <div className="space-y-2">
            <h5 className="text-[10px] text-slate-400 font-bold uppercase tracking-wider text-right">
              {lang === 'ar' ? 'الاستفسارات الأكاديمية الشائعة:' : 'Common Academic Questions:'}
            </h5>
            <div className="flex flex-col gap-2">
              {QUICK_SUGGESTIONS.map((sug, i) => (
                <button
                  key={i}
                  onClick={() => handleSendMessage(sug.prompt)}
                  disabled={loading}
                  className="text-right p-3 rounded-xl bg-slate-50 dark:bg-slate-800/30 border border-slate-100 dark:border-slate-800/60 text-xs text-slate-700 dark:text-slate-300 hover:border-indigo-200 hover:bg-indigo-50/20 dark:hover:border-indigo-950/20 transition-all font-medium leading-relaxed"
                >
                  {lang === 'ar' ? sug.ar : sug.en}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right column: Main Interactive Chat Box */}
        <div className="lg:col-span-8 flex flex-col h-[500px] border border-slate-100 dark:border-slate-800 rounded-3xl overflow-hidden">
          
          {/* Chat header */}
          <div className="bg-slate-50 dark:bg-slate-800 p-4 border-b border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-indigo-500 text-white rounded-lg">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                  {lang === 'ar' ? 'المدرب الأكاديمي الذكي' : 'Personal Academic Coach'}
                </h4>
                <p className="text-[10px] text-slate-400">
                  {lang === 'ar' ? 'يعمل بنموذج الذكاء الاصطناعي Gemini 3.5' : 'Powered by Gemini 3.5'}
                </p>
              </div>
            </div>

            {loading && (
              <span className="text-xs text-indigo-500 flex items-center gap-1 font-medium animate-pulse">
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>{lang === 'ar' ? 'جاري الصياغة...' : 'Thinking...'}</span>
              </span>
            )}
          </div>

          {/* Message log */}
          <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-slate-50/30 dark:bg-slate-950/20">
            {messages.map((msg, i) => {
              const isBot = msg.sender === 'bot';
              return (
                <div 
                  key={i} 
                  className={`flex items-start gap-2.5 max-w-[85%] ${
                    isBot ? 'mr-0 ml-auto flex-row-reverse' : 'ml-0 mr-auto'
                  }`}
                >
                  {/* Sender Avatar */}
                  <div className={`p-2 rounded-xl flex-shrink-0 ${
                    isBot ? 'bg-indigo-600 text-white' : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}>
                    {isBot ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
                  </div>

                  {/* Bubble body */}
                  <div className={`p-3.5 rounded-2xl text-xs sm:text-sm leading-relaxed whitespace-pre-line text-right ${
                    isBot 
                      ? 'bg-white dark:bg-slate-800/80 border border-slate-100 dark:border-slate-800 text-slate-800 dark:text-slate-100 shadow-sm rounded-tr-none' 
                      : 'bg-indigo-600 text-white rounded-tl-none font-medium'
                  }`}>
                    {msg.text}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Input control field */}
          <div className="p-3 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 flex gap-2">
            <button
              onClick={() => handleSendMessage()}
              disabled={loading || !inputMessage.trim()}
              className="p-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl transition-all disabled:opacity-40"
              title={lang === 'ar' ? 'إرسال' : 'Send'}
            >
              <Send className="w-4 h-4 transform rotate-180" />
            </button>
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder={lang === 'ar' ? 'اسأل المدرب الأكاديمي المساعد هنا...' : 'Ask your academic study coach...'}
              className="flex-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-xs sm:text-sm text-slate-900 dark:text-white text-right focus:outline-none focus:ring-1 focus:ring-indigo-500 dir-rtl"
              disabled={loading}
            />
          </div>

        </div>

      </div>
    </div>
  );
}
