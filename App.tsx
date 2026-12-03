import React, { useState, useEffect, useCallback } from 'react';
import { Menu } from 'lucide-react';
import Sidebar from './components/Sidebar';
import GeneralInfo from './components/GeneralInfo';
import Dashboard from './components/Dashboard';
import ModelHouse from './components/ModelHouse';
import IssuesList from './components/IssuesList';
import ProcurementPlan from './components/ProcurementPlan';
import Submittal from './components/Submittal';
import Schedule from './components/Schedule';
import DailyReport from './components/DailyReport';
import Inspection from './components/Inspection';
import Payment from './components/Payment';
import Monitoring from './components/Monitoring';
import FocusPoints from './components/FocusPoints';
import SitePhotos from './components/SitePhotos';
import { Tab, Language } from './types';
import { PROJECT_NAME } from './constants';
import { fetchDashboardData, fetchSubmittalData, fetchMonitoringData, SheetData, SubmittalData, MonitoringData } from './services/sheetsService';
import { getCache, setCache, isCacheStale } from './services/cacheService';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>(Tab.DASHBOARD);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [language, setLanguage] = useState<Language>('VN');

  // --- Global State ---
  const [sheetData, setSheetData] = useState<SheetData | null>(null);
  const [submittalData, setSubmittalData] = useState<SubmittalData | null>(null);
  const [monitoringData, setMonitoringData] = useState<MonitoringData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  // Lazy Data Fetching Logic (Only Sheets now)
  const loadDataForTab = useCallback(async (tab: Tab) => {
    if (tab === Tab.DASHBOARD || tab === Tab.MODEL_HOUSE || tab === Tab.ISSUES || tab === Tab.SCHEDULE || tab === Tab.DAILY_REPORT || tab === Tab.PAYMENT) {
      const cachedSheets = getCache('sheets');
      
      if (cachedSheets) {
        setSheetData(cachedSheets.data);
      }

      if (!cachedSheets || isCacheStale(cachedSheets.timestamp)) {
        if (!cachedSheets) setLoading(true);
        const res = await fetchDashboardData();
        if (res) {
          setSheetData(res);
          setCache('sheets', res);
          setError(false);
        } else if (!cachedSheets) {
          setError(true);
        }
        setLoading(false);
      }

      // Also ensure submittal and monitoring data are fetched for Dashboard executive summaries
      if (tab === Tab.DASHBOARD) {
        if (!submittalData) {
          fetchSubmittalData().then(res => res && setSubmittalData(res)).catch(() => {});
        }
        if (!monitoringData) {
          fetchMonitoringData().then(res => res && setMonitoringData(res)).catch(() => {});
        }
      }
    }

    if (tab === Tab.SUBMITTAL) {
      const cachedSubmittal = getCache('submittal');
      
      if (cachedSubmittal) {
        setSubmittalData(cachedSubmittal.data);
      }

      if (!cachedSubmittal || isCacheStale(cachedSubmittal.timestamp)) {
        if (!cachedSubmittal) setLoading(true);
        const res = await fetchSubmittalData();
        if (res) {
          setSubmittalData(res);
          setCache('submittal', res);
          setError(false);
        } else if (!cachedSubmittal) {
          setError(true);
        }
        setLoading(false);
      }
    }

    if (tab === Tab.MONITORING) {
      const cachedMonitoring = getCache('monitoring');
      
      if (cachedMonitoring) {
        setMonitoringData(cachedMonitoring.data);
      }

      if (!cachedMonitoring || isCacheStale(cachedMonitoring.timestamp)) {
        if (!cachedMonitoring) setLoading(true);
        const res = await fetchMonitoringData();
        if (res) {
          setMonitoringData(res);
          setCache('monitoring', res);
          setError(false);
        } else if (!cachedMonitoring) {
          setError(true);
        }
        setLoading(false);
      }
    }
  }, [submittalData, monitoringData]);

  // Effect: Load data whenever active tab changes
  useEffect(() => {
    loadDataForTab(activeTab);
  }, [activeTab, loadDataForTab]);

  const renderContent = () => {
    switch (activeTab) {
      case Tab.GENERAL:
        return <GeneralInfo language={language} />;
      case Tab.DASHBOARD:
        return (
            <Dashboard 
                sheetData={sheetData}
                submittalData={submittalData}
                monitoringData={monitoringData}
                loading={loading}
                error={error}
                language={language}
            />
        );
      case Tab.MONITORING:
        return (
          <Monitoring 
            data={monitoringData} 
            loading={loading} 
            error={error} 
            language={language}
          />
        );
      case Tab.FOCUS_POINTS:
        return <FocusPoints />;
      case Tab.SCHEDULE:
        return (
          <Schedule 
            data={sheetData?.schedule || null} 
            loading={loading} 
            error={error} 
            language={language}
          />
        );
      case Tab.DAILY_REPORT:
        return (
          <DailyReport 
            data={sheetData?.schedule || null} 
            equipment={sheetData?.equipment || null}
            dailyTab={sheetData?.dailyTab || null}
            loading={loading} 
            error={error} 
            language={language}
          />
        );
      case Tab.INSPECTION:
        return <Inspection language={language} />;
      case Tab.PAYMENT:
        return (
          <Payment 
            sheetData={sheetData}
            loading={loading}
            error={error}
            language={language}
          />
        );
      case Tab.SUBMITTAL:
        return (
          <Submittal 
            data={submittalData} 
            loading={loading} 
            error={error} 
            language={language}
          />
        );
      case Tab.ISSUES:
        return (
          <IssuesList 
            data={sheetData} 
            language={language}
          />
        );
      case Tab.PROCUREMENT:
        return (
          <ProcurementPlan 
            language={language}
          />
        );
      case Tab.MODEL_HOUSE:
        return (
          <ModelHouse 
            data={sheetData?.modelHouse || []} 
            loading={loading} 
            error={error} 
            language={language}
          />
        );
      case Tab.SITE_PHOTOS:
        return <SitePhotos language={language} />;
      default:
        return <Dashboard sheetData={sheetData} loading={loading} error={error} language={language} />;
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50 overflow-x-hidden">
      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 left-0 right-0 bg-slate-800 text-white z-40 px-4 py-3 flex items-center justify-between shadow-md">
        <div className="flex items-center gap-3">
             <button onClick={() => setIsSidebarOpen(true)} className="p-1">
                <Menu className="w-6 h-6" />
             </button>
             <span className="font-bold text-sm truncate">{PROJECT_NAME[language]}</span>
        </div>
      </div>

      {/* Overlay for mobile sidebar */}
      {isSidebarOpen && (
        <div 
            className="fixed inset-0 bg-black/50 z-40 md:hidden"
            onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={(tab) => {
            setActiveTab(tab);
            setIsSidebarOpen(false); 
        }} 
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        language={language}
        setLanguage={setLanguage}
      />

      {/* Main Content */}
      <main className={`flex-1 min-w-0 transition-all duration-300 pt-14 md:pt-0 w-full md:ml-64`}>
        {renderContent()}
      </main>
    </div>
  );
};

export default App;
