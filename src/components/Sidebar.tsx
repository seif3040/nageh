import React from 'react';
import { LayoutDashboard, BookOpen, Calendar, Clock, CheckSquare, Flame, BookOpenText, Sparkles, Brain, BarChart3, Trophy, Settings as SettingsIcon, ShieldAlert, FolderSync, MessageSquare } from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  lang: 'ar' | 'en';
  user: any;
  menuItems: any[];
  handleForceBackup: () => void;
  syncFeedback: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, lang, user, menuItems, handleForceBackup, syncFeedback }) => {
  return (
    <div className="flex flex-col h-[calc(100vh-73px)] justify-between">
      <div className="p-4 space-y-1">
        <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase px-3 tracking-widest block mb-2 text-right dir-rtl">
            {lang === 'ar' ? 'فئات التحكم:' : 'Navigation:'}
        </span>
        
        <div className="space-y-1">
            {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
                <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full text-right px-4 py-3 rounded-2xl text-xs sm:text-sm font-bold flex items-center justify-between transition-all ${
                    isActive
                    ? 'bg-indigo-600 text-white shadow shadow-indigo-200 dark:shadow-none translate-x-1 rtl:-translate-x-1'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/55 hover:text-slate-900 dark:hover:text-white'
                }`}
                >
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                <span>{lang === 'ar' ? item.labelAr : item.labelEn}</span>
                </button>
            );
            })}
        </div>
      </div>

      <div className="p-4 mt-auto">
        {/* Offline backup synchronizer manager */}
        <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-3xl border border-slate-200/50 dark:border-slate-800 shadow-sm text-center space-y-3">
            <div className="flex items-center justify-center gap-2 text-indigo-600 dark:text-indigo-400">
                <FolderSync className="w-5 h-5 animate-spin" style={{ animationDuration: '4s' }} />
                <span className="text-xs font-bold">{lang === 'ar' ? 'محفوظ محلياً' : 'Offline Synced'}</span>
            </div>
            <p className="text-[10px] text-slate-400">
                {lang === 'ar' 
                ? 'يتم تخزين بياناتك محلياً.' 
                : 'Data safely backed up locally.'}
            </p>
            <button
                onClick={handleForceBackup}
                className="w-full py-1.5 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/40 dark:border-slate-700 rounded-xl text-[10px] font-bold text-slate-700 dark:text-slate-300 transition-colors"
            >
                {syncFeedback ? (lang === 'ar' ? '✓ تم الحفظ بنجاح' : '✓ Backup secure!') : (lang === 'ar' ? 'حفظ احتياطي الآن 💾' : 'Force local backup 💾')}
            </button>

            {/* WhatsApp Customer Service */}
            <a
                href="https://wa.me/201123481071"
                target="_blank"
                rel="noreferrer"
                className="w-full py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-[10px] font-black flex items-center justify-center gap-1.5 transition-all shadow-lg shadow-emerald-500/20"
            >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>{lang === 'ar' ? 'تواصل مع الدعم (واتساب)' : 'Support (WhatsApp)'}</span>
            </a>
        </div>
      </div>
    </div>
  );
};
