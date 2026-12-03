import React, { useState, useEffect, useMemo } from 'react';
import { 
  ShoppingBag, Search, ExternalLink, RefreshCw, 
  Calendar, CheckCircle2, Clock, AlertCircle, Building2, Truck, FileSpreadsheet
} from 'lucide-react';
import { Language } from '../types';
import { parseCSV } from './IssuesList';

interface ProcurementPlanProps {
  language: Language;
  onProtectedAction?: (e: React.MouseEvent, url: string) => void;
}

// PMH Data Format
export interface ProcurementItem {
  stt: string;
  category: string;
  conditions: string;
  tenderStartDate: string;
  contractorRequiredDate: string;
  constructionConditions: string;
  mainContractorSchedule: string;
  orderLeadTime: string;
  notes: string;
}

export interface OtherProcurementItem {
  stt: string;
  category: string;
  conditions: string;
  orderLeadTime: string;
  notes: string;
}

export interface PMHSheetData {
  mainItems: ProcurementItem[];
  otherItems: OtherProcurementItem[];
}

// MC Data Format
export interface MCItem {
  no: string;
  itemWorks: string;
  startDate: string;
  submissionDate: string;
  remark: string;
  isCategoryHeader: boolean;
}

export interface MCSheetData {
  items: MCItem[];
  notesFooter?: string;
}

const SHEET_URL = "https://docs.google.com/spreadsheets/d/1Ei9tAIdX9VrZuOURw0MFy51-d0JTg8dkboNz8GLzWz0/edit#gid=1573500963";

