import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  Users, 
  Wallet, 
  Search, 
  AlertCircle, 
  CheckCircle, 
  XCircle, 
  Clock, 
  Eye, 
  DollarSign,
  Coins,
  ArrowLeftRight,
  RefreshCw,
  TrendingUp,
  Sliders,
  Sparkles,
  Trophy,
  BookOpen,
  BarChart3,
  Settings,
  Trash2,
  X,
  Save,
  Info
} from 'lucide-react';

interface AdminPanelProps {
  lang: 'ar' | 'en';
  adminEmail: string;
}

export default function AdminPanel({ lang, adminEmail }: AdminPanelProps) {
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterTab, setFilterTab] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Users management additions
  const [adminTab, setAdminTab] = useState<'dashboard' | 'payments' | 'users' | 'notifications' | 'config'>('dashboard');
  const [users, setUsers] = useState<any[]>([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [usersSearchQuery, setUsersSearchQuery] = useState('');
  const [selectedPayments, setSelectedPayments] = useState<string[]>([]);

  // Platform Config
  const [plans, setPlans] = useState<any[]>([]);
  const [features, setFeatures] = useState<any[]>([]);
  const [premiumFeatures, setPremiumFeatures] = useState<string[]>([]);
  const [instaPayAddress, setInstaPayAddress] = useState('');
  const [fawryCode, setFawryCode] = useState('');
  const [bankAccount, setBankAccount] = useState('');
  const [vodafoneCashNumber, setVodafoneCashNumber] = useState('');
  const [editingFeature, setEditingFeature] = useState('');
  const [isSavingConfig, setIsSavingConfig] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  // Notifications state
  const [notifTitle, setNotifTitle] = useState('');
  const [notifMessage, setNotifMessage] = useState('');
  const [sendingNotif, setSendingNotif] = useState(false);

  // Dashboard stats
  const totalUsers = users.length;
  const pendingRequests = payments.filter(p => p.status === 'pending').length;
  const totalPremiumUsers = users.filter(u => u.isPremium).length;
  const [toggleLoadingEmail, setToggleLoadingEmail] = useState<string | null>(null);

  const fetchPayments = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/admin/payments?adminEmail=${encodeURIComponent(adminEmail)}`);
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch payment requests.');
      }
      setPayments(data.payments || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    setUsersLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/admin/users?adminEmail=${encodeURIComponent(adminEmail)}`);
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch registered students.');
      }
      setUsers(data.users || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setUsersLoading(false);
    }
  };

  const fetchPlatformConfig = async () => {
    try {
      const response = await fetch('/api/config');
      if (response.ok) {
        const data = await response.json();
        setPlans(data.config.plans || []);
        setFeatures(data.config.features || []);
        setPremiumFeatures(data.config.premiumFeatures || []);
        setInstaPayAddress(data.config.instaPayAddress || '');
        setFawryCode(data.config.fawryCode || '');
        setBankAccount(data.config.bankAccount || '');
        setVodafoneCashNumber(data.config.vodafoneCashNumber || '');
      }
    } catch (err) {
      console.error('Failed to fetch platform config');
    }
  };

  useEffect(() => {
    fetchPayments();
    fetchUsers();
    fetchPlatformConfig();
  }, [adminEmail]);

  const handleTogglePremium = async (targetEmail: string) => {
    setToggleLoadingEmail(targetEmail);
    setFeedback(null);
    try {
      const response = await fetch('/api/admin/users/toggle-premium', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adminEmail, targetEmail }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to toggle premium status.');
      }
      setFeedback(data.message || 'تم تحديث حالة بريميوم بنجاح.');
      fetchUsers();
      // Also refresh payments since user premium state might have updated
      fetchPayments();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setToggleLoadingEmail(null);
    }
  };

  const handleApprove = async (paymentId: string) => {
    setActionLoading(paymentId);
    setFeedback(null);
    try {
      const response = await fetch('/api/admin/payments/approve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adminEmail, paymentId }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to approve payment.');
      }
      setFeedback(data.message || 'تم تفعيل حساب الطالب بنجاح.');
      // Refresh both
      fetchPayments();
      fetchUsers();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (paymentId: string) => {
    setActionLoading(paymentId);
    setFeedback(null);
    try {
      const response = await fetch('/api/admin/payments/reject', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adminEmail, paymentId }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to reject payment.');
      }
      setFeedback('تم رفض الطلب بنجاح.');
      // Refresh list
      fetchPayments();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setActionLoading(null);
    }
  };

  const handleBulkDeletePayments = async () => {
    if (selectedPayments.length === 0) return;
    if (!window.confirm(lang === 'ar' ? 'هل أنت متأكد من حذف الطلبات المحددة؟' : 'Are you sure you want to delete the selected requests?')) return;
    
    setActionLoading('bulk-delete');
    try {
      const response = await fetch('/api/admin/payments/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adminEmail, paymentIds: selectedPayments })
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to delete payments.');
      }
      setFeedback('تم حذف الطلبات بنجاح.');
      setSelectedPayments([]);
      fetchPayments();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setActionLoading(null);
    }
  };

  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);

  const handleBulkDeleteUsers = async () => {
    if (selectedUsers.length === 0) return;
    if (!window.confirm(lang === 'ar' ? 'هل أنت متأكد من حذف المستخدمين المحددين؟' : 'Are you sure you want to delete the selected users?')) return;
    
    setUsersLoading(true);
    try {
      const response = await fetch('/api/admin/users/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adminEmail, userEmails: selectedUsers })
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to delete users.');
      }
      setFeedback('تم حذف المستخدمين بنجاح.');
      setSelectedUsers([]);
      fetchUsers();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setUsersLoading(false);
    }
  };

  const handleSendNotification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!notifTitle || !notifMessage) return;

    setSendingNotif(true);
    setFeedback(null);
    try {
      const response = await fetch('/api/admin/notifications/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adminEmail, title: notifTitle, message: notifMessage }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to send notification.');
      setFeedback(lang === 'ar' ? 'تم إرسال الإشعار لجميع الطلاب بنجاح! ✅' : 'Notification broadcasted successfully! ✅');
      setNotifTitle('');
      setNotifMessage('');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSendingNotif(false);
    }
  };

  const handleAddFeature = () => {
    if (!editingFeature.trim()) return;
    setPremiumFeatures(prev => [...prev, editingFeature.trim()]);
    setEditingFeature('');
  };

  const handleRemoveFeature = (index: number) => {
    setPremiumFeatures(prev => prev.filter((_, i) => i !== index));
  };

  const handleApproveUser = async (targetEmail: string) => {
    setActionLoading(targetEmail);
    setFeedback(null);
    try {
      const response = await fetch('/api/admin/users/approve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adminEmail, targetEmail }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to approve user.');
      }
      setFeedback(data.message || 'تمت الموافقة على الطالب بنجاح.');
      fetchUsers();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setActionLoading(null);
    }
  };

  const handleUpdateConfig = async () => {
    setIsSavingConfig(true);
    setFeedback(null);
    try {
      const response = await fetch('/api/admin/config/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          adminEmail,
          plans,
          features,
          premiumFeatures,
          instaPayAddress,
          fawryCode,
          bankAccount,
          vodafoneCashNumber
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to update config');
      setFeedback(lang === 'ar' ? 'تم تحديث إعدادات المنصة بنجاح.' : 'Platform settings updated successfully.');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsSavingConfig(false);
    }
  };

  const handleDeleteUser = async (userEmail: string) => {
    if (!window.confirm(lang === 'ar' ? 'هل أنت متأكد من حذف هذا الطالب نهائياً؟' : 'Are you sure you want to delete this student permanently?')) return;

    try {
      const response = await fetch('/api/admin/users/delete-single', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adminEmail, targetEmail: userEmail }),
      });
      if (!response.ok) throw new Error('Failed to delete user');
      setUsers(users.filter(u => u.email !== userEmail));
      setFeedback(lang === 'ar' ? 'تم حذف الطالب بنجاح.' : 'Student deleted successfully.');
    } catch (err: any) {
      setError(err.message);
    }
  };

  // Calculate platform summary statistics
  const totalRequests = payments.length;
  // Removed redundant pendingRequests definition here
  const approvedRequests = payments.filter(p => p.status === 'approved').length;
  
  // Search and Filter Payments
  const filteredPayments = payments.filter((pay) => {
    const matchesSearch = 
      pay.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pay.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pay.transactionId.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesFilter = filterTab === 'all' || pay.status === filterTab;

    return matchesSearch && matchesFilter;
  });

  const getMethodBadge = (method: string) => {
    switch (method) {
      case 'egyptian_wallet':
        return { text: lang === 'ar' ? 'محفظة إلكترونية' : 'E-Wallet', color: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400 border border-emerald-200/50' };
      case 'instapay':
        return { text: 'إنستاباي InstaPay', color: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/40 dark:text-indigo-400 border border-indigo-200/50' };
      case 'fawry':
        return { text: lang === 'ar' ? 'فوري وأمان' : 'Fawry Code', color: 'bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-400 border border-amber-200/50' };
      case 'bank_transfer':
        return { text: lang === 'ar' ? 'تحويل بنكي مصري' : 'Bank Transfer', color: 'bg-sky-100 text-sky-800 dark:bg-sky-950/40 dark:text-sky-400 border border-sky-200/50' };
      default:
        return { text: method, color: 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300' };
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 md:p-6 border border-slate-100 dark:border-slate-800 shadow-sm text-right dir-rtl space-y-6">
      
      {/* Title block */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-indigo-500" />
            <span>{lang === 'ar' ? 'لوحة تحكم أدمن ناجح' : 'Nagih Admin Dashboard'}</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {lang === 'ar' ? `مرحبًا بك في لوحة تحكم الإدارة (${adminEmail}) • يمكنك مراجعة وتفعيل اشتراكات الطلاب وإدارة المستخدمين.` : `Welcome Admin (${adminEmail}) • Review & verify subscriptions & manage registered users.`}
          </p>
        </div>
        
        <button
          onClick={() => {
            fetchPayments();
            fetchUsers();
          }}
          disabled={loading || usersLoading}
          className="px-3 py-1.5 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading || usersLoading ? 'animate-spin' : ''}`} />
          <span>{lang === 'ar' ? 'تحديث البيانات 🔄' : 'Refresh'}</span>
        </button>
      </div>

      {/* Main Tab Switcher */}
      <div className="flex border-b border-slate-100 dark:border-slate-800 gap-1 sm:gap-4 overflow-x-auto pb-1">
        <button
          onClick={() => setAdminTab('dashboard')}
          className={`flex items-center gap-2 pb-3 px-3 sm:px-4 text-xs sm:text-sm font-black transition-colors relative cursor-pointer shrink-0 ${
            adminTab === 'dashboard' 
              ? 'text-indigo-600 dark:text-indigo-400 border-b-2 border-indigo-600 dark:border-indigo-400' 
              : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
          }`}
        >
          <BarChart3 className="w-4 h-4 text-indigo-500" />
          <span>{lang === 'ar' ? 'لوحة البيانات 📊' : 'Dashboard 📊'}</span>
        </button>

        <button
          onClick={() => setAdminTab('payments')}
          className={`flex items-center gap-2 pb-3 px-3 sm:px-4 text-xs sm:text-sm font-black transition-colors relative cursor-pointer shrink-0 ${
            adminTab === 'payments' 
              ? 'text-indigo-600 dark:text-indigo-400 border-b-2 border-indigo-600 dark:border-indigo-400' 
              : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
          }`}
        >
          <Wallet className="w-4 h-4 text-indigo-500" />
          <span>{lang === 'ar' ? 'طلبات الدفع والاشتراك 💳' : 'Payment Requests 💳'}</span>
          {pendingRequests > 0 && (
            <span className="bg-amber-500 text-white text-[10px] px-1.5 py-0.5 rounded-full font-mono font-bold animate-pulse">
              {pendingRequests}
            </span>
          )}
        </button>

        <button
          onClick={() => setAdminTab('users')}
          className={`flex items-center gap-2 pb-3 px-3 sm:px-4 text-xs sm:text-sm font-black transition-colors relative cursor-pointer shrink-0 ${
            adminTab === 'users' 
              ? 'text-indigo-600 dark:text-indigo-400 border-b-2 border-indigo-600 dark:border-indigo-400' 
              : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
          }`}
        >
          <Users className="w-4 h-4 text-indigo-500" />
          <span>{lang === 'ar' ? 'المستخدمين بالمنصة 👥' : 'Registered Users 👥'}</span>
          <span className="bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[10px] px-1.5 py-0.5 rounded-full font-mono font-bold">
            {users.length}
          </span>
        </button>

        <button
          onClick={() => setAdminTab('notifications')}
          className={`flex items-center gap-2 pb-3 px-3 sm:px-4 text-xs sm:text-sm font-black transition-colors relative cursor-pointer shrink-0 ${
            adminTab === 'notifications' 
              ? 'text-indigo-600 dark:text-indigo-400 border-b-2 border-indigo-600 dark:border-indigo-400' 
              : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
          }`}
        >
          <AlertCircle className="w-4 h-4 text-indigo-500" />
          <span>{lang === 'ar' ? 'إرسال إشعارات 📢' : 'Broadcast Alerts 📢'}</span>
        </button>

        <button
          onClick={() => setAdminTab('config')}
          className={`flex items-center gap-2 pb-3 px-3 sm:px-4 text-xs sm:text-sm font-black transition-colors relative cursor-pointer shrink-0 ${
            adminTab === 'config' 
              ? 'text-indigo-600 dark:text-indigo-400 border-b-2 border-indigo-600 dark:border-indigo-400' 
              : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
          }`}
        >
          <Settings className="w-4 h-4 text-slate-500" />
          <span>{lang === 'ar' ? 'إعدادات المنصة ⚙️' : 'Platform Config ⚙️'}</span>
        </button>
      </div>

      {/* Analytics Statistics Row */}
      {adminTab === 'dashboard' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-slate-50 dark:bg-slate-950/30 p-5 rounded-2xl border border-slate-100 dark:border-slate-800/80">
              <h4 className="text-xs text-slate-400 font-bold uppercase mb-1">{lang === 'ar' ? 'إجمالي المستخدمين' : 'Total Users'}</h4>
              <p className="text-3xl font-black text-slate-900 dark:text-white font-mono">{totalUsers}</p>
            </div>
            <div className="bg-amber-50/50 dark:bg-amber-950/20 p-5 rounded-2xl border border-amber-100/50 dark:border-amber-900/40">
              <h4 className="text-xs text-amber-600 dark:text-amber-400 font-bold uppercase mb-1">{lang === 'ar' ? 'طلاب بانتظار التفعيل' : 'Pending Activation'}</h4>
              <p className="text-3xl font-black text-amber-600 dark:text-amber-400 font-mono">
                {users.filter(u => !u.isApproved).length}
              </p>
            </div>
            <div className="bg-slate-50 dark:bg-slate-950/30 p-5 rounded-2xl border border-slate-100 dark:border-slate-800/80">
              <h4 className="text-xs text-slate-400 font-bold uppercase mb-1">{lang === 'ar' ? 'طلبات الدفع المعلقة' : 'Pending Payments'}</h4>
              <p className="text-3xl font-black text-amber-500 font-mono">{pendingRequests}</p>
            </div>
            <div className="bg-slate-50 dark:bg-slate-950/30 p-5 rounded-2xl border border-slate-100 dark:border-slate-800/80">
              <h4 className="text-xs text-slate-400 font-bold uppercase mb-1">{lang === 'ar' ? 'مشتركين بريميوم' : 'Premium Subscribers'}</h4>
              <p className="text-3xl font-black text-emerald-500 font-mono">{totalPremiumUsers}</p>
            </div>
          </div>

          {/* Students Pending Activation Section */}
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
              <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                <Users className="w-5 h-5 text-amber-500" />
                <span>{lang === 'ar' ? 'طلاب بانتظار التفعيل والموافقة 👥' : 'Students Pending Approval'}</span>
              </h3>
              <span className="bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-400 text-xs px-2.5 py-1 rounded-full font-black font-mono">
                {users.filter(u => !u.isApproved).length}
              </span>
            </div>
            
            {users.filter(u => !u.isApproved).length === 0 ? (
              <div className="py-12 text-center text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl bg-slate-50/40 dark:bg-slate-950/10">
                <p className="text-xs font-bold">{lang === 'ar' ? 'لا يوجد أي طلاب بانتظار الموافقة حالياً 🎉 الجميع مفعل!' : 'No students pending approval right now!'}</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {users.filter(u => !u.isApproved).map(u => (
                  <div key={u.email} className="bg-amber-50/30 dark:bg-amber-950/10 border border-amber-200/60 dark:border-amber-900/40 p-5 rounded-2xl flex flex-col justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                          <span>{u.username}</span>
                        </h4>
                        <span className="text-[10px] bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-400 px-2 py-0.5 rounded-md font-bold">
                          {lang === 'ar' ? 'ينتظر التفعيل' : 'Pending'}
                        </span>
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1 bg-white/50 dark:bg-slate-950/30 p-3 rounded-xl border border-slate-100 dark:border-slate-800/60">
                        <p>📧 الإيميل: <span className="font-mono font-bold text-slate-800 dark:text-white">{u.email}</span></p>
                        <p>📞 رقم الهاتف: <span className="font-mono font-bold text-slate-800 dark:text-white">{u.phoneNumber}</span></p>
                        <p>🏫 المدرسة: <span className="font-bold text-slate-800 dark:text-white">{u.schoolName}</span></p>
                        <p>📐 الشعبة: <span className="font-bold text-slate-800 dark:text-white">{u.section?.replace('_', ' ')}</span></p>
                      </div>
                    </div>
                    
                    <div className="flex gap-2 w-full pt-2 border-t border-amber-200/40">
                      {/* Explicit big Green button for approving */}
                      <button
                        onClick={() => handleApproveUser(u.email)}
                        disabled={actionLoading === u.email}
                        className="flex-1 py-2 px-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl transition-all shadow-sm flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40"
                      >
                        {actionLoading === u.email ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle className="w-3.5 h-3.5" />}
                        <span>{lang === 'ar' ? 'قبول وتفعيل الحساب ✅' : 'Approve Student'}</span>
                      </button>
                      
                      {/* Explicit big Red button for rejecting (deleting) */}
                      <button
                        onClick={() => handleDeleteUser(u.email)}
                        disabled={actionLoading === u.email}
                        className="py-2 px-3 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/20 dark:hover:bg-rose-950/40 text-rose-600 dark:text-rose-400 border border-rose-100 dark:border-rose-900/30 text-xs font-bold rounded-xl transition-all cursor-pointer disabled:opacity-40 flex items-center justify-center gap-1.5"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>{lang === 'ar' ? 'رفض وحذف ❌' : 'Reject & Delete'}</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Main Tab Content */}
      {adminTab === 'payments' && (
        <>
           <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-50 dark:bg-slate-950/20 p-3 rounded-2xl border border-slate-100 dark:border-slate-800/80 mb-6">
            
            {/* Filter Buttons */}
            <div className="flex gap-1 bg-white dark:bg-slate-900 p-1 rounded-xl border border-slate-200/40 dark:border-slate-800/80 w-full sm:w-auto">
              {(['all', 'pending', 'approved', 'rejected'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setFilterTab(tab)}
                  className={`flex-1 sm:flex-none px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    filterTab === tab
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'
                  }`}
                >
                  {tab === 'all' && (lang === 'ar' ? 'الكل' : 'All')}
                  {tab === 'pending' && (lang === 'ar' ? 'معلق ⏳' : 'Pending')}
                  {tab === 'approved' && (lang === 'ar' ? 'مقبول ✅' : 'Approved')}
                  {tab === 'rejected' && (lang === 'ar' ? 'مرفوض ❌' : 'Rejected')}
                </button>
              ))}
            </div>

            {/* Search Bar */}
            <div className="relative w-full sm:w-72">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={lang === 'ar' ? 'ابحث عن طالب، إيميل، أو رقم المعاملة...' : 'Search Name, Email, TXN...'}
                className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl py-2 pl-3 pr-9 text-xs focus:outline-none focus:border-indigo-500 text-right dir-rtl"
              />
              <Search className="w-4 h-4 text-slate-400 absolute top-2.5 right-3" />
            </div>
          </div>

          <div className="space-y-4">
            {loading ? (
              <div className="py-12 text-center text-slate-400 flex flex-col items-center justify-center gap-2">
                <RefreshCw className="w-6 h-6 animate-spin text-indigo-500" />
                <span className="text-xs">{lang === 'ar' ? 'جاري تحميل الطلبات الدراسية...' : 'Loading payment requests...'}</span>
              </div>
            ) : filteredPayments.length === 0 ? (
              <div className="py-12 text-center text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
                <AlertCircle className="w-7 h-7 mx-auto mb-2 text-slate-500" />
                <p className="text-xs font-bold italic">{lang === 'ar' ? 'لا توجد طلبات دفع متطابقة.' : 'No payment requests matched.'}</p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredPayments.map((pay) => {
                  const badge = getMethodBadge(pay.paymentMethod);
                  const isPending = pay.status === 'pending';
                  const isApproved = pay.status === 'approved';
                  const isRejected = pay.status === 'rejected';
                  const isSelected = selectedPayments.includes(pay.id);

                  return (
                    <div 
                      key={pay.id}
                      className={`border rounded-2xl p-5 bg-white dark:bg-slate-900 transition-all ${
                        isPending 
                          ? 'border-amber-200 dark:border-amber-950/60 shadow-md shadow-amber-50/20 dark:shadow-none' 
                          : isApproved
                          ? 'border-emerald-200 dark:border-emerald-900/40'
                          : 'border-rose-100 dark:border-rose-900/40'
                      }`}
                    >
                      <div className="flex items-start gap-4">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => {
                            setSelectedPayments(prev => 
                              isSelected ? prev.filter(id => id !== pay.id) : [...prev, pay.id]
                            );
                          }}
                          className="mt-1"
                        />
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 flex-1">
                          
                          {/* Left details */}
                          <div className="space-y-2 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${badge.color}`}>
                                {badge.text}
                              </span>
                              <h4 className="text-sm font-black text-slate-900 dark:text-white">{pay.username}</h4>
                              <span className="text-[10px] text-slate-400 font-mono">({pay.email})</span>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                              <p>رقم العملية الفريد: <span className="font-mono font-bold text-slate-700 dark:text-slate-300">{pay.transactionId}</span></p>
                              <p>قيمة المبلغ المستلم: <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">{pay.amount} ج.م</span></p>
                              {pay.phoneNumber && (
                                <p>المحفظة / الحساب المرسل: <span className="font-mono font-bold text-slate-700 dark:text-slate-300">{pay.phoneNumber}</span></p>
                              )}
                              <p>تاريخ الطلب: <span>{new Date(pay.createdAt).toLocaleString('ar-EG')}</span></p>
                              <p>العنوان (IP): <span className="font-mono">{pay.ip || '---'}</span></p>
                              <p>الموقع (GPS): <span className="text-indigo-500 font-bold">{pay.location || 'Egypt'}</span></p>
                            </div>

                            {pay.imageUrl && (
                              <div className="mt-3 relative w-full sm:w-48 aspect-video rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 group">
                                <img 
                                  src={pay.imageUrl} 
                                  alt="Payment Proof" 
                                  className="w-full h-full object-cover"
                                  referrerPolicy="no-referrer"
                                />
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                  <button 
                                    onClick={() => setSelectedImage(pay.imageUrl!)}
                                    className="p-2 bg-white/20 backdrop-blur-md rounded-full text-white cursor-pointer"
                                  >
                                    <Info className="w-5 h-5" />
                                  </button>
                                </div>
                              </div>
                            )}

                            <div className="flex flex-wrap gap-2 pt-1">
                              {pay.imageUrl && (
                                <button
                                  onClick={() => setSelectedImage(pay.imageUrl!)}
                                  className="px-2.5 py-1 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 text-[10px] font-black rounded-lg border border-indigo-100 dark:border-indigo-900/40 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 transition-all cursor-pointer flex items-center gap-1"
                                >
                                  <Info className="w-3 h-3" />
                                  <span>{lang === 'ar' ? 'عرض إيصال التحويل (صورة) 🖼️' : 'View Transfer Screenshot 🖼️'}</span>
                                </button>
                              )}
                              {pay.location && pay.location !== 'Egypt' && (
                                <a
                                  href={`https://www.google.com/maps?q=${pay.location}`}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="px-2.5 py-1 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 text-[10px] font-black rounded-lg border border-emerald-100 dark:border-emerald-900/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 transition-all cursor-pointer flex items-center gap-1"
                                >
                                  <Info className="w-3 h-3" />
                                  <span>{lang === 'ar' ? 'عرض الموقع على الخريطة 🗺️' : 'View on Maps 🗺️'}</span>
                                </a>
                              )}
                            </div>

                            {pay.notes && (
                              <div className="text-xs bg-slate-50 dark:bg-slate-950/40 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800/60 text-slate-600 dark:text-slate-400">
                                {pay.notes}
                              </div>
                            )}
                          </div>

                          {/* Right interactive actions */}
                          <div className="flex items-center gap-2 shrink-0 w-full md:w-auto border-t md:border-t-0 pt-3 md:pt-0">
                            
                            {isPending ? (
                              <div className="flex gap-2 w-full md:w-auto">
                                
                                {/* Approve Button */}
                                <button
                                  onClick={() => handleApprove(pay.id)}
                                  disabled={actionLoading !== null}
                                  className="flex-1 md:flex-none px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl transition-all shadow-sm flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40"
                                >
                                  <CheckCircle className="w-3.5 h-3.5" />
                                  <span>موافقة وتفعيل البريميوم ✅</span>
                                </button>

                                {/* Reject Button */}
                                <button
                                  onClick={() => handleReject(pay.id)}
                                  disabled={actionLoading !== null}
                                  className="flex-1 md:flex-none px-3 py-2 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/20 dark:hover:bg-rose-950/40 text-rose-600 dark:text-rose-400 border border-rose-100 dark:border-rose-900/30 text-xs font-bold rounded-xl transition-all cursor-pointer disabled:opacity-40"
                                >
                                  <XCircle className="w-3.5 h-3.5" />
                                  <span>رفض المعاملة ❌</span>
                                </button>

                              </div>
                            ) : (
                              <div className="flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg">
                                {isApproved && (
                                  <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                                    <CheckCircle className="w-4 h-4" />
                                    <span>مقبول ومفعّل ✓</span>
                                  </span>
                                )}
                                {isRejected && (
                                  <span className="text-rose-600 dark:text-rose-400 flex items-center gap-1">
                                    <XCircle className="w-4 h-4" />
                                    <span>طلب مرفوض ✗</span>
                                  </span>
                                )}
                              </div>
                            )}

                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}

      {adminTab === 'users' && (
        <div className="space-y-4">
          <div className="relative">
            <input
              type="text"
              value={usersSearchQuery}
              onChange={(e) => setUsersSearchQuery(e.target.value)}
              placeholder={lang === 'ar' ? 'ابحث باسم الطالب أو الإيميل...' : 'Search by name or email...'}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-2xl py-3 px-4 text-xs focus:outline-none focus:border-indigo-500"
            />
          </div>
          
          <div className="overflow-x-auto rounded-3xl border border-slate-100 dark:border-slate-800">
            <table className="w-full text-start text-xs">
              <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500 font-bold uppercase tracking-wider">
                <tr>
                  <th className="px-4 py-3 text-start">{lang === 'ar' ? 'الطالب' : 'Student'}</th>
                  <th className="px-4 py-3 text-start">{lang === 'ar' ? 'النظام/الشعبة' : 'System/Section'}</th>
                  <th className="px-4 py-3 text-start">{lang === 'ar' ? 'المعلومات التقنية' : 'Tech Info'}</th>
                  <th className="px-4 py-3 text-start">{lang === 'ar' ? 'الحالة' : 'Status'}</th>
                  <th className="px-4 py-3 text-start">{lang === 'ar' ? 'إجراءات' : 'Actions'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {users.filter(u => u.username.toLowerCase().includes(usersSearchQuery.toLowerCase()) || u.email.toLowerCase().includes(usersSearchQuery.toLowerCase())).map(u => (
                  <tr key={u.email} className={`hover:bg-slate-50/50 dark:hover:bg-slate-900/50 transition-colors ${!u.isApproved ? 'bg-amber-50/30 dark:bg-amber-950/10' : ''}`}>
                    <td className="px-4 py-4">
                      <div className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        {u.username}
                        {!u.isApproved && (
                          <span className="px-1.5 py-0.5 bg-amber-100 text-amber-700 text-[8px] rounded uppercase font-black animate-pulse">
                            {lang === 'ar' ? 'ينتظر الموافقة' : 'Pending'}
                          </span>
                        )}
                      </div>
                      <div className="text-slate-400 text-[10px]">{u.email}</div>
                      <div className="text-slate-400 text-[10px]">{u.phoneNumber}</div>
                    </td>
                    <td className="px-4 py-4 text-slate-600 dark:text-slate-300 capitalize">
                      {u.system?.replace('_', ' ')} / {u.section?.replace('_', ' ')}
                    </td>
                    <td className="px-4 py-4">
                      <div className="text-[10px] text-slate-500">IP: {u.ip || 'Unknown'}</div>
                      <div className="text-[10px] text-slate-500">Loc: {u.location || 'Unknown'}</div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex flex-col gap-1">
                        <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold ${u.isPremium ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                          {u.isPremium ? (lang === 'ar' ? 'بريميوم ⭐' : 'Premium ⭐') : (lang === 'ar' ? 'عادي' : 'Free')}
                        </span>
                        <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold ${u.isApproved ? 'bg-blue-100 text-blue-700' : 'bg-amber-100 text-amber-700'}`}>
                          {u.isApproved ? (lang === 'ar' ? 'مفعل ✓' : 'Approved ✓') : (lang === 'ar' ? 'معلق ⏳' : 'Pending ⏳')}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        {!u.isApproved && (
                          <button 
                            onClick={() => handleApproveUser(u.email)}
                            disabled={actionLoading === u.email}
                            className="p-1.5 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 rounded-lg transition-colors cursor-pointer"
                            title={lang === 'ar' ? 'الموافقة على الطالب' : 'Approve Student'}
                          >
                            {actionLoading === u.email ? <RefreshCw className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                          </button>
                        )}
                        <button 
                          onClick={() => handleTogglePremium(u.email)}
                          className={`p-1.5 rounded-lg transition-colors cursor-pointer ${u.isPremium ? 'text-amber-500 hover:bg-amber-50' : 'text-slate-400 hover:bg-slate-100'}`}
                          title={lang === 'ar' ? 'تفعيل/إلغاء بريميوم' : 'Toggle Premium'}
                        >
                          <Sparkles className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleDeleteUser(u.email)}
                          className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg transition-colors cursor-pointer"
                          title={lang === 'ar' ? 'حذف الطالب' : 'Delete Student'}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {adminTab === 'config' && (
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6 text-start">
            <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-indigo-500" />
              <span>{lang === 'ar' ? 'إدارة الأسعار والمميزات ⭐' : 'Pricing & Features Management ⭐'}</span>
            </h3>

            <div className="space-y-4">
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-2">
                {lang === 'ar' ? 'باقات الاشتراك (التحكم في الأسعار):' : 'Subscription Plans (Pricing Control):'}
              </label>
              <div className="grid grid-cols-1 gap-4">
                {plans.map((plan, idx) => (
                  <div key={plan.id} className="p-4 bg-slate-50 dark:bg-slate-950/40 rounded-2xl border border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row gap-4 items-end sm:items-center">
                    <div className="flex-1 space-y-1 w-full">
                      <label className="text-[10px] font-bold text-slate-400">{plan.name}</label>
                      <input
                        type="text"
                        value={plan.name}
                        onChange={(e) => {
                          const newPlans = [...plans];
                          newPlans[idx].name = e.target.value;
                          setPlans(newPlans);
                        }}
                        className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg py-1.5 px-3 text-xs focus:border-indigo-500"
                      />
                    </div>
                    <div className="w-24 space-y-1">
                      <label className="text-[10px] font-bold text-slate-400">{lang === 'ar' ? 'السعر (ج.م):' : 'Price (EGP):'}</label>
                      <input
                        type="number"
                        value={plan.price}
                        onChange={(e) => {
                          const newPlans = [...plans];
                          newPlans[idx].price = Number(e.target.value);
                          setPlans(newPlans);
                        }}
                        className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg py-1.5 px-3 text-xs focus:border-indigo-500 font-mono"
                      />
                    </div>
                    <div className="flex-1 space-y-1 w-full">
                      <label className="text-[10px] font-bold text-slate-400">{lang === 'ar' ? 'الوصف:' : 'Description:'}</label>
                      <input
                        type="text"
                        value={plan.description}
                        onChange={(e) => {
                          const newPlans = [...plans];
                          newPlans[idx].description = e.target.value;
                          setPlans(newPlans);
                        }}
                        className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg py-1.5 px-3 text-xs focus:border-indigo-500"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-2">
                {lang === 'ar' ? 'تخصيص مميزات المنصة (مجاني vs بريميوم):' : 'Customize Platform Features (Free vs Premium):'}
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {features.map((feature, idx) => (
                  <div key={feature.id} className="p-3 bg-slate-50 dark:bg-slate-950/40 rounded-xl border border-slate-100 dark:border-slate-800 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="p-2 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg text-indigo-500">
                        <Sliders className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-900 dark:text-white">{lang === 'ar' ? feature.nameAr : feature.nameEn}</p>
                        <p className="text-[10px] text-slate-500">{feature.id}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        const newFeatures = [...features];
                        newFeatures[idx].isPremium = !newFeatures[idx].isPremium;
                        setFeatures(newFeatures);
                      }}
                      className={`px-3 py-1 rounded-lg text-[10px] font-black transition-all cursor-pointer ${
                        feature.isPremium 
                          ? 'bg-amber-100 text-amber-700 border border-amber-200' 
                          : 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                      }`}
                    >
                      {feature.isPremium ? (lang === 'ar' ? 'بريميوم ⭐' : 'Premium ⭐') : (lang === 'ar' ? 'مجاني ✅' : 'Free ✅')}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">{lang === 'ar' ? 'رقم فودافون كاش:' : 'Vodafone Cash Number:'}</label>
                <input
                  type="text"
                  value={vodafoneCashNumber}
                  onChange={(e) => setVodafoneCashNumber(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-indigo-500 transition-all text-start"
                />
              </div>
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">{lang === 'ar' ? 'عنوان إنستا باي:' : 'InstaPay Address:'}</label>
                <input
                  type="text"
                  value={instaPayAddress}
                  onChange={(e) => setInstaPayAddress(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-indigo-500 transition-all text-start"
                />
              </div>
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">{lang === 'ar' ? 'كود فوري:' : 'Fawry Code:'}</label>
                <input
                  type="text"
                  value={fawryCode}
                  onChange={(e) => setFawryCode(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-indigo-500 transition-all text-start"
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">{lang === 'ar' ? 'بيانات الحساب البنكي:' : 'Bank Account Details:'}</label>
                <input
                  type="text"
                  value={bankAccount}
                  onChange={(e) => setBankAccount(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-indigo-500 transition-all text-start"
                />
              </div>
            </div>

            <div className="space-y-4">
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">{lang === 'ar' ? 'قائمة المميزات الحالية:' : 'Current Features List:'}</label>
              <div className="flex flex-wrap gap-2">
                {premiumFeatures.map((f, i) => (
                  <span key={i} className="px-3 py-1 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 text-[10px] font-bold rounded-full border border-indigo-100 dark:border-indigo-900/50 flex items-center gap-1.5">
                    {f}
                    <button onClick={() => handleRemoveFeature(i)} className="hover:text-rose-500 cursor-pointer"><X className="w-3 h-3" /></button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={editingFeature}
                  onChange={(e) => setEditingFeature(e.target.value)}
                  placeholder={lang === 'ar' ? 'أضف ميزة جديدة...' : 'Add new feature...'}
                  className="flex-1 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl py-2 px-4 text-xs focus:outline-none focus:border-indigo-500 transition-all"
                />
                <button 
                  onClick={handleAddFeature}
                  className="px-4 py-2 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-bold rounded-xl cursor-pointer"
                >
                  {lang === 'ar' ? 'إضافة' : 'Add'}
                </button>
              </div>
            </div>

            <button
              onClick={handleUpdateConfig}
              disabled={isSavingConfig}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-black text-xs rounded-xl shadow-lg shadow-indigo-600/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              {isSavingConfig ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              <span>{lang === 'ar' ? 'حفظ إعدادات المنصة' : 'Save Platform Settings'}</span>
            </button>
          </div>
        </div>
      )}

      {adminTab === 'notifications' && (
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="bg-indigo-50 dark:bg-indigo-950/20 p-5 rounded-2xl border border-indigo-100 dark:border-indigo-900/40 text-start">
            <h3 className="text-sm font-black text-indigo-900 dark:text-indigo-300 mb-2 flex items-center gap-2">
              <Sparkles className="w-4 h-4" />
              <span>{lang === 'ar' ? 'إرسال إشعار عام لجميع الطلاب' : 'Broadcast Global Notification'}</span>
            </h3>
            <p className="text-xs text-indigo-700/70 dark:text-indigo-400/70 leading-relaxed mb-4">
              {lang === 'ar' 
                ? 'سيظهر هذا الإشعار لجميع الطلاب المسجلين بالمنصة فور إرساله. استخدمه للإعلان عن مواعيد هامة أو تحديثات في المناهج.' 
                : 'This message will appear instantly for all registered students. Use it for important announcements or syllabus updates.'}
            </p>

            <form onSubmit={handleSendNotification} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5">{lang === 'ar' ? 'عنوان الإشعار:' : 'Alert Title:'}</label>
                <input
                  type="text"
                  required
                  value={notifTitle}
                  onChange={(e) => setNotifTitle(e.target.value)}
                  placeholder={lang === 'ar' ? 'مثال: تنبيه هام بخصوص مراجعة الفيزياء' : 'e.g. Important physics revision alert'}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl py-2.5 px-4 text-xs focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5">{lang === 'ar' ? 'محتوى الرسالة:' : 'Message Body:'}</label>
                <textarea
                  required
                  rows={4}
                  value={notifMessage}
                  onChange={(e) => setNotifMessage(e.target.value)}
                  placeholder={lang === 'ar' ? 'اكتب تفاصيل الإشعار هنا...' : 'Write notification details here...'}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl py-2.5 px-4 text-xs focus:outline-none focus:border-indigo-500 resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={sendingNotif}
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-black text-xs rounded-xl shadow-lg shadow-indigo-600/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {sendingNotif ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4" />
                    <span>{lang === 'ar' ? 'بث الإشعار الآن 🚀' : 'Broadcast Now 🚀'}</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Alert Messaging */}
      {feedback && (
        <div className="p-3.5 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/40 rounded-xl text-xs text-emerald-600 dark:text-emerald-400 flex items-start gap-2">
          <CheckCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <span className="flex-1 leading-relaxed font-bold">{feedback}</span>
        </div>
      )}

      {error && (
        <div className="p-3.5 bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/40 rounded-xl text-xs text-rose-600 dark:text-rose-400 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <span className="flex-1 leading-relaxed">{error}</span>
        </div>
      )}

      {/* Search and Filters */}
      {adminTab === 'payments' ? (
        <>
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-50 dark:bg-slate-950/20 p-3 rounded-2xl border border-slate-100 dark:border-slate-800/80">
            
            {/* Filter Buttons */}
            <div className="flex gap-1 bg-white dark:bg-slate-900 p-1 rounded-xl border border-slate-200/40 dark:border-slate-800/80 w-full sm:w-auto">
              {(['all', 'pending', 'approved', 'rejected'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setFilterTab(tab)}
                  className={`flex-1 sm:flex-none px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    filterTab === tab
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'
                  }`}
                >
                  {tab === 'all' && (lang === 'ar' ? 'الكل' : 'All')}
                  {tab === 'pending' && (lang === 'ar' ? 'معلق ⏳' : 'Pending')}
                  {tab === 'approved' && (lang === 'ar' ? 'مقبول ✅' : 'Approved')}
                  {tab === 'rejected' && (lang === 'ar' ? 'مرفوض ❌' : 'Rejected')}
                </button>
              ))}
            </div>

            {/* Search Bar */}
            <div className="relative w-full sm:w-72">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={lang === 'ar' ? 'ابحث عن طالب، إيميل، أو رقم المعاملة...' : 'Search Name, Email, TXN...'}
                className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl py-2 pl-3 pr-9 text-xs focus:outline-none focus:border-indigo-500 text-right dir-rtl"
              />
              <Search className="w-4 h-4 text-slate-400 absolute top-2.5 right-3" />
            </div>

          </div>

          {/* Toolbar */}
          {selectedPayments.length > 0 && (
            <div className="flex items-center justify-between bg-indigo-50 dark:bg-indigo-950/20 p-4 rounded-2xl border border-indigo-100 dark:border-indigo-900/40 mb-4">
              <span className="text-xs font-bold text-indigo-700 dark:text-indigo-300">
                {selectedPayments.length} {lang === 'ar' ? 'طلبات محددة' : 'requests selected'}
              </span>
              <div className="flex gap-2">
                <button
                  onClick={async () => {
                    for (const id of selectedPayments) {
                        await handleApprove(id);
                    }
                    setSelectedPayments([]);
                  }}
                  className="px-3 py-1.5 bg-emerald-600 text-white text-xs font-bold rounded-lg cursor-pointer"
                >
                  {lang === 'ar' ? 'موافقة جماعية ✅' : 'Bulk Approve ✅'}
                </button>
                <button
                  onClick={handleBulkDeletePayments}
                  disabled={actionLoading !== null}
                  className="px-3 py-1.5 bg-rose-600 text-white text-xs font-bold rounded-lg cursor-pointer disabled:opacity-50"
                >
                  {lang === 'ar' ? 'حذف جماعي ❌' : 'Bulk Delete ❌'}
                </button>
              </div>
            </div>
          )}

          <div className="space-y-4">
            {loading ? (
              <div className="py-12 text-center text-slate-400 flex flex-col items-center justify-center gap-2">
                <RefreshCw className="w-6 h-6 animate-spin text-indigo-500" />
                <span className="text-xs">{lang === 'ar' ? 'جاري تحميل الطلبات الدراسية...' : 'Loading payment requests...'}</span>
              </div>
            ) : filteredPayments.length === 0 ? (
              <div className="py-12 text-center text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
                <AlertCircle className="w-7 h-7 mx-auto mb-2 text-slate-500" />
                <p className="text-xs font-bold italic">{lang === 'ar' ? 'لا توجد طلبات دفع متطابقة.' : 'No payment requests matched.'}</p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredPayments.map((pay) => {
                  const badge = getMethodBadge(pay.paymentMethod);
                  const isPending = pay.status === 'pending';
                  const isApproved = pay.status === 'approved';
                  const isRejected = pay.status === 'rejected';

                  return (
                    <div 
                      key={pay.id}
                      className={`border rounded-2xl p-5 bg-white dark:bg-slate-900 transition-all flex items-start gap-4 ${
                        isPending 
                          ? 'border-amber-200 dark:border-amber-950/60 shadow-md shadow-amber-50/20 dark:shadow-none' 
                          : 'border-slate-100 dark:border-slate-800/80'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={selectedPayments.includes(pay.id)}
                        onChange={() => {
                          setSelectedPayments(prev => 
                            prev.includes(pay.id) ? prev.filter(id => id !== pay.id) : [...prev, pay.id]
                          );
                        }}
                        className="mt-1.5"
                      />
                      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 flex-1">
                        
                        {/* Left details */}
                        <div className="space-y-2 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${badge.color}`}>
                              {badge.text}
                            </span>
                            <h4 className="text-sm font-black text-slate-900 dark:text-white">{pay.username}</h4>
                            <span className="text-[10px] text-slate-400 font-mono">({pay.email})</span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                            <p>رقم العملية الفريد: <span className="font-mono font-bold text-slate-700 dark:text-slate-300">{pay.transactionId}</span></p>
                            <p>قيمة المبلغ المستلم: <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">{pay.amount} ج.م</span></p>
                            {pay.phoneNumber && (
                              <p>المحفظة / الحساب المرسل: <span className="font-mono font-bold text-slate-700 dark:text-slate-300">{pay.phoneNumber}</span></p>
                            )}
                            <p>تاريخ الطلب: <span>{new Date(pay.createdAt).toLocaleString('ar-EG')}</span></p>
                          </div>

                          {pay.notes && (
                            <div className="text-xs bg-slate-50 dark:bg-slate-950/40 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800/60 text-slate-600 dark:text-slate-400">
                              {pay.notes}
                            </div>
                          )}
                        </div>

                        {/* Right interactive actions */}
                        <div className="flex items-center gap-2 shrink-0 w-full md:w-auto border-t md:border-t-0 pt-3 md:pt-0">
                          
                          {isPending ? (
                            <div className="flex gap-2 w-full md:w-auto">
                              
                              {/* Approve Button */}
                              <button
                                onClick={() => handleApprove(pay.id)}
                                disabled={actionLoading !== null}
                                className="flex-1 md:flex-none px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl transition-all shadow-sm flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40"
                              >
                                <CheckCircle className="w-3.5 h-3.5" />
                                <span>موافقة وتفعيل البريميوم ✅</span>
                              </button>

                              {/* Reject Button */}
                              <button
                                onClick={() => handleReject(pay.id)}
                                disabled={actionLoading !== null}
                                className="flex-1 md:flex-none px-3 py-2 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/20 dark:hover:bg-rose-950/40 text-rose-600 dark:text-rose-400 border border-rose-100 dark:border-rose-900/30 text-xs font-bold rounded-xl transition-all cursor-pointer disabled:opacity-40"
                              >
                                <XCircle className="w-3.5 h-3.5" />
                                <span>رفض المعاملة ❌</span>
                              </button>

                            </div>
                          ) : (
                            <div className="flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg">
                              {isApproved && (
                                <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                                  <CheckCircle className="w-4 h-4" />
                                  <span>مقبول ومفعّل ✓</span>
                                </span>
                              )}
                              {isRejected && (
                                <span className="text-rose-600 dark:text-rose-400 flex items-center gap-1">
                                  <XCircle className="w-4 h-4" />
                                  <span>طلب مرفوض ✗</span>
                                </span>
                              )}
                            </div>
                          )}

                        </div>

                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      ) : (
        <>
          {/* Users Tab View */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-50 dark:bg-slate-950/20 p-3 rounded-2xl border border-slate-100 dark:border-slate-800/80 mb-4">
            <p className="text-xs text-slate-500 dark:text-slate-400 font-bold text-right sm:text-right">
              {lang === 'ar' ? 'قائمة كامل الطلاب المسجلين بالبرنامج وإمكانية ترقيتهم يدوياً' : 'All students list with instant manual premium upgrade toggle'}
            </p>
            {/* User Search Bar */}
            <div className="relative w-full sm:w-72">
              <input
                type="text"
                value={usersSearchQuery}
                onChange={(e) => setUsersSearchQuery(e.target.value)}
                placeholder={lang === 'ar' ? 'ابحث باسم الطالب أو الإيميل...' : 'Search student name or email...'}
                className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl py-2 pl-3 pr-9 text-xs focus:outline-none focus:border-indigo-500 text-right dir-rtl"
              />
              <Search className="w-4 h-4 text-slate-400 absolute top-2.5 right-3" />
            </div>
          </div>

          {/* Bulk Delete Users Toolbar */}
          {selectedUsers.length > 0 && (
            <div className="flex items-center justify-between bg-rose-50 dark:bg-rose-950/20 p-4 rounded-2xl border border-rose-100 dark:border-rose-900/40 mb-4">
              <span className="text-xs font-bold text-rose-700 dark:text-rose-300">
                {selectedUsers.length} {lang === 'ar' ? 'مستخدمين محددين' : 'users selected'}
              </span>
              <button
                onClick={handleBulkDeleteUsers}
                disabled={usersLoading}
                className="px-3 py-1.5 bg-rose-600 text-white text-xs font-bold rounded-lg cursor-pointer disabled:opacity-50"
              >
                {lang === 'ar' ? 'حذف جماعي ❌' : 'Bulk Delete ❌'}
              </button>
            </div>
          )}

          <div className="space-y-4">
            {usersLoading ? (
              <div className="py-12 text-center text-slate-400 flex flex-col items-center justify-center gap-2">
                <RefreshCw className="w-6 h-6 animate-spin text-indigo-500" />
                <span className="text-xs">{lang === 'ar' ? 'جاري تحميل قائمة الطلاب...' : 'Loading students database...'}</span>
              </div>
            ) : (() => {
              const filteredUsers = users.filter((u) => {
                const query = usersSearchQuery.toLowerCase();
                return (
                  u.username.toLowerCase().includes(query) ||
                  u.email.toLowerCase().includes(query) ||
                  (u.system || '').toLowerCase().includes(query) ||
                  (u.stage || '').toLowerCase().includes(query)
                );
              });

              if (filteredUsers.length === 0) {
                return (
                  <div className="py-12 text-center text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
                    <AlertCircle className="w-7 h-7 mx-auto mb-2 text-slate-500" />
                    <p className="text-xs font-bold italic">{lang === 'ar' ? 'لا يوجد طلاب مطابقين للبحث.' : 'No students matched your search.'}</p>
                  </div>
                );
              }

              return (
                <div className="grid grid-cols-1 gap-4">
                  {filteredUsers.map((u) => {
                    const isUserAdmin = u.email.toLowerCase() === 'seif@seif.me' || u.email.toLowerCase() === 'seif94803@gmail.com' || u.isAdmin;
                    
                    // Format stage
                    let stageLabel = '';
                    if (u.stage === 'preparatory') {
                      stageLabel = lang === 'ar' ? `إعدادي (الصف ${u.grade === '1' ? 'الأول' : u.grade === '2' ? 'الثاني' : 'الثالث'})` : `Prep (Grade ${u.grade || '3'})`;
                    } else {
                      stageLabel = lang === 'ar' ? `ثانوي (الصف ${u.grade === '1' ? 'الأول' : u.grade === '2' ? 'الثاني' : 'الثالث'})` : `Sec (Grade ${u.grade || '3'})`;
                    }

                    // Format system
                    let systemLabel = '';
                    if (u.system === 'stem') systemLabel = 'STEM';
                    else if (u.system === 'international_igcse') systemLabel = 'IGCSE/Intl';
                    else if (u.system === 'azhar') systemLabel = lang === 'ar' ? 'الأزهر الشريف' : 'Al-Azhar';
                    else if (u.system === 'languages_experimental') systemLabel = lang === 'ar' ? 'تجريبي لغات' : 'Languages';
                    else systemLabel = lang === 'ar' ? 'ثانوية عامة' : 'General';

                    // Format section
                    let sectionLabel = '';
                    if (u.stage === 'secondary' && u.grade === '3') {
                      if (u.section === 'science_science') sectionLabel = lang === 'ar' ? 'علمي علوم' : 'Biology';
                      else if (u.section === 'science_math') sectionLabel = lang === 'ar' ? 'علمي رياضة' : 'Math';
                      else if (u.section === 'literary') sectionLabel = lang === 'ar' ? 'أدبي' : 'Literary';
                    }

                    return (
                      <div 
                        key={u.email}
                        className="border border-slate-100 dark:border-slate-800/85 rounded-2xl p-5 bg-white dark:bg-slate-900 transition-all hover:border-slate-300 dark:hover:border-slate-700"
                      >
                        <div className="flex items-start gap-4">
                          <input
                            type="checkbox"
                            checked={selectedUsers.includes(u.email)}
                            onChange={() => {
                              setSelectedUsers(prev => 
                                prev.includes(u.email) ? prev.filter(email => email !== u.email) : [...prev, u.email]
                              );
                            }}
                            disabled={isUserAdmin}
                            className="mt-1"
                          />
                          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 flex-1">
                            
                            {/* Student Info */}
                            <div className="space-y-2 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <h4 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                                  {u.username}
                                  {isUserAdmin && (
                                    <span className="text-[10px] bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-400 border border-red-200/50 px-1.5 py-0.5 rounded-md font-bold">
                                      {lang === 'ar' ? 'أدمن المنصة 👑' : 'Platform Admin 👑'}
                                    </span>
                                  )}
                                  {u.isPremium && (
                                    <span className="text-[10px] bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-400 border border-amber-200/50 px-1.5 py-0.5 rounded-md font-bold">
                                      ⭐ PREMIUM
                                    </span>
                                  )}
                                </h4>
                                <span className="text-[10px] text-slate-400 font-mono">({u.email})</span>
                              </div>

                              <div className="flex flex-wrap gap-1.5 text-[11px]">
                                <span className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-2 py-0.5 rounded-md font-medium">
                                  {stageLabel}
                                </span>
                                <span className="bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 px-2 py-0.5 rounded-md font-medium border border-indigo-100/30">
                                  {systemLabel}
                                </span>
                                {sectionLabel && (
                                  <span className="bg-purple-50 dark:bg-purple-950/30 text-purple-600 dark:text-purple-400 px-2 py-0.5 rounded-md font-medium border border-purple-100/30">
                                    {sectionLabel}
                                  </span>
                                )}
                              </div>
                              <div className="flex flex-col gap-0.5 mt-2 text-[10px] text-slate-500">
                                <p>{lang === 'ar' ? 'الموقع الجغرافي:' : 'Geolocation:'} <span className="font-bold text-indigo-600 dark:text-indigo-400">{u.location || 'Egypt'}</span></p>
                                <p>{lang === 'ar' ? 'عنوان الشبكة (IP):' : 'Network IP:'} <span className="font-mono">{u.ip || '---'}</span></p>
                                {u.location && u.location !== 'Egypt' && (
                                  <a 
                                    href={`https://www.google.com/maps?q=${u.location}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="mt-1 text-indigo-600 dark:text-indigo-400 underline font-bold"
                                  >
                                    {lang === 'ar' ? 'عرض على الخريطة 🗺️' : 'View on Maps 🗺️'}
                                  </a>
                                )}
                              </div>
                            </div>

                            {/* Quick Actions */}
                            <div className="flex items-center gap-2 shrink-0 w-full md:w-auto border-t md:border-t-0 pt-3 md:pt-0">
                              {isUserAdmin ? (
                                <span className="text-xs text-slate-400 font-bold italic">
                                  {lang === 'ar' ? 'حساب إدارة المنصة المعتمد' : 'Primary Project Administrator'}
                                </span>
                              ) : (
                                <button
                                  onClick={() => handleTogglePremium(u.email)}
                                  disabled={toggleLoadingEmail === u.email}
                                  className={`w-full md:w-auto px-4 py-2 text-xs font-bold rounded-xl transition-all shadow-sm flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 ${
                                    u.isPremium
                                      ? 'bg-rose-50 hover:bg-rose-100 text-rose-600 dark:bg-rose-950/25 dark:text-rose-400 border border-rose-100 dark:border-rose-900/30'
                                      : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                                  }`}
                                >
                                  {toggleLoadingEmail === u.email ? (
                                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                                  ) : u.isPremium ? (
                                    <XCircle className="w-3.5 h-3.5" />
                                  ) : (
                                    <CheckCircle className="w-3.5 h-3.5" />
                                  )}
                                  <span>
                                    {u.isPremium
                                      ? (lang === 'ar' ? 'إلغاء تفعيل البريميوم ❌' : 'Downgrade to Standard ❌')
                                      : (lang === 'ar' ? 'ترقية للبريميوم يدوياً ⭐' : 'Upgrade to Premium ⭐')}
                                  </span>
                                </button>
                              )}
                            </div>

                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })()}
          </div>
        </>
      )}

      {/* Image Preview Modal */}
      {selectedImage && (
        <div className="fixed inset-0 z-[100] bg-black/90 flex items-center justify-center p-4">
          <div className="relative max-w-5xl w-full max-h-[90vh] flex flex-col items-center">
            <button 
              onClick={() => setSelectedImage(null)}
              className="absolute -top-12 right-0 text-white hover:text-slate-300 p-2 cursor-pointer"
            >
              <X className="w-8 h-8" />
            </button>
            <div className="w-full h-full overflow-auto flex items-center justify-center rounded-2xl bg-slate-900 shadow-2xl border border-slate-800">
              <img 
                src={selectedImage} 
                alt="Payment Receipt" 
                className="max-w-full max-h-full object-contain"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="mt-4 flex gap-4">
              <a 
                href={selectedImage} 
                download="receipt.png"
                className="px-6 py-2 bg-indigo-600 text-white font-bold rounded-xl text-sm hover:bg-indigo-500 transition-all"
              >
                {lang === 'ar' ? 'تحميل الصورة ⬇️' : 'Download Image ⬇️'}
              </a>
              <button 
                onClick={() => setSelectedImage(null)}
                className="px-6 py-2 bg-slate-800 text-white font-bold rounded-xl text-sm hover:bg-slate-700 transition-all cursor-pointer"
              >
                {lang === 'ar' ? 'إغلاق' : 'Close'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
