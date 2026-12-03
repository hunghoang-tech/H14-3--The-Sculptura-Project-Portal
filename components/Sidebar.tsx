import React from 'react';
import { LayoutDashboard, Info, X, Globe, Calendar, AlertCircle, FileText, ClipboardCheck, Wallet, Activity, Camera, ShoppingBag } from 'lucide-react';
import { Tab, Language } from '../types';
import { PROJECT_NAME, AUTHOR_NAME, LOGO_URL, TRANSLATIONS } from '../constants';

interface SidebarProps {
  activeTab: Tab;
  setActiveTab: (tab: Tab) => void;
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  setLanguage: (lang: Language) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  activeTab, 
  setActiveTab, 
  isOpen, 
  onClose, 
  language, 
  setLanguage
}) => {
  const t = (key: string) => TRANSLATIONS[language][key] || key;

  const menuItems = [
    { id: Tab.GENERAL, label: t('general_info'), icon: Info },
    { id: Tab.DASHBOARD, label: t('dashboard'), icon: LayoutDashboard },
    { id: Tab.SCHEDULE, label: t('schedule'), icon: Calendar },
    { id: Tab.DAILY_REPORT, label: t('daily_report'), icon: FileText },
    { id: Tab.FOCUS_POINTS, label: t('focus_points'), icon: Activity },
    { id: Tab.MONITORING, label: t('monitoring'), icon: Activity },
    { id: Tab.ISSUES, label: t('issues'), icon: AlertCircle },
    { id: Tab.PROCUREMENT, label: t('procurement_plan'), icon: ShoppingBag },
    { id: Tab.SUBMITTAL, label: t('submittal'), icon: FileText },
    { id: Tab.PAYMENT, label: t('payment_page'), icon: Wallet },
    { id: Tab.INSPECTION, label: t('inspection'), icon: ClipboardCheck },
    { id: Tab.SITE_PHOTOS, label: t('site_photos'), icon: Camera },
  ];

  return (
    <div className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-slate-800 text-white flex flex-col h-screen shadow-xl transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 overflow-hidden
    `}>
      <div className="relative z-10 flex flex-col h-full">
        {/* Header */}
        <div className="p-6 border-b border-slate-700 flex flex-col items-center relative">
            <button 
                onClick={onClose}
                className="absolute top-4 right-4 md:hidden text-slate-400 hover:text-white"
            >
                <X className="w-5 h-5" />
            </button>

            <div className="w-20 h-20 bg-white rounded-xl flex items-center justify-center mb-3 shadow-lg ring-2 ring-blue-400 overflow-hidden p-2">
            <img 
                src={LOGO_URL}
                alt="Logo" 
                className="w-full h-full object-contain" 
            />
            </div>
            <h1 className="text-lg font-bold text-center leading-tight">{PROJECT_NAME[language]}</h1>
        </div>

        {/* Menu */}
        <nav className="flex-1 py-6 px-3 space-y-2 overflow-y-auto">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-lg transition-all duration-200 ${
                  activeTab === item.id
                    ? 'bg-blue-600 text-white shadow-md translate-x-1'
                    : 'text-slate-400 hover:bg-slate-700 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-3">
                  <item.icon className="w-5 h-5 flex-shrink-0" />
                  <span className="font-medium text-sm">{item.label}</span>
                </div>
              </button>
            ))}
        </nav>

        {/* Footer with Language Toggle */}
        <div className="p-4 border-t border-slate-700 space-y-4 bg-slate-900/50">
            {/* Language Toggle */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2 text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">
                <Globe className="w-3 h-3" /> {t('select_language')}
              </div>
              <div className="flex bg-slate-700 p-1 rounded-lg">
                <button 
                  onClick={() => setLanguage('EN')}
                  className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all ${language === 'EN' ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'}`}
                >
                  EN
                </button>
                <button 
                  onClick={() => setLanguage('VN')}
                  className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all ${language === 'VN' ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'}`}
                >
                  VN
                </button>
              </div>
            </div>

            <p className="text-xs text-slate-500 text-center italic opacity-80">{AUTHOR_NAME}</p>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