const ProcurementPlan: React.FC<ProcurementPlanProps> = ({ language, onProtectedAction }) => {
  const [activeSubTab, setActiveSubTab] = useState<'PMH' | 'MC'>('PMH');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  const [dataPMH, setDataPMH] = useState<PMHSheetData | null>(null);
  const [dataMC, setDataMC] = useState<MCSheetData | null>(null);

  // Parse PMH CSV (GID 1573500963)
  const parsePMHCSV = (text: string): PMHSheetData => {
    const rawRows = parseCSV(text);
    const mainItems: ProcurementItem[] = [];
    const otherItems: OtherProcurementItem[] = [];

    let isOtherSection = false;

    for (let i = 0; i < rawRows.length; i++) {
      const row = rawRows[i];
      if (!row || row.length === 0) continue;

      const firstCol = (row[0] || '').trim();
      
      if (firstCol.toLowerCase().includes('hạng mục khác')) {
        isOtherSection = true;
        continue;
      }

      if (firstCol === 'STT') {
        continue;
      }

      if (!isOtherSection) {
        if (row[1] && row[1].trim()) {
          mainItems.push({
            stt: row[0] || '',
            category: row[1] || '',
            conditions: row[2] || '',
            tenderStartDate: row[3] || '',
            contractorRequiredDate: row[4] || '',
            constructionConditions: row[5] || '',
            mainContractorSchedule: row[6] || row[7] || '',
            orderLeadTime: row[8] || '',
            notes: row[9] || ''
          });
        }
      } else {
        if (row[1] && row[1].trim()) {
          otherItems.push({
            stt: row[0] || '',
            category: row[1] || '',
            conditions: row[2] || '',
            orderLeadTime: row[8] || row[7] || '',
            notes: row[9] || row[8] || ''
          });
        }
      }
    }

    return { mainItems, otherItems };
  };

  // Parse MC CSV (GID 463708799)
  const parseMCCSV = (text: string): MCSheetData => {
    const rawRows = parseCSV(text);
    const items: MCItem[] = [];
    let notesFooter = '';

    for (let i = 0; i < rawRows.length; i++) {
      const row = rawRows[i];
      if (!row || row.length === 0) continue;

      // Check for footer note
      const fullText = row.join(' ');
      if (fullText.includes('Ghi chú:') || fullText.includes('bóc tách riêng biệt')) {
        notesFooter = fullText.trim();
        continue;
      }

      const col0 = (row[0] || '').trim(); // No. or STT
      const col1 = (row[1] || '').trim(); // Item works
      const col2 = (row[2] || '').trim(); // Start date
      const col3 = (row[3] || '').trim(); // Submission date
      const col4 = (row[4] || '').trim(); // Remark

      if (!col0 && !col1) continue;
      if (col0.toLowerCase().includes('no.') || col1.toLowerCase().includes('item works')) continue;

      // Determine if category header (e.g., No = "1", "2", "3" without dates or sub-numbers)
      const isHeader = !col0.includes('.') && (!col2 && !col3);

      items.push({
        no: col0,
        itemWorks: col1,
        startDate: col2,
        submissionDate: col3,
        remark: col4,
        isCategoryHeader: isHeader
      });
    }

    return { items, notesFooter };
  };

  const fetchSheetData = async () => {
    setLoading(true);
    setError(false);
    try {
      const [resPmh, resMc] = await Promise.all([
        fetch('https://docs.google.com/spreadsheets/d/1Ei9tAIdX9VrZuOURw0MFy51-d0JTg8dkboNz8GLzWz0/export?format=csv&gid=1573500963'),
        fetch('https://docs.google.com/spreadsheets/d/1Ei9tAIdX9VrZuOURw0MFy51-d0JTg8dkboNz8GLzWz0/export?format=csv&gid=463708799')
      ]);

      if (resPmh.ok) {
        const textPmh = await resPmh.text();
        setDataPMH(parsePMHCSV(textPmh));
      }
      if (resMc.ok) {
        const textMc = await resMc.text();
        setDataMC(parseMCCSV(textMc));
      }
    } catch (err) {
      console.error('Error loading procurement data:', err);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSheetData();
  }, []);

  // Helper to check if a date string is upcoming or overdue (e.g. within 45 days or past)
  const isUpcomingOrOverdue = (dateStr?: string): boolean => {
    if (!dateStr || !dateStr.trim() || dateStr === '—') return false;
    const clean = dateStr.trim();
    const match = clean.match(/(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?/);
    if (!match) return false;
    const day = parseInt(match[1], 10);
    const month = parseInt(match[2], 10) - 1;
    let year = match[3] ? parseInt(match[3], 10) : new Date().getFullYear();
    if (year < 100) year += 2000;
    
    const dateObj = new Date(year, month, day);
    if (isNaN(dateObj.getTime())) return false;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const diffDays = Math.ceil((dateObj.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    return diffDays <= 45; // Upcoming or past due
  };

  // Filtered PMH
  const filteredPMHMain = useMemo(() => {
    if (!dataPMH?.mainItems) return [];
    if (!searchQuery.trim()) return dataPMH.mainItems;
    const q = searchQuery.toLowerCase();
    return dataPMH.mainItems.filter(item => 
      item.category.toLowerCase().includes(q) ||
      item.conditions.toLowerCase().includes(q) ||
      item.notes.toLowerCase().includes(q) ||
      item.constructionConditions.toLowerCase().includes(q)
    );
  }, [dataPMH, searchQuery]);

  const filteredPMHOther = useMemo(() => {
    if (!dataPMH?.otherItems) return [];
    if (!searchQuery.trim()) return dataPMH.otherItems;
    const q = searchQuery.toLowerCase();
    return dataPMH.otherItems.filter(item => 
      item.category.toLowerCase().includes(q) ||
      item.notes.toLowerCase().includes(q) ||
      item.orderLeadTime.toLowerCase().includes(q)
    );
  }, [dataPMH, searchQuery]);

  // Filtered MC
  const filteredMCItems = useMemo(() => {
    if (!dataMC?.items) return [];
    if (!searchQuery.trim()) return dataMC.items;
    const q = searchQuery.toLowerCase();
    return dataMC.items.filter(item => 
      item.itemWorks.toLowerCase().includes(q) ||
      item.remark.toLowerCase().includes(q) ||
      item.no.toLowerCase().includes(q) ||
      item.startDate.toLowerCase().includes(q) ||
      item.submissionDate.toLowerCase().includes(q)
    );
  }, [dataMC, searchQuery]);

  const handleOpenSheet = (e: React.MouseEvent) => {
    const currentGid = activeSubTab === 'PMH' ? '1573500963' : '463708799';
    const targetUrl = `https://docs.google.com/spreadsheets/d/1Ei9tAIdX9VrZuOURw0MFy51-d0JTg8dkboNz8GLzWz0/edit#gid=${currentGid}`;
    if (onProtectedAction) {
      onProtectedAction(e, targetUrl);
    } else {
      window.open(targetUrl, '_blank');
    }
  };

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-8 animate-fade-in pb-20">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 p-6 sm:p-8 rounded-2xl shadow-sm text-white border border-slate-700/60 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-600/20 rounded-xl border border-blue-500/30 text-blue-400">
              <ShoppingBag className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
                {language === 'EN' ? 'Procurement Plan' : 'Kế hoạch mua hàng'}
              </h1>
              <p className="text-slate-300 text-xs sm:text-sm mt-0.5">
                {language === 'EN' ? 'Live data from' : 'Dữ liệu trực tiếp từ tab'} <strong className="text-blue-400 font-bold">{activeSubTab === 'PMH' ? (language === 'EN' ? 'PMH (Developer)' : 'PMH (Chủ đầu tư)') : (language === 'EN' ? 'MC (Main Contractor)' : 'MC (Thầu chính)')}</strong> {language === 'EN' ? 'in project Google Sheet' : 'trong Google Sheet dự án'}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 self-start md:self-auto shrink-0">
          <button
            onClick={fetchSheetData}
            disabled={loading}
            className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600 rounded-xl text-xs font-bold flex items-center gap-2 transition-all active:scale-95"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-blue-400' : ''}`} />
            {loading ? (language === 'EN' ? 'Loading...' : 'Đang tải...') : (language === 'EN' ? 'Refresh' : 'Làm mới')}
          </button>

          <button
            onClick={handleOpenSheet}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm transition-all active:scale-95"
          >
            <ExternalLink className="w-3.5 h-3.5" /> {language === 'EN' ? 'Open Sheet' : 'Mở Sheet'} {activeSubTab}
          </button>
        </div>
      </div>

      {/* Navigation Sub-Tabs & Search Controls */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 bg-white p-3 rounded-2xl border border-slate-200 shadow-2xs">
        
        {/* Tab Toggle (PMH vs MC) */}
        <div className="flex bg-slate-100 p-1.5 rounded-xl border border-slate-200/80 self-start sm:self-auto">
          <button
            onClick={() => setActiveSubTab('PMH')}
            className={`px-5 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
              activeSubTab === 'PMH'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Building2 className="w-4 h-4" /> {language === 'EN' ? 'PMH Tab (Developer)' : 'Tab PMH (CĐT)'}
          </button>

          <button
            onClick={() => setActiveSubTab('MC')}
            className={`px-5 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
              activeSubTab === 'MC'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Truck className="w-4 h-4" /> {language === 'EN' ? 'MC Tab (Main Contractor)' : 'Tab MC (Thầu chính)'}
          </button>
        </div>

        {/* Search Bar */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder={language === 'EN' ? `Search in tab ${activeSubTab}...` : `Tìm kiếm trong tab ${activeSubTab}...`}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
          />
        </div>
      </div>

      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
              {language === 'EN' ? 'Selected Tab' : 'Tab đang chọn'}
            </span>
            <div className="text-xl font-black text-slate-900 flex items-center gap-2">
              <FileSpreadsheet className="w-5 h-5 text-blue-600" />
              {activeSubTab === 'PMH' ? (language === 'EN' ? 'PMH Data' : 'Dữ liệu PMH') : (language === 'EN' ? 'MC Data' : 'Dữ liệu MC')}
            </div>
          </div>
          <div className="p-3 bg-blue-50 text-blue-600 rounded-xl border border-blue-100">
            {activeSubTab === 'PMH' ? <Building2 className="w-5 h-5" /> : <Truck className="w-5 h-5" />}
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
              {language === 'EN' ? 'Total Items' : 'Tổng số hạng mục'}
            </span>
            <div className="text-2xl font-black text-blue-600">
              {activeSubTab === 'PMH' 
                ? (dataPMH?.mainItems.length || 0) + (dataPMH?.otherItems.length || 0)
                : (dataMC?.items.length || 0)}
            </div>
          </div>
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl border border-indigo-100">
            <ShoppingBag className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* RENDER CONTENT ACCORDING TO SUB TAB */}
      {activeSubTab === 'PMH' ? (
        <>
          {/* PMH Main Table */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div>
                <h2 className="font-bold text-slate-900 text-base flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-blue-600" /> {language === 'EN' ? '1. Main Procurement Items (Developer PMH)' : '1. Hạng mục mua sắm chính (Chủ Đầu Tư PMH)'}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {language === 'EN' ? 'Data from PMH tab in Google Sheet (GID 1573500963)' : 'Dữ liệu từ tab PMH trong Google Sheet (GID 1573500963)'}
                </p>
              </div>
              <span className="text-xs font-bold text-blue-700 bg-blue-50 px-3 py-1 rounded-full border border-blue-100">
                {filteredPMHMain.length} {language === 'EN' ? 'items' : 'hạng mục'}
              </span>
            </div>

            {loading ? (
              <div className="p-12 text-center text-slate-400 space-y-3">
                <RefreshCw className="w-8 h-8 animate-spin mx-auto text-blue-500" />
                <p className="text-xs font-medium">{language === 'EN' ? 'Loading Google Sheets data...' : 'Đang tải dữ liệu từ Google Sheets...'}</p>
              </div>
            ) : error ? (
              <div className="p-12 text-center text-rose-500 space-y-3">
                <AlertCircle className="w-8 h-8 mx-auto" />
                <p className="text-xs font-medium">{language === 'EN' ? 'Failed to load data. Please check connection.' : 'Không thể tải dữ liệu. Vui lòng kiểm tra lại kết nối.'}</p>
              </div>
            ) : filteredPMHMain.length === 0 ? (
              <div className="p-12 text-center text-slate-400">
                <p className="text-xs font-medium">{language === 'EN' ? `No items found matching "${searchQuery}".` : `Không tìm thấy hạng mục nào phù hợp với từ khóa "${searchQuery}".`}</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-100/80 text-slate-600 font-bold uppercase tracking-wider border-b border-slate-200">
                      <th className="py-3.5 px-4 w-12 text-center">STT</th>
                      <th className="py-3.5 px-4 min-w-[280px]">{language === 'EN' ? 'Category' : 'Hạng mục'}</th>
                      <th className="py-3.5 px-4 w-36 text-center">{language === 'EN' ? 'Tender Start' : 'Bắt đầu Tender'}</th>
                      <th className="py-3.5 px-4 w-36 text-center">{language === 'EN' ? 'Required Contractor' : 'Có thầu trước'}</th>
                      <th className="py-3.5 px-4 w-36 text-center">{language === 'EN' ? 'Main Contractor' : 'Thầu chính'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {filteredPMHMain.map((item, idx) => {
                      const isTenderUrgent = isUpcomingOrOverdue(item.tenderStartDate);
                      const isContractorUrgent = isUpcomingOrOverdue(item.contractorRequiredDate);
                      const isUrgent = isTenderUrgent || isContractorUrgent;

                      return (
                        <tr 
                          key={idx} 
                          className={`transition-colors ${
                            isUrgent 
                              ? 'bg-rose-50/80 hover:bg-rose-100/80 border-l-4 border-l-rose-500' 
                              : 'hover:bg-slate-50/80'
                          }`}
                        >
                          <td className={`py-4 px-4 text-center font-bold ${isUrgent ? 'text-rose-700 bg-rose-100/50' : 'text-slate-500 bg-slate-50/30'}`}>
                            {item.stt || idx + 1}
                          </td>
                          <td className="py-4 px-4 font-bold text-slate-900 whitespace-pre-line leading-relaxed">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span>{item.category}</span>
                              {isUrgent && (
                                <span className="px-2 py-0.5 bg-rose-600 text-white text-[10px] font-black rounded-md uppercase tracking-wider animate-pulse">
                                  {language === 'EN' ? 'Upcoming' : 'Sắp đến'}
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="py-4 px-4 text-center font-semibold text-slate-800">
                            {item.tenderStartDate ? (
                              <span className={`inline-block px-2.5 py-1 rounded-md border font-bold text-[11px] ${
                                isTenderUrgent 
                                  ? 'bg-rose-600 text-white border-rose-700 shadow-xs' 
                                  : 'bg-blue-50 text-blue-700 border-blue-100'
                              }`}>
                                {item.tenderStartDate}
                              </span>
                            ) : '—'}
                          </td>
                          <td className="py-4 px-4 text-center font-semibold text-slate-800">
                            {item.contractorRequiredDate ? (
                              <span className={`inline-block px-2.5 py-1 rounded-md border font-bold text-[11px] ${
                                isContractorUrgent 
                                  ? 'bg-rose-600 text-white border-rose-700 shadow-xs' 
                                  : 'bg-amber-50 text-amber-700 border-amber-100'
                              }`}>
                                {item.contractorRequiredDate}
                              </span>
                            ) : '—'}
                          </td>
                          <td className="py-4 px-4 text-center font-medium text-slate-700">
                            {item.mainContractorSchedule || '—'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* PMH Secondary Table */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div>
                <h2 className="font-bold text-slate-900 text-base flex items-center gap-2">
                  <Truck className="w-5 h-5 text-emerald-600" /> {language === 'EN' ? '2. Other Items & Lead Time (PMH)' : '2. Hạng mục khác & Thời gian đặt hàng vật tư (PMH)'}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {language === 'EN' ? 'Material order lead-time & origin' : 'Thời gian Lead-time đặt mua & xuất xứ vật tư'}
                </p>
              </div>
              <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100">
                {filteredPMHOther.length} {language === 'EN' ? 'materials' : 'vật tư'}
              </span>
            </div>

            {filteredPMHOther.length === 0 ? (
              <div className="p-8 text-center text-slate-400">
                <p className="text-xs font-medium">{language === 'EN' ? 'No secondary materials found.' : 'Không có vật tư phụ hoặc không tìm thấy theo tìm kiếm.'}</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-100/80 text-slate-600 font-bold uppercase tracking-wider border-b border-slate-200">
                      <th className="py-3.5 px-4 w-12 text-center">STT</th>
                      <th className="py-3.5 px-4 min-w-[250px]">{language === 'EN' ? 'Category / Material' : 'Hạng mục / Vật tư'}</th>
                      <th className="py-3.5 px-4 w-40 text-center">{language === 'EN' ? 'Order Lead Time' : 'Thời gian đặt hàng'}</th>
                      <th className="py-3.5 px-4 min-w-[250px]">{language === 'EN' ? 'Notes / Origin' : 'Ghi chú / Xuất xứ'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {filteredPMHOther.map((item, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-4 px-4 text-center font-bold text-slate-500 bg-slate-50/30">
                          {item.stt || idx + 1}
                        </td>
                        <td className="py-4 px-4 font-bold text-slate-900 leading-relaxed">
                          {item.category}
                        </td>
                        <td className="py-4 px-4 text-center">
                          <span className="inline-block px-3 py-1 bg-amber-50 text-amber-700 font-black rounded-lg border border-amber-200 text-xs">
                            {item.orderLeadTime || '—'}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-slate-600 leading-relaxed italic">
                          {item.notes || '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      ) : (
        /* MC TABLE (GID 463708799) */
        <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
            <div>
              <h2 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <Truck className="w-5 h-5 text-blue-600" /> {language === 'EN' ? 'Construction Items & Submittal Schedule (Main Contractor MC)' : 'Hạng mục thi công & Tiến độ trình nộp (Thầu chính MC)'}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {language === 'EN' ? 'Data from MC tab in Google Sheet (GID 463708799)' : 'Dữ liệu chính xác từ tab MC trong Google Sheet (GID 463708799)'}
              </p>
            </div>
            <span className="text-xs font-bold text-blue-700 bg-blue-50 px-3 py-1 rounded-full border border-blue-100">
              {filteredMCItems.length} {language === 'EN' ? 'items' : 'công tác / vật tư'}
            </span>
          </div>

          {loading ? (
            <div className="p-12 text-center text-slate-400 space-y-3">
              <RefreshCw className="w-8 h-8 animate-spin mx-auto text-blue-500" />
              <p className="text-xs font-medium">{language === 'EN' ? 'Loading MC tab data...' : 'Đang tải dữ liệu từ Google Sheets (Tab MC)...'}</p>
            </div>
          ) : error ? (
            <div className="p-12 text-center text-rose-500 space-y-3">
              <AlertCircle className="w-8 h-8 mx-auto" />
              <p className="text-xs font-medium">{language === 'EN' ? 'Failed to load MC tab data. Please try again.' : 'Không thể tải dữ liệu tab MC. Vui lòng thử lại.'}</p>
            </div>
          ) : filteredMCItems.length === 0 ? (
            <div className="p-12 text-center text-slate-400">
              <p className="text-xs font-medium">{language === 'EN' ? `No items found in MC tab matching "${searchQuery}".` : `Không tìm thấy hạng mục nào trong tab MC phù hợp với "${searchQuery}".`}</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-100/80 text-slate-600 font-bold uppercase tracking-wider border-b border-slate-200">
                    <th className="py-3.5 px-4 w-16 text-center">STT / No.</th>
                    <th className="py-3.5 px-4 min-w-[300px]">{language === 'EN' ? 'Item Works / Material' : 'Hạng mục / Vật tư thi công (Item works)'}</th>
                    <th className="py-3.5 px-4 w-32 text-center">{language === 'EN' ? 'Start Date' : 'Ngày bắt đầu (Start Date)'}</th>
                    <th className="py-3.5 px-4 w-32 text-center">{language === 'EN' ? 'Submission Date' : 'Hạn nộp hồ sơ (Submission Date)'}</th>
                    <th className="py-3.5 px-4 min-w-[250px]">{language === 'EN' ? 'Area / Remarks' : 'Khu vực / Ghi chú (Remark)'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {filteredMCItems.map((item, idx) => {
                    if (item.isCategoryHeader) {
                      return (
                        <tr key={idx} className="bg-slate-800 text-white font-black text-xs">
                          <td className="py-3 px-4 text-center font-bold text-blue-300 bg-slate-900/60">
                            {item.no}
                          </td>
                          <td colSpan={4} className="py-3 px-4 text-slate-100 uppercase tracking-wide">
                            {item.itemWorks}
                          </td>
                        </tr>
                      );
                    }

                    const isStartUrgent = isUpcomingOrOverdue(item.startDate);
                    const isSubmissionUrgent = isUpcomingOrOverdue(item.submissionDate);
                    const isUrgent = isStartUrgent || isSubmissionUrgent;

                    return (
                      <tr 
                        key={idx} 
                        className={`transition-colors ${
                          isUrgent 
                            ? 'bg-rose-50/80 hover:bg-rose-100/80 border-l-4 border-l-rose-500' 
                            : 'hover:bg-slate-50/80'
                        }`}
                      >
                        <td className={`py-3.5 px-4 text-center font-bold ${isUrgent ? 'text-rose-700 bg-rose-100/50' : 'text-slate-500 bg-slate-50/30'}`}>
                          {item.no}
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-slate-900 leading-relaxed">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span>{item.itemWorks}</span>
                            {isUrgent && (
                              <span className="px-2 py-0.5 bg-rose-600 text-white text-[10px] font-black rounded-md uppercase tracking-wider animate-pulse">
                                {language === 'EN' ? 'Upcoming' : 'Sắp đến'}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-center font-medium text-slate-800">
                          {item.startDate ? (
                            <span className={`inline-block px-2.5 py-1 rounded-md border font-bold text-[11px] ${
                              isStartUrgent 
                                ? 'bg-rose-600 text-white border-rose-700 shadow-xs' 
                                : 'bg-blue-50 text-blue-700 border-blue-100'
                            }`}>
                              {item.startDate}
                            </span>
                          ) : '—'}
                        </td>
                        <td className="py-3.5 px-4 text-center font-medium text-slate-800">
                          {item.submissionDate ? (
                            <span className={`inline-block px-2.5 py-1 rounded-md border font-bold text-[11px] ${
                              isSubmissionUrgent 
                                ? 'bg-rose-600 text-white border-rose-700 shadow-xs' 
                                : 'bg-amber-50 text-amber-700 border-amber-100'
                            }`}>
                              {item.submissionDate}
                            </span>
                          ) : '—'}
                        </td>
                        <td className="py-3.5 px-4 text-slate-600 leading-relaxed italic">
                          {item.remark || '—'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {dataMC?.notesFooter && (
                <div className="p-4 bg-amber-50/60 border-t border-amber-100 text-amber-900 text-xs italic">
                  💡 <strong>{language === 'EN' ? 'Project Note:' : 'Ghi chú dự án:'}</strong> {dataMC.notesFooter}
                </div>
              )}
            </div>
          )}
        </div>
      )}

    </div>
  );
};

export default ProcurementPlan;
