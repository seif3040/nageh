import React, { useState, useEffect } from 'react';
import { Sparkles, Phone, ShieldCheck, Wallet, ArrowRight, Upload, X, Check, FileCheck, Landmark, ShieldAlert, CreditCard } from 'lucide-react';

interface PremiumCheckoutProps {
  lang: 'ar' | 'en';
  userEmail: string;
  username: string;
  currentPaymentStatus: 'none' | 'pending' | 'approved' | 'rejected';
  paymentDetails: any;
  onSubmitRequest: (details: {
    paymentMethod: string;
    transactionId: string;
    phoneNumber?: string;
    amount: number;
    planId?: string;
    notes?: string;
    imageUrl?: string;
    location?: string;
  }) => Promise<void>;
  onClose?: () => void;
  config?: any;
  isTrialUsed?: boolean;
}

export default function PremiumCheckout({
  lang,
  userEmail,
  username,
  currentPaymentStatus,
  paymentDetails,
  onSubmitRequest,
  onClose,
  config: passedConfig,
  isTrialUsed: passedIsTrialUsed
}: PremiumCheckoutProps) {
  const [isTrialUsed, setIsTrialUsed] = useState(passedIsTrialUsed);
  const [activeTab, setActiveTab] = useState<'wallet' | 'instapay' | 'fawry' | 'bank'>('wallet');
  const [senderPhone, setSenderPhone] = useState('');
  const [transactionId, setTransactionId] = useState('');
  const [amount, setAmount] = useState(150); // Dynamic subscription fee updated in useEffect
  const [senderAddress, setSenderAddress] = useState('');
  const [senderName, setSenderName] = useState('');
  const [notes, setNotes] = useState('');
  const [screenshotFile, setScreenshotFile] = useState<File | null>(null);
  const [screenshotPreview, setScreenshotPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [selectedPlanId, setSelectedPlanId] = useState<string>('monthly');
  const [config, setConfig] = useState<any>(passedConfig || {
    plans: [
      { id: 'monthly', name: 'الباقة الشهرية', price: 150, description: 'اشتراك لمدة شهر' },
      { id: 'yearly', name: 'الباقة السنوية', price: 1200, description: 'اشتراك لمدة سنة' }
    ],
    vodafoneCashNumber: '01123481071',
    instaPayAddress: '01123481071',
    fawryCode: '99882',
    bankAccount: '1234-5678-9012-3456 - BANQUE MISR',
    premiumFeatures: [
      "🤖 المدرب الأكاديمي الذكي (Gemini 3.5)",
      "📝 محاكي امتحانات الثانوية العامة الشاملة",
      "🧠 كشكول مراجعات وخطط تفصيلية مخصصة",
      "🔒 دفع آمن لمرة واحدة بدون اشتراكات"
    ]
  });

  useEffect(() => {
    const fetchConfig = async () => {
      try {
        const response = await fetch('/api/config');
        const data = await response.json();
        if (data.config) {
          setConfig(data.config);
          
          const defaultPlan = data.config.plans?.[0];
          if (defaultPlan) {
            setSelectedPlanId(defaultPlan.id);
            setAmount(defaultPlan.price);
          }
          
          // Auto-select first available tab if default is empty
          if (!data.config.vodafoneCashNumber && activeTab === 'wallet') {
            if (data.config.instaPayAddress) setActiveTab('instapay');
            else if (data.config.fawryCode) setActiveTab('fawry');
            else if (data.config.bankAccount) setActiveTab('bank');
          }
        }
      } catch (err) {
        console.error('Failed to fetch config', err);
      }
    };
    fetchConfig();
  }, []);

  const handlePlanChange = (planId: string) => {
    setSelectedPlanId(planId);
    const plan = config.plans?.find((p: any) => p.id === planId);
    if (plan) {
      setAmount(plan.price);
    }
  };

  // File Upload Handlers (Supports both drag-and-drop and manual select)
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setScreenshotFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setScreenshotPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) {
      setScreenshotFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setScreenshotPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const clearScreenshot = () => {
    setScreenshotFile(null);
    setScreenshotPreview(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    if (e && e.preventDefault) e.preventDefault();
    setError(null);

    if (!transactionId) {
      setError(lang === 'ar' ? 'الرجاء إدخال رقم العملية أو المعرف الفريد للتأكيد.' : 'Please enter the transaction reference ID.');
      return;
    }

    setLoading(true);
    try {
      let finalMethod = activeTab === 'wallet' ? 'egyptian_wallet' : activeTab;
      let phoneOrSender = '';

      if (activeTab === 'wallet') {
        phoneOrSender = senderPhone || userEmail;
      } else if (activeTab === 'instapay') {
        phoneOrSender = senderAddress;
      } else if (activeTab === 'fawry') {
        phoneOrSender = 'Fawry Cashier';
      } else if (activeTab === 'bank') {
        phoneOrSender = senderName;
      }

      await onSubmitRequest({
        paymentMethod: finalMethod,
        transactionId,
        phoneNumber: phoneOrSender,
        amount,
        planId: selectedPlanId,
        notes: notes || (screenshotPreview ? `Screenshot Loaded: ${screenshotFile?.name}` : ''),
        imageUrl: screenshotPreview || undefined
      });

      // No need for explicit success state here as the parent component will re-render
      // into the 'pending' state view if onSubmitRequest successfully calls fetchUserPremiumState

    } catch (err: any) {
      setError(err.message || (lang === 'ar' ? 'فشلت معالجة الطلب. يرجى المحاولة مرة أخرى.' : 'Failed to process request. Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  const handleRequestTrial = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/payments/trial', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: userEmail })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to request trial');
      
      // Successfully sent trial request
      window.location.reload(); // Quick way to refresh status
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // If already pending, show the beautiful real-time stepper tracker
  if (currentPaymentStatus === 'pending') {
    return (
      <div className="bg-white dark:bg-slate-950 p-6 md:p-8 rounded-3xl border border-slate-200/50 dark:border-slate-800 text-right dir-rtl space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
          <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-amber-500" />
            <span>{lang === 'ar' ? 'طلب ترقية الحساب قيد المراجعة ⏳' : 'Account Upgrade Pending ⏳'}</span>
          </h3>
          {onClose && (
            <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-900 transition-all cursor-pointer">
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        <div className="bg-amber-50 dark:bg-amber-950/20 p-4 rounded-2xl border border-amber-100 dark:border-amber-900/30 text-xs sm:text-sm text-amber-800 dark:text-amber-400 leading-relaxed">
          {lang === 'ar' 
            ? 'لقد تم إرسال طلب تفعيل ميزات بريميوم بنجاح! تقوم إدارة المنصة حالياً بمطابقة رقم المعاملة الخاص بك مع كشف حساب المحفظة البنكية لتفعيل حسابك.'
            : 'Your Premium activation request has been sent! Platform administration is verifying your transaction ID to upgrade your student profile.'}
        </div>

        {/* Real-time Interactive Timeline */}
        <div className="relative border-r-2 border-slate-200 dark:border-slate-800 mr-4 pr-6 space-y-8 py-2">
          
          {/* Step 1: Sent */}
          <div className="relative">
            <span className="absolute -right-[33px] top-1 flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-white shadow ring-4 ring-white dark:ring-slate-950 text-[10px] font-bold">
              ✓
            </span>
            <div>
              <h4 className="font-bold text-sm text-slate-800 dark:text-white">{lang === 'ar' ? 'تم إرسال طلب التفعيل بنجاح' : 'Request Sent'}</h4>
              <p className="text-xs text-slate-400 mt-1">
                {lang === 'ar' ? `المعاملة: ${paymentDetails?.transactionId || 'قيد الاسترجاع'} • الطريقة: ${paymentDetails?.paymentMethod || 'محفظة جوال'}` : `TXN: ${paymentDetails?.transactionId}`}
              </p>
            </div>
          </div>

          {/* Step 2: In Verification */}
          <div className="relative animate-pulse">
            <span className="absolute -right-[33px] top-1 flex h-6 w-6 items-center justify-center rounded-full bg-amber-500 text-white shadow ring-4 ring-white dark:ring-slate-950 text-[10px] font-bold">
              ⏳
            </span>
            <div>
              <h4 className="font-bold text-sm text-amber-500">{lang === 'ar' ? 'جاري التحقق والمطابقة بواسطة إدارة المنصة' : 'Verifying by Platform Admins'}</h4>
              <p className="text-xs text-slate-400 mt-1">
                {lang === 'ar' ? 'يتم الآن مراجعة كشف الحساب للمطابقة بالتحويل.' : 'Matching with the bank transfer statement.'}
              </p>
            </div>
          </div>

          {/* Step 3: Activation */}
          <div className="relative opacity-40">
            <span className="absolute -right-[33px] top-1 flex h-6 w-6 items-center justify-center rounded-full bg-slate-200 dark:bg-slate-800 text-slate-500 ring-4 ring-white dark:ring-slate-950 text-[10px] font-bold">
              👑
            </span>
            <div>
              <h4 className="font-bold text-sm text-slate-400">{lang === 'ar' ? 'تفعيل ميزات البريميوم الكاملة' : 'Full Premium Activation'}</h4>
              <p className="text-xs text-slate-400 mt-1">
                {lang === 'ar' ? 'المدرب الذكي ومحاكي الامتحانات الحصري.' : 'Unlock AI academic coach & mock exam models.'}
              </p>
            </div>
          </div>

        </div>

        <div className="flex gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
          <button 
            onClick={onClose}
            className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-700 dark:text-white rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer"
          >
            {lang === 'ar' ? 'الرجوع للوحة التحكم' : 'Return to Dashboard'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 md:p-6 border border-slate-200/50 dark:border-slate-800/80 text-right dir-rtl space-y-6 max-w-2xl mx-auto shadow-sm">
      
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-indigo-100 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-xl">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
              {lang === 'ar' ? 'الترقية للميزات الممتازة (بريميوم) 👑' : 'Upgrade to Premium 👑'}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              {lang === 'ar' ? 'بوابة دفع ذكية تدعم المحافظ الإلكترونية المصرية والبنوك' : 'Egyptian mobile wallets & local banks gateway'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {!isTrialUsed && currentPaymentStatus === 'none' && (
            <button
              onClick={handleRequestTrial}
              disabled={loading}
              className="px-3 py-1.5 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-800 rounded-xl text-[10px] font-black hover:bg-emerald-100 dark:hover:bg-emerald-900 transition-all flex items-center gap-1 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{lang === 'ar' ? 'طلب شهر مجاني 🎁' : 'Request Free Month 🎁'}</span>
            </button>
          )}
          {onClose && (
            <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-all cursor-pointer">
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* Premium Features Checklist */}
      <div className="bg-indigo-50/40 dark:bg-indigo-950/20 p-4.5 rounded-2xl border border-indigo-100/40 dark:border-indigo-900/20 space-y-2.5">
        <h4 className="text-xs font-bold text-indigo-700 dark:text-indigo-400 uppercase tracking-wider">
          {lang === 'ar' ? 'ماذا ستحصل عليه في الترقية ؟' : 'What is included in the premium upgrade?'}
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
          {(config.premiumFeatures || []).map((feature: string, idx: number) => (
            <div key={idx} className="flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>{feature}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Plan Selection */}
      <div className="space-y-3">
        <label className="block text-xs text-slate-400 font-bold uppercase tracking-wider">
          {lang === 'ar' ? 'اختر باقة الاشتراك المناسبة لك:' : 'Select your subscription plan:'}
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {(config.plans || []).map((plan: any) => (
            <button
              key={plan.id}
              type="button"
              onClick={() => handlePlanChange(plan.id)}
              className={`relative p-4 rounded-2xl border text-right transition-all cursor-pointer overflow-hidden ${
                selectedPlanId === plan.id
                  ? 'border-indigo-600 bg-indigo-50/10 dark:bg-indigo-950/20 ring-1 ring-indigo-600'
                  : 'border-slate-200 dark:border-slate-800 text-slate-500 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-900'
              }`}
            >
              {selectedPlanId === plan.id && (
                <div className="absolute top-0 left-0 bg-indigo-600 text-white p-1 rounded-br-lg">
                  <Check className="w-3 h-3" />
                </div>
              )}
              <div className="flex justify-between items-start">
                <span className={`text-sm font-black ${selectedPlanId === plan.id ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-900 dark:text-white'}`}>
                  {plan.name}
                </span>
                <span className={`text-lg font-black ${selectedPlanId === plan.id ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-900 dark:text-white'}`}>
                  {plan.price} ج.م
                </span>
              </div>
              <p className="text-[10px] sm:text-xs text-slate-400 mt-1 leading-relaxed">
                {plan.description}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Payment Gateway Tabs */}
      <div className="space-y-3">
        <label className="block text-xs text-slate-400 font-bold">
          {lang === 'ar' ? `اختر وسيلة تحويل مصرية لتسديد مبلغ (${amount} ج.م):` : `Select Egyptian payment method (${amount} EGP):`}
        </label>
        
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          
          {config.vodafoneCashNumber && (
            <button
              type="button"
              onClick={() => setActiveTab('wallet')}
              className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all text-center cursor-pointer ${
                activeTab === 'wallet'
                  ? 'border-indigo-600 bg-indigo-50/10 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 font-bold'
                  : 'border-slate-200 dark:border-slate-800 text-slate-500 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <Wallet className="w-4 h-4" />
              <span className="text-[10px] sm:text-xs">{lang === 'ar' ? 'فودافون كاش' : 'E-Wallet'}</span>
            </button>
          )}

          {config.instaPayAddress && (
            <button
              type="button"
              onClick={() => setActiveTab('instapay')}
              className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all text-center cursor-pointer ${
                activeTab === 'instapay'
                  ? 'border-indigo-600 bg-indigo-50/10 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 font-bold'
                  : 'border-slate-200 dark:border-slate-800 text-slate-500 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <CreditCard className="w-4 h-4" />
              <span className="text-[10px] sm:text-xs">{lang === 'ar' ? 'إنستاباي' : 'InstaPay'}</span>
            </button>
          )}

          {config.fawryCode && (
            <button
              type="button"
              onClick={() => setActiveTab('fawry')}
              className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all text-center cursor-pointer ${
                activeTab === 'fawry'
                  ? 'border-indigo-600 bg-indigo-50/10 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 font-bold'
                  : 'border-slate-200 dark:border-slate-800 text-slate-500 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              <span className="text-[10px] sm:text-xs">{lang === 'ar' ? 'فوري / أمان' : 'Fawry Code'}</span>
            </button>
          )}

          {config.bankAccount && (
            <button
              type="button"
              onClick={() => setActiveTab('bank')}
              className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all text-center cursor-pointer ${
                activeTab === 'bank'
                  ? 'border-indigo-600 bg-indigo-50/10 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 font-bold'
                  : 'border-slate-200 dark:border-slate-800 text-slate-500 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <Landmark className="w-4 h-4" />
              <span className="text-[10px] sm:text-xs">{lang === 'ar' ? 'تحويل بنكي' : 'Bank Transfer'}</span>
            </button>
          )}

        </div>
      </div>

      {/* Instructions and Details Fields depending on active Tab */}
      <div className="bg-slate-50 dark:bg-slate-950/30 border border-slate-100 dark:border-slate-800/80 p-4.5 rounded-2xl space-y-4">
        
        {/* TAB 1: Mobile Wallets */}
        {activeTab === 'wallet' && (
          <div className="space-y-3">
            <div className="text-xs text-slate-500 leading-relaxed text-right space-y-1">
              <p className="font-bold text-slate-700 dark:text-slate-300">📱 طريقة الدفع عبر محافظ الجوال (فودافون / اتصالات / أورانج كاش):</p>
              <p>١. قم بتحويل مبلغ <span className="font-bold text-indigo-600 dark:text-indigo-400">{amount} جنيه مصري</span> إلى رقم المحفظة: <span className="font-mono font-bold text-slate-800 dark:text-white bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">{config.vodafoneCashNumber}</span></p>
              <p>٢. التقط لقطة شاشة (Screenshot) لتأكيد نجاح عملية التحويل.</p>
              <p>٣. املأ البيانات أدناه ليرسل طلب التحقق للأدمن.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div>
                <label className="block text-xs text-slate-400 font-bold mb-1.5">الرقم الذي قمت بالتحويل منه:</label>
                <input
                  type="text"
                  value={senderPhone}
                  onChange={(e) => setSenderPhone(e.target.value)}
                  placeholder="011XXXXXXXX"
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-left dir-ltr"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 font-bold mb-1.5">رقم المعاملة الفريد / المرجعي (مطلوب):</label>
                <input
                  type="text"
                  value={transactionId}
                  onChange={(e) => setTransactionId(e.target.value)}
                  placeholder="رقم المعاملة من رسالة فودافون كاش"
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-right"
                  required
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: InstaPay */}
        {activeTab === 'instapay' && (
          <div className="space-y-3">
            <div className="text-xs text-slate-500 leading-relaxed text-right space-y-1">
              <p className="font-bold text-slate-700 dark:text-slate-300">⚡ الدفع اللحظي عبر تطبيق InstaPay:</p>
              <p>١. افتح تطبيق إنستاباي وقم بالتحويل لعنوان الدفع (IPA): <span className="font-mono font-bold text-slate-800 dark:text-white bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">{config.instaPayAddress}</span></p>
              <p>٢. قم بتحويل القيمة بقيمة <span className="font-bold text-indigo-600 dark:text-indigo-400">{amount} ج.م</span>.</p>
              <p>٣. انسخ الرقم المرجعي أو رقم معاملة البنك المركزي المكون من ١٢ رقم.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div>
                <label className="block text-xs text-slate-400 font-bold mb-1.5">عنوان إنستاباي الخاص بك (أو اسمك):</label>
                <input
                  type="text"
                  value={senderAddress}
                  onChange={(e) => setSenderAddress(e.target.value)}
                  placeholder="name@instapay"
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-left dir-ltr"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 font-bold mb-1.5">الرقم المرجعي للمعاملة (Ref ID):</label>
                <input
                  type="text"
                  value={transactionId}
                  onChange={(e) => setTransactionId(e.target.value)}
                  placeholder="رقم المعاملة المرجعي"
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-right"
                  required
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: Fawry */}
        {activeTab === 'fawry' && (
          <div className="space-y-3">
            <div className="text-xs text-slate-500 leading-relaxed text-right space-y-1">
              <p className="font-bold text-slate-700 dark:text-slate-300">🧾 الدفع من فوري كود:</p>
              <p>١. اذهب لأي تاجر فوري واطلب "سداد خدمة دفع متنوعة" برقم الكود: <span className="font-mono font-bold text-slate-800 dark:text-white bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">{config.fawryCode}</span></p>
              <p>٢. ادفع مبلغ <span className="font-bold text-indigo-600 dark:text-indigo-400">{amount} ج.م</span> بالإضافة لعمولة الخدمة الضئيلة.</p>
              <p>٣. أدخل رقم الإيصال (رقم الفاتورة أو رقم التأكيد) الذي يظهر في الإيصال.</p>
            </div>

            <div className="pt-2">
              <label className="block text-xs text-slate-400 font-bold mb-1.5">رقم إيصال فوري (Receipt Number):</label>
              <input
                type="text"
                value={transactionId}
                onChange={(e) => setTransactionId(e.target.value)}
                placeholder="رقم الإيصال أو الكود الخاص بالعملية"
                className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-right"
                required
              />
            </div>
          </div>
        )}

        {/* TAB 4: Bank Transfer */}
        {activeTab === 'bank' && (
          <div className="space-y-3">
            <div className="text-xs text-slate-500 leading-relaxed text-right space-y-1">
              <p className="font-bold text-slate-700 dark:text-slate-300">🏛️ التحويل المباشر للحساب البنكي المصري:</p>
              <div className="whitespace-pre-wrap leading-relaxed bg-white dark:bg-slate-950/25 p-3 rounded-xl border border-slate-200/40 dark:border-slate-800/50 font-sans text-xs text-slate-800 dark:text-slate-300">
                {config.bankAccount}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div>
                <label className="block text-xs text-slate-400 font-bold mb-1.5">اسم المحول بالكامل بالبنك:</label>
                <input
                  type="text"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="الاسم الذي قمت بالتحويل منه"
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-right"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 font-bold mb-1.5">رقم أو مرجع التحويل الفريد:</label>
                <input
                  type="text"
                  value={transactionId}
                  onChange={(e) => setTransactionId(e.target.value)}
                  placeholder="مرجع المعاملة البنكية"
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-right"
                  required
                />
              </div>
            </div>
          </div>
        )}

        {/* Simulated Screenshot / Proof Image Upload (Drag and Drop) */}
        <div className="space-y-2 pt-2">
          <label className="block text-xs text-slate-400 font-bold">
            {lang === 'ar' ? 'إرفاق إيصال الدفع أو لقطة الشاشة (موصى به):' : 'Attach payment receipt or screenshot (Recommended):'}
          </label>
          
          <div 
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            className="border-2 border-dashed border-slate-200 dark:border-slate-800 hover:border-indigo-500 rounded-2xl p-5 text-center transition-all bg-white dark:bg-slate-950/20 relative cursor-pointer"
          >
            <input 
              type="file" 
              accept="image/*"
              onChange={handleFileChange}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
            
            {screenshotPreview ? (
              <div className="flex flex-col items-center justify-center space-y-2 relative z-10">
                <img src={screenshotPreview} alt="Screenshot preview" className="h-28 rounded-xl object-contain border border-slate-100 dark:border-slate-800 shadow-sm" />
                <div className="flex items-center gap-1.5 bg-slate-900 text-white text-[10px] font-bold py-1 px-3 rounded-lg shadow-sm">
                  <FileCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{screenshotFile?.name || 'receipt.png'}</span>
                  <button type="button" onClick={(e) => { e.stopPropagation(); clearScreenshot(); }} className="ml-1 text-slate-400 hover:text-white cursor-pointer">
                    <X className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center space-y-2">
                <Upload className="w-7 h-7 text-slate-400 dark:text-slate-600 animate-bounce" />
                <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  {lang === 'ar' ? 'اسحب وأفلت صورة الإيصال هنا أو انقر للتصفح' : 'Drag and drop screenshot here, or tap to browse'}
                </p>
                <p className="text-[10px] text-slate-400">
                  {lang === 'ar' ? 'صيغ الصور المدعومة: PNG, JPG, JPEG (بحد أقصى ٥ ميجابايت)' : 'Supported formats: PNG, JPG, JPEG (Max 5MB)'}
                </p>
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Errors & Submit */}
      {error && (
        <div className="p-3.5 bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/40 rounded-xl text-xs text-rose-600 dark:text-rose-400 flex items-start gap-2">
          <ShieldAlert className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <span className="flex-1 leading-relaxed">{error}</span>
        </div>
      )}

      <div className="flex gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
        <button
          type="button"
          onClick={handleSubmit}
          disabled={loading || !transactionId}
          className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs sm:text-sm font-bold transition-all shadow-lg shadow-indigo-600/10 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
        >
          {loading ? (
            <span className="inline-block animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
          ) : (
            <>
              <Check className="w-4 h-4" />
              <span>{lang === 'ar' ? 'إرسال طلب تفعيل ميزات بريميوم' : 'Submit Activation Request'}</span>
            </>
          )}
        </button>
      </div>

    </div>
  );
}
