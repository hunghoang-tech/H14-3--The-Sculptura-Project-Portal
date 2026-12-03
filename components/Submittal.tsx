import React, { useState, useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { FileText, AlertTriangle, Clock, CheckCircle2, RefreshCw, ExternalLink, ChevronDown, ChevronUp, AlertCircle } from 'lucide-react';
import { SubmittalData, SubmittalItem } from '../services/sheetsService';
import { Language } from '../types';
import { TRANSLATIONS } from '../constants';

interface SubmittalProps {
  data: SubmittalData | null;
  loading: boolean;
  error: boolean;
  language: Language;
  onProtectedAction?: (e: React.MouseEvent, url: string) => void;
}

const COLORS = ['#10b981', '#f59e0b']; // Green for Approved, Yellow for Unapproved

const FOLDER_LINKS: Record<string, string> = {
  'document_submit': '1gg1Vs84zsW5YFr6YsT9czG448fvCKmXl',
  'shopdrawing': '17UUoTVmOnkHI-kl_j3ExkiMk23fu-2IC',
  'material': '1qCLMmNBHQppVb8CqJaz_XenkeDYLZ-mC',
  'method_of_statement': '1m9-NyT-8qXN_hRriLT14O0Z0psVsO1hK',
  'survey': '1B0EdwuvCbnyB6lCIDtr9McF1J5hmkvQO',
  'document_submit_mep': '1JvmPqIXZk8nJUu9UTH0SxSJ1XdOhGgOo',
  'shopdrawing_mep': '1JvmPqIXZk8nJUu9UTH0SxSJ1XdOhGgOo',
  'material_mep': '1JvmPqIXZk8nJUu9UTH0SxSJ1XdOhGgOo',
  'method_of_statement_mep': '1JvmPqIXZk8nJUu9UTH0SxSJ1XdOhGgOo',
  'rfi': '1tReXE_fOrvjXHwPOeONYbfjUYaZcYhIz'
};

const SubmittalCard: React.FC<{ 
  item: SubmittalItem, 
  t: (k: string) => string,
  language: Language,
  onProtectedAction?: (e: React.MouseEvent, url: string) => void
}> = ({ item, t, language, onProtectedAction }) => {
  const chartData = [
    { name: t('approved'), value: item.approved },
    { name: t('unapproved'), value: item.unapproved }
  ];

  const folderId = FOLDER_LINKS[item.name];
  const folderUrl = folderId ? `https://drive.google.com/drive/folders/${folderId}` : null;
  const isDelayed = item.delayedDocuments.length > 0;

  return (
    <div className={`bg-white p-6 rounded-2xl shadow-sm border transition-all flex flex-col h-full relative group ${
      isDelayed ? 'border-red-200 ring-1 ring-red-100' : 'border-slate-200'
    }`}>
      <div className="flex justify-between items-center mb-3">
        <div className="flex items-center gap-2">
          <span className={`w-2.5 h-2.5 rounded-full ${isDelayed ? 'bg-red-500 animate-pulse' : 'bg-emerald-500'}`}></span>
          <h3 className="font-bold text-slate-800 text-lg">{t(item.name)}</h3>
        </div>
        {folderUrl && (
          <a 
            href={folderUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => onProtectedAction && onProtectedAction(e, folderUrl)}
            className="p-1.5 bg-slate-50 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
            title={language === 'EN' ? 'Open Google Drive folder' : 'Mở thư mục Google Drive'}
          >
            <ExternalLink className="w-4 h-4" />
          </a>
        )}
      </div>

      <div className="flex items-center justify-between bg-slate-50 p-3 rounded-xl mb-4 text-xs font-semibold text-slate-600">
        <div>{language === 'EN' ? 'Total' : 'Tổng'}: <span className="font-bold text-slate-800 text-sm">{item.total}</span></div>
        <div>{language === 'EN' ? 'Approved' : 'Đã duyệt'}: <span className="font-bold text-emerald-600 text-sm">{item.approved}</span></div>
        <div>{language === 'EN' ? 'Pending' : 'Chờ duyệt'}: <span className="font-bold text-amber-600 text-sm">{item.unapproved}</span></div>
        <div>{language === 'EN' ? 'Delayed' : 'Trễ'}: <span className={`font-bold text-sm ${isDelayed ? 'text-red-600' : 'text-slate-400'}`}>{item.delayedDocuments.length}</span></div>
      </div>
      
      {item.total > 0 && (
        <div className="h-[180px] w-full relative mb-4">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={70}
                paddingAngle={4}
                dataKey="value"
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                itemStyle={{ fontWeight: 600 }}
              />
              <Legend verticalAlign="bottom" height={28} iconType="circle" />
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none" style={{ top: '-12px' }}>
            <span className="text-2xl font-bold text-slate-800">{item.total}</span>
            <span className="text-[10px] text-slate-400 uppercase tracking-wider">{t('total')}</span>
          </div>
        </div>
      )}

      <div className="flex-1">
        <h4 className="font-bold text-slate-700 flex items-center gap-2 mb-2 text-xs uppercase tracking-wider">
          <AlertCircle className={`w-4 h-4 ${isDelayed ? 'text-red-500' : 'text-slate-400'}`} />
          {language === 'EN' ? 'Delayed Documents' : 'Hồ sơ chậm tiến độ'} <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${isDelayed ? 'bg-red-100 text-red-600' : 'bg-slate-100 text-slate-500'}`}>{item.delayedDocuments.length}</span>
        </h4>
        {item.delayedDocuments.length > 0 ? (
          <ul className="space-y-1.5 max-h-[160px] overflow-y-auto pr-1 custom-scrollbar">
            {item.delayedDocuments.map((doc, idx) => (
              <li key={idx} className="text-xs text-red-900 bg-red-50/80 p-2.5 rounded-lg border border-red-100 flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-red-500 mt-1 flex-shrink-0"></span>
                <span className="leading-snug whitespace-pre-wrap">{doc}</span>
              </li>
            ))}
          </ul>
        ) : (
          <div className="text-xs text-slate-400 italic bg-slate-50 p-2.5 rounded-lg text-center">
            {t('no_delayed_documents')}
          </div>
        )}
      </div>
    </div>
  );
};

const CompactSubmittalCard: React.FC<{
  item: SubmittalItem,
  t: (k: string) => string,
  language: Language,
  onProtectedAction?: (e: React.MouseEvent, url: string) => void
}> = ({ item, t, language, onProtectedAction }) => {
  const folderId = FOLDER_LINKS[item.name];
  const folderUrl = folderId ? `https://drive.google.com/drive/folders/${folderId}` : null;

  return (
    <div className="bg-white p-4 rounded-xl border border-slate-200 flex items-center justify-between gap-4 hover:border-slate-300 transition-colors">
      <div className="min-w-0 flex-1">
        <h4 className="font-semibold text-slate-800 text-sm truncate">{t(item.name)}</h4>
        <div className="flex items-center gap-3 mt-1 text-xs text-slate-500">
          <span>{language === 'EN' ? 'Total' : 'Tổng'}: <b className="text-slate-700">{item.total}</b></span>
          <span>{language === 'EN' ? 'Approved' : 'Đã duyệt'}: <b className="text-emerald-600">{item.approved}</b></span>
          <span>{language === 'EN' ? 'Pending' : 'Chưa duyệt'}: <b className="text-amber-600">{item.unapproved}</b></span>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <span className="px-2.5 py-1 bg-slate-100 text-slate-600 rounded-full text-xs font-medium">
          {language === 'EN' ? '0 delayed' : '0 trễ'}
        </span>
        {folderUrl && (
          <a
            href={folderUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => onProtectedAction && onProtectedAction(e, folderUrl)}
            className="p-1.5 bg-slate-50 text-slate-400 hover:text-blue-600 rounded-lg transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        )}
      </div>
    </div>
  );
};

const Submittal: React.FC<SubmittalProps> = ({ data, loading, error, language, onProtectedAction }) => {
  const t = (key: string) => TRANSLATIONS[language][key] || key;
  const [showZeroGroups, setShowZeroGroups] = useState(false);

  const submittalList = useMemo(() => {
    if (!data) return [];
    return [
      data.ds, data.sd, data.ma, data.mos, data.ots,
      data.dsMep, data.sdMep, data.matMep, data.mosMep, data.rfi
    ].filter(Boolean);
  }, [data]);

  // Executive summary metrics
  const summaryMetrics = useMemo(() => {
    if (!submittalList.length) return { totalDelayed: 0, totalUnapproved: 0, totalApproved: 0, totalAll: 0, delayedItems: [] };
    
    let totalDelayed = 0;
    let totalUnapproved = 0;
    let totalApproved = 0;
    let totalAll = 0;
    const delayedItems: { category: string; name: string }[] = [];

    submittalList.forEach(item => {
      totalAll += item.total || 0;
      totalApproved += item.approved || 0;
      totalUnapproved += item.unapproved || 0;
      totalDelayed += item.delayedDocuments?.length || 0;

      if (item.delayedDocuments && item.delayedDocuments.length > 0) {
        item.delayedDocuments.forEach(doc => {
          delayedItems.push({
            category: t(item.name),
            name: doc
          });
        });
      }
    });

    return { totalDelayed, totalUnapproved, totalApproved, totalAll, delayedItems };
  }, [submittalList, language]);

  // Group categories into active (has delayed or pending or total>0) vs zero
  const { activeGroups, zeroGroups } = useMemo(() => {
    const active: SubmittalItem[] = [];
    const zero: SubmittalItem[] = [];

    submittalList.forEach(item => {
      if (item.delayedDocuments.length > 0 || item.unapproved > 0) {
        active.push(item);
      } else {
        zero.push(item);
      }
    });

    return { activeGroups: active, zeroGroups: zero };
  }, [submittalList]);

  if (loading && !data) {
    return (
      <div className="p-8 flex justify-center items-center h-64">
        <RefreshCw className="w-8 h-8 text-blue-500 animate-spin" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-8 text-center text-red-500">
        {t('failed_to_load')}
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-8 animate-fade-in pb-20">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
            <div className="bg-blue-600 p-3 rounded-xl shadow-lg"><FileText className="w-6 h-6 text-white" /></div>
            <div>
                <h2 className="text-2xl font-bold text-slate-800">{t('submittal')}</h2>
                <p className="text-slate-500 text-sm font-medium">{t('submittal_desc')}</p>
            </div>
        </div>
        <a 
            href="https://docs.google.com/spreadsheets/d/1POEaqpDjZu4pL7PNXWpgMuHyhKq_-IoBPdQ8EAWR3_s/edit" 
            target="_blank" 
            rel="noopener noreferrer"
            onClick={(e) => onProtectedAction && onProtectedAction(e, "https://docs.google.com/spreadsheets/d/1POEaqpDjZu4pL7PNXWpgMuHyhKq_-IoBPdQ8EAWR3_s/edit")}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-slate-700 font-semibold text-sm hover:bg-slate-50 hover:border-blue-300 transition-all shadow-sm group w-fit"
        >
            <ExternalLink className="w-4 h-4 text-blue-600 group-hover:scale-110 transition-transform" />
            {t('go_to_document_list')}
        </a>
      </div>

      {/* Executive Overview Cards (Trễ, Chờ phản hồi, Đã duyệt, Tổng) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-red-200 shadow-sm flex items-center justify-between relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-red-500"></div>
          <div>
            <p className="text-xs font-bold text-red-600 uppercase tracking-wider">{language === 'EN' ? 'Delayed Submittals' : 'Hồ sơ trễ hạn'}</p>
            <h3 className="text-3xl font-extrabold text-red-700 mt-1">{summaryMetrics.totalDelayed}</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">{language === 'EN' ? 'Requires expedited approval' : 'Cần đôn đốc phê duyệt'}</p>
          </div>
          <div className="w-12 h-12 bg-red-50 text-red-500 rounded-2xl flex items-center justify-center">
            <AlertTriangle className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-amber-200 shadow-sm flex items-center justify-between relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-amber-500"></div>
          <div>
            <p className="text-xs font-bold text-amber-600 uppercase tracking-wider">{language === 'EN' ? 'Pending Approval' : 'Chờ phản hồi / Chưa duyệt'}</p>
            <h3 className="text-3xl font-extrabold text-amber-700 mt-1">{summaryMetrics.totalUnapproved}</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">{language === 'EN' ? 'Submitted to Owner/Consultant' : 'Đang trình chủ đầu tư/TVGS'}</p>
          </div>
          <div className="w-12 h-12 bg-amber-50 text-amber-500 rounded-2xl flex items-center justify-center">
            <Clock className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-emerald-200 shadow-sm flex items-center justify-between relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-emerald-500"></div>
          <div>
            <p className="text-xs font-bold text-emerald-600 uppercase tracking-wider">{language === 'EN' ? 'Approved' : 'Đã phê duyệt'}</p>
            <h3 className="text-3xl font-extrabold text-emerald-700 mt-1">{summaryMetrics.totalApproved}</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">{language === 'EN' ? 'Approved & Passed' : 'Đã được thông qua'}</p>
          </div>
          <div className="w-12 h-12 bg-emerald-50 text-emerald-500 rounded-2xl flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-slate-400"></div>
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">{language === 'EN' ? 'Total Submittals' : 'Tổng hồ sơ'}</p>
            <h3 className="text-3xl font-extrabold text-slate-800 mt-1">{summaryMetrics.totalAll}</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">{language === 'EN' ? 'All document groups' : 'Tất cả các nhóm hồ sơ'}</p>
          </div>
          <div className="w-12 h-12 bg-slate-100 text-slate-600 rounded-2xl flex items-center justify-center">
            <FileText className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Immediate Executive Priority Box: List of All Delayed Documents */}
      {summaryMetrics.delayedItems.length > 0 && (
        <div className="bg-gradient-to-r from-red-50 via-amber-50/50 to-white p-6 rounded-2xl border border-red-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-red-600 text-white rounded-lg">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-lg">
                  {language === 'EN' ? 'Overdue Submittal Summary' : 'Danh sách tổng hợp hồ sơ trễ hạn'}
                </h3>
                <p className="text-xs text-slate-600">
                  {language === 'EN' ? 'Documents exceeding target milestones requiring priority action' : 'Các hồ sơ vượt quá mốc quy định cần ưu tiên đôn đốc xử lý'}
                </p>
              </div>
            </div>
            <span className="px-3 py-1 bg-red-600 text-white font-extrabold text-xs rounded-full shadow-sm">
              {summaryMetrics.delayedItems.length} {language === 'EN' ? 'documents' : 'hồ sơ'}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[260px] overflow-y-auto pr-2 custom-scrollbar">
            {summaryMetrics.delayedItems.map((item, idx) => (
              <div key={idx} className="bg-white p-3.5 rounded-xl border border-red-200 shadow-xs flex items-start gap-3">
                <span className="w-2 h-2 rounded-full bg-red-500 mt-1.5 flex-shrink-0"></span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="px-2 py-0.5 bg-red-100 text-red-700 text-[10px] font-extrabold rounded-md uppercase tracking-wider">
                      {item.category}
                    </span>
                  </div>
                  <p className="text-xs text-slate-800 font-medium leading-relaxed whitespace-pre-wrap">{item.name}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Active & Priority Submittal Cards */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-slate-800 text-lg flex items-center gap-2">
            {language === 'EN' ? 'Active / Pending Submittal Groups' : 'Nhóm hồ sơ đang triển khai / có tồn đọng'}
            <span className="px-2.5 py-0.5 bg-blue-100 text-blue-700 rounded-full text-xs font-bold">
              {activeGroups.length} {language === 'EN' ? 'groups' : 'nhóm'}
            </span>
          </h3>
        </div>

        {activeGroups.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {activeGroups.map((item, idx) => (
              <SubmittalCard key={idx} item={item} t={t} language={language} onProtectedAction={onProtectedAction} />
            ))}
          </div>
        ) : (
          <div className="bg-emerald-50 border border-emerald-200 p-6 rounded-2xl text-center">
            <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
            <p className="text-emerald-900 font-bold">
              {language === 'EN' ? 'No submittals delayed or pending approval!' : 'Không có nhóm hồ sơ nào bị trễ hạn hoặc chờ duyệt!'}
            </p>
          </div>
        )}
      </div>

      {/* Collapsible Section for Zero-Delayed / Completed Groups */}
      {zeroGroups.length > 0 && (
        <div className="bg-slate-50/80 p-5 rounded-2xl border border-slate-200 space-y-4">
          <div 
            onClick={() => setShowZeroGroups(!showZeroGroups)}
            className="flex items-center justify-between cursor-pointer select-none"
          >
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-slate-700 text-base">
                {language === 'EN' 
                  ? `Other Document Groups (${zeroGroups.length} completed / 0 delayed)` 
                  : `Các nhóm hồ sơ khác (${zeroGroups.length} nhóm 0 trễ / đã hoàn thành)`}
              </h3>
              <span className="text-xs text-slate-500 font-medium">
                {language === 'EN' 
                  ? `Click to ${showZeroGroups ? 'collapse' : 'expand'}` 
                  : `Nhấp để ${showZeroGroups ? 'thu gọn' : 'mở rộng'}`}
              </span>
            </div>
            <button className="p-2 text-slate-500 hover:text-slate-800 bg-white rounded-lg border border-slate-200 shadow-xs">
              {showZeroGroups ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
          </div>

          {showZeroGroups && (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 pt-2">
              {zeroGroups.map((item, idx) => (
                <CompactSubmittalCard key={idx} item={item} t={t} language={language} onProtectedAction={onProtectedAction} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Submittal;
