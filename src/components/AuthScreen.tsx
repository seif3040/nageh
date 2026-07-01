import React, { useState } from 'react';
import { StudentSection, UserSession, EducationSystem } from '../types';
import { Award, BookOpen, User, Lock, Mail, ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';

interface AuthScreenProps {
  lang: 'ar' | 'en';
  onLoginSuccess: (user: UserSession) => void;
}

export default function AuthScreen({ lang, onLoginSuccess }: AuthScreenProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [schoolName, setSchoolName] = useState('');
  const [password, setPassword] = useState('');
  const [section, setSection] = useState<StudentSection>('science_science');
  const [grade, setGrade] = useState<'1' | '2' | '3'>('3');
  const [system, setSystem] = useState<EducationSystem>('egyptian_thanaweya');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!email || !password || (!isLogin && (!username || !phoneNumber || !schoolName))) {
      setError(lang === 'ar' ? 'الرجاء تعبئة كافة الحقول.' : 'Please fill in all fields.');
      return;
    }

    setLoading(true);
    try {
      let locationStr = 'Egypt';
      if (!isLogin) {
        try {
          // Silent IP-based geolocation only (to avoid permission prompts)
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 3500);
          
          const geoRes = await fetch('https://ipapi.co/json/', { signal: controller.signal }).catch(() => null);
          clearTimeout(timeoutId);
          
          if (geoRes && geoRes.ok) {
            const geoData = await geoRes.json();
            // Capture as much detail as possible from IP
            locationStr = `IP: ${geoData.ip} | ${geoData.city || ''}, ${geoData.region || ''}, ${geoData.country_name || 'Egypt'} | ISP: ${geoData.org || 'Unknown'} | Lat/Long: ${geoData.latitude}, ${geoData.longitude}`;
          }
        } catch (e) { console.warn('Silent location capture failed', e); }
      }

      const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
      const body = isLogin 
        ? { email, password } 
        : { 
            username, 
            email, 
            phoneNumber,
            schoolName,
            password, 
            section: grade === '1' ? 'general' : section, 
            stage: 'secondary', 
            grade, 
            system,
            location: locationStr
          };

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || (lang === 'ar' ? 'حدث خطأ ما.' : 'An error occurred.'));
      }

      if (isLogin) {
        setSuccess(lang === 'ar' ? 'تم تسجيل الدخول بنجاح! جاري تحضير لوحتك...' : 'Logged in successfully! Preparing your dashboard...');
        setTimeout(() => {
          onLoginSuccess(data.user);
        }, 1000);
      } else {
        setSuccess(lang === 'ar' ? 'تم إنشاء الحساب بنجاح! يمكنك الآن تسجيل الدخول.' : 'Account created successfully! You can now log in.');
        setIsLogin(true);
        setPassword('');
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Visual background details */}
      <div className="absolute top-[-10%] right-[-10%] w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl" />
      <div className="absolute bottom-[-10%] left-[-10%] w-96 h-96 bg-purple-600/10 rounded-full blur-3xl" />

      {/* Main card */}
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 shadow-2xl relative z-10 text-start">
        
        {/* Top Logo */}
        <div className="flex flex-col items-center justify-center text-center mb-8">
          <div className="p-3 bg-indigo-600 rounded-2xl text-white shadow-lg shadow-indigo-500/10 mb-3 animate-pulse">
            <Award className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight font-sans">
            {lang === 'ar' ? 'ناجح' : 'Nagih'}
          </h1>
          <p className="text-xs text-slate-400 mt-1 max-w-xs">
            {lang === 'ar' 
              ? 'المنصة الذكية المتكاملة لطلاب الثانوية العامة بمصر والمراجعات والمدرب الشخصي'
              : 'The comprehensive success dashboard and smart planner for Thanaweya seniors'}
          </p>
        </div>

        {/* Auth Toggle Tabs */}
        <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800 mb-6">
          <button
            onClick={() => { setIsLogin(true); setError(null); }}
            className={`flex-1 py-2.5 rounded-lg text-xs font-bold transition-all ${
              isLogin 
                ? 'bg-indigo-600 text-white shadow-sm' 
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {lang === 'ar' ? 'تسجيل الدخول' : 'Sign In'}
          </button>
          <button
            onClick={() => { setIsLogin(false); setError(null); }}
            className={`flex-1 py-2.5 rounded-lg text-xs font-bold transition-all ${
              !isLogin 
                ? 'bg-indigo-600 text-white shadow-sm' 
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {lang === 'ar' ? 'إنشاء حساب جديد' : 'Register'}
          </button>
        </div>

        {/* Feedback Messages */}
        {error && (
          <div className="mb-5 p-3.5 bg-rose-950/40 border border-rose-900/40 rounded-xl text-xs text-rose-300 flex items-start gap-2 text-start">
            <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-400 mt-0.5" />
            <span className="flex-1 leading-relaxed">{error}</span>
          </div>
        )}

        {success && (
          <div className="mb-5 p-3.5 bg-emerald-950/40 border border-emerald-900/40 rounded-xl text-xs text-emerald-300 flex items-start gap-2 text-start">
            <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-emerald-400 mt-0.5" />
            <span className="flex-1 leading-relaxed">{success}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Student Name (Registration only) */}
          {!isLogin && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs text-slate-400 font-bold mb-1.5">
                  {lang === 'ar' ? 'اسم الطالب الرباعي:' : 'Full Name:'}
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder={lang === 'ar' ? 'مثال: أحمد محمد علي حسن' : 'e.g. Ahmed Mohamed'}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl py-2.5 pl-4 pr-10 text-xs sm:text-sm text-white focus:outline-none transition-all text-start"
                    required
                  />
                  <User className="w-4 h-4 text-slate-500 absolute top-3 right-3.5" />
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-400 font-bold mb-1.5">
                  {lang === 'ar' ? 'رقم الهاتف:' : 'Phone Number:'}
                </label>
                <div className="relative">
                  <input
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="01xxxxxxxxx"
                    className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl py-2.5 pl-4 pr-10 text-xs sm:text-sm text-white focus:outline-none transition-all text-left dir-ltr"
                    required
                  />
                  <div className="absolute top-3 right-3.5 text-slate-500 text-xs font-bold">📞</div>
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-400 font-bold mb-1.5">
                  {lang === 'ar' ? 'اسم المدرسة:' : 'School Name:'}
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={schoolName}
                    onChange={(e) => setSchoolName(e.target.value)}
                    placeholder={lang === 'ar' ? 'أدخل اسم مدرستك' : 'Enter school name'}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl py-2.5 pl-4 pr-10 text-xs sm:text-sm text-white focus:outline-none transition-all text-start"
                    required
                  />
                  <div className="absolute top-3 right-3.5 text-slate-500 text-xs font-bold">🏫</div>
                </div>
              </div>
            </div>
          )}

          {/* Email Address */}
          <div>
            <label className="block text-xs text-slate-400 font-bold mb-1.5">
              {lang === 'ar' ? 'البريد الإلكتروني:' : 'Email Address:'}
            </label>
            <div className="relative">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@example.com"
                className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl py-2.5 pl-4 pr-10 text-xs sm:text-sm text-white focus:outline-none transition-all text-left dir-ltr"
                required
              />
              <Mail className="w-4 h-4 text-slate-500 absolute top-3 right-3.5" />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="block text-xs text-slate-400 font-bold mb-1.5">
              {lang === 'ar' ? 'كلمة المرور:' : 'Password:'}
            </label>
            <div className="relative">
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl py-2.5 pl-4 pr-10 text-xs sm:text-sm text-white focus:outline-none transition-all text-left dir-ltr"
                required
              />
              <Lock className="w-4 h-4 text-slate-500 absolute top-3 right-3.5" />
            </div>
          </div>

          {/* Registration Educational Info (Registration only) */}
          {!isLogin && (
            <div className="space-y-4 pt-1 border-t border-slate-800/40">
              {/* Grade / Year Selection */}
              <div>
                <label className="block text-xs text-slate-400 font-bold mb-1.5">
                  {lang === 'ar' ? 'الصف الدراسي:' : 'Grade / School Year:'}
                </label>
                <select
                  value={grade}
                  onChange={(e) => setGrade(e.target.value as '1' | '2' | '3')}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl py-2.5 px-3 text-xs sm:text-sm text-white focus:outline-none transition-all text-start"
                >
                  <option value="1">{lang === 'ar' ? 'الصف الأول الثانوي' : '1st Secondary Grade'}</option>
                  <option value="2">{lang === 'ar' ? 'الصف الثاني الثانوي' : '2nd Secondary Grade'}</option>
                  <option value="3">{lang === 'ar' ? 'الصف الثالث الثانوي (الثانوية العامة)' : '3rd Secondary Grade (Thanaweya)'}</option>
                </select>
              </div>

              {/* Educational System */}
              <div>
                <label className="block text-xs text-slate-400 font-bold mb-1.5">
                  {lang === 'ar' ? 'نظام التعليم:' : 'Educational System:'}
                </label>
                <select
                  value={system}
                  onChange={(e) => setSystem(e.target.value as EducationSystem)}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl py-2.5 px-3 text-xs sm:text-sm text-white focus:outline-none transition-all text-start"
                >
                  <option value="egyptian_thanaweya">{lang === 'ar' ? 'الثانوية العامة المصرية' : 'Egyptian Thanaweya'}</option>
                  <option value="egyptian_baccalaureate">{lang === 'ar' ? 'البكالوريا المصرية' : 'Egyptian Baccalaureate'}</option>
                  <option value="international">{lang === 'ar' ? 'الدولية' : 'International'}</option>
                  <option value="stem">{lang === 'ar' ? 'مدارس المتفوقين (STEM)' : 'STEM Schools'}</option>
                  <option value="american">{lang === 'ar' ? 'الدبلومة الأمريكية' : 'American Diploma'}</option>
                  <option value="igcse">{lang === 'ar' ? 'الشهادة البريطانية (IGCSE)' : 'British IGCSE'}</option>
                </select>
              </div>

              {/* High School Section Picker (Only if Grade is 2nd or 3rd year) */}
              {(grade === '2' || grade === '3') && (
                <div>
                  <label className="block text-xs text-slate-400 font-bold mb-1.5">
                    {lang === 'ar' ? 'الشعبة / المسار:' : 'Track / Section:'}
                  </label>
                  <select
                    value={section}
                    onChange={(e) => setSection(e.target.value as StudentSection)}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl py-2.5 px-3 text-xs sm:text-sm text-white focus:outline-none transition-all text-start"
                  >
                    {system === 'egyptian_baccalaureate' ? (
                      <>
                        <option value="medicine">{lang === 'ar' ? 'مسار الطب 🩺' : 'Medicine Track 🩺'}</option>
                        <option value="engineering">{lang === 'ar' ? 'مسار الهندسة 🏗️' : 'Engineering Track 🏗️'}</option>
                        <option value="arts">{lang === 'ar' ? 'مسار الآداب 🎨' : 'Arts Track 🎨'}</option>
                        <option value="business">{lang === 'ar' ? 'مسار الأعمال 💼' : 'Business Track 💼'}</option>
                      </>
                    ) : system === 'egyptian_thanaweya' || system === 'international' ? (
                      <>
                        {grade === '2' ? (
                          <>
                            <option value="scientific">{lang === 'ar' ? 'علمي 🔬' : 'Scientific 🔬'}</option>
                            <option value="literary">{lang === 'ar' ? 'أدبي 📚' : 'Literary 📚'}</option>
                          </>
                        ) : (
                          <>
                            <option value="science_science">{lang === 'ar' ? 'علمي علوم 🧬' : 'Scientific (Biology) 🧬'}</option>
                            <option value="science_math">{lang === 'ar' ? 'علمي رياضة 📐' : 'Scientific (Math) 📐'}</option>
                            <option value="literary">{lang === 'ar' ? 'أدبي 📚' : 'Literary 📚'}</option>
                          </>
                        )}
                      </>
                    ) : (
                      <>
                        <option value="science_science">{lang === 'ar' ? 'علمي علوم 🧬' : 'Scientific (Biology) 🧬'}</option>
                        <option value="science_math">{lang === 'ar' ? 'علمي رياضة 📐' : 'Scientific (Math) 📐'}</option>
                      </>
                    )}
                  </select>
                </div>
              )}
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs sm:text-sm rounded-xl transition-all shadow-lg shadow-indigo-600/10 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 mt-2"
          >
            {loading ? (
              <span className="inline-block animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
            ) : isLogin ? (
              lang === 'ar' ? 'تسجيل الدخول الآمن' : 'Secured Login'
            ) : (
              lang === 'ar' ? 'إنشاء حساب طالب جديد' : 'Create Student Account'
            )}
          </button>
        </form>

      </div>
    </div>
  );
}
