import React, { useState, useEffect, useMemo } from 'react';
import { 
  Calendar, RefreshCw, TrendingUp, AlertTriangle, FileText, 
  ExternalLink, Users, AlertCircle, FileCheck, Clock, CheckCircle2,
  ChevronRight, Layers, ShieldAlert, ArrowDownRight, UserCheck, HardHat
} from 'lucide-react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, LabelList 
} from 'recharts';
import { Language } from '../types';
import { TRANSLATIONS } from '../constants';
import { ScheduleData, DelayedTaskItem } from '../services/sheetsService';
import { fetchLatestWeeklyReport, fetchRecentDailyReports, LATEST_WEEKLY_REPORT_FALLBACK_URL, WEEKLY_REPORT_FOLDER_ID } from '../services/driveService';

interface ScheduleProps {
  data: ScheduleData | null;
  loading: boolean;
  error: boolean;
  language: Language;
  onProtectedAction?: (e: React.MouseEvent, url: string) => void;
}

const CustomXAxisTick = ({ x, y, payload }: any) => {
  if (!payload || !payload.value) return null;
  const [date, week] = payload.value.split('|');
  return (
    <g transform={`translate(${x},${y})`}>
      <text x={0} y={0} dy={16} textAnchor="middle" fill="#475569" fontSize={12} fontWeight="bold">
        {date}
      </text>
      <text x={0} y={0} dy={32} textAnchor="middle" fill="#64748b" fontSize={11}>
        {week}
      </text>
    </g>
  );
};

const CustomTooltip = ({ active, payload, label, language }: any) => {
  const t = (key: string) => TRANSLATIONS[language]?.[key] || key;
  if (active && payload && payload.length) {
    const dataItem = payload[0].payload;
    const [date, week] = (label || '').split('|');
    return (
      <div className="bg-slate-900 text-white p-3.5 rounded-xl shadow-xl text-xs space-y-1.5 border border-slate-800 min-w-[200px]">
        <p className="font-bold text-amber-400 border-b border-slate-800 pb-1.5 flex items-center justify-between">
          <span>{week || label}</span>
          <span className="text-slate-400 font-mono text-[10px]">{date}</span>
        </p>
        <div className="flex justify-between items-center text-slate-300 pt-1">
          <span>{t('plan_progress')}:</span>
          <span className="font-extrabold text-blue-400">{dataItem.plan !== null ? `${dataItem.plan}%` : '---'}</span>
        </div>
        <div className="flex justify-between items-center text-slate-300">
          <span>{t('actual_progress')}:</span>
          <span className="font-extrabold text-rose-400">{dataItem.actual !== null ? `${dataItem.actual}%` : '---'}</span>
        </div>
        {dataItem.forecast !== null && (
          <div className="flex justify-between items-center text-slate-300">
            <span>{t('forecast')}:</span>
            <span className="font-extrabold text-emerald-400">{dataItem.forecast}%</span>
          </div>
        )}
        {dataItem.delayedDays !== undefined && dataItem.delayedDays !== null && (
          <div className="flex justify-between items-center pt-1.5 border-t border-slate-800 text-slate-300 mt-1">
            <span className="flex items-center gap-1 font-semibold">
              <Clock className="w-3 h-3 text-rose-400" /> {t('days_delayed')}:
            </span>
            <span className={`font-black px-1.5 py-0.5 rounded ${dataItem.delayedDays > 0 ? 'bg-rose-950 text-rose-400 border border-rose-800' : 'bg-emerald-950 text-emerald-400 border border-emerald-800'}`}>
              {dataItem.delayedDays} {t('days')}
            </span>
          </div>
        )}
      </div>
    );
  }
  return null;
};

const Schedule: React.FC<ScheduleProps> = ({ data, loading, error, language, onProtectedAction }) => {
  const t = (key: string) => TRANSLATIONS[language]?.[key] || key;
  const defaultFolderLink = `https://drive.google.com/drive/folders/${WEEKLY_REPORT_FOLDER_ID}`;
  const DEFECT_LIST_URL = "https://docs.google.com/spreadsheets/d/1FbTT_F03Od1R85TjyaB6qLWyqEm6SOoqLRZATjO26EM/edit?gid=0#gid=0";
  const MEP_FOLDER_LINK = "https://drive.google.com/drive/folders/1QLNb7R1dWFaf2QHdiEmtzG8tFWzMEdCs";

  const [reportLink, setReportLink] = useState<string>(LATEST_WEEKLY_REPORT_FALLBACK_URL);
  const [isFetchingReport, setIsFetchingReport] = useState(false);

  // States for meeting minutes Drive files
  const [weeklyFiles, setWeeklyFiles] = useState<any[]>([]);
  const [mepFiles, setMepFiles] = useState<any[]>([]);
  const [selectedWeeklyId, setSelectedWeeklyId] = useState<string>('');
  const [selectedMepId, setSelectedMepId] = useState<string>('');
  const [loadingWeekly, setLoadingWeekly] = useState<boolean>(true);
  const [loadingMep, setLoadingMep] = useState<boolean>(true);

  useEffect(() => {
    const getReportLink = async () => {
      setIsFetchingReport(true);
      const link = await fetchLatestWeeklyReport();
      if (link) {
        setReportLink(link);
      }
      setIsFetchingReport(false);
    };
    getReportLink();

    const loadWeeklyFiles = async () => {
      try {
        setLoadingWeekly(true);
        const files = await fetchRecentDailyReports('1t5YjAEDdfx7qQmdHXX7IxdV4-REBCJ3G');
        setWeeklyFiles(files || []);
        if (files && files.length > 0) {
          setSelectedWeeklyId(files[0].id);
        }
      } catch (err) {
        console.error("Error loading weekly meeting files:", err);
      } finally {
        setLoadingWeekly(false);
      }
    };

    const loadMepFiles = async () => {
      try {
        setLoadingMep(true);
        const files = await fetchRecentDailyReports('1QLNb7R1dWFaf2QHdiEmtzG8tFWzMEdCs');
        setMepFiles(files || []);
        if (files && files.length > 0) {
          setSelectedMepId(files[0].id);
        }
      } catch (err) {
        console.error("Error loading MEP meeting files:", err);
      } finally {
        setLoadingMep(false);
      }
    };

    loadWeeklyFiles();
    loadMepFiles();
  }, []);

  // Total average manpower
  const totalAverageManpower = useMemo(() => {
    if (!data?.manpowerAvg) return 0;
    return data.manpowerAvg.reduce((sum, item) => sum + Math.round(item.count || 0), 0);
  }, [data]);

  if (loading && !data) {
    return (
      <div className="p-8 flex flex-col justify-center items-center h-64 gap-3">
        <RefreshCw className="w-8 h-8 text-blue-600 animate-spin" />
        <p className="text-xs text-slate-500 font-medium">Đang đồng bộ dữ liệu Báo cáo tuần...</p>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="p-8 text-center text-rose-500 font-medium">
        {t('no_data')}
      </div>
    );
  }

  const rawChartData = data?.weeklyProgress?.map(item => ({
    ...item,
    xAxisLabel: `${item.date}|${item.week}`
  })) || [];

  // Calculate Forecast line using Linear Regression
  const parseDateStr = (str: string | undefined | null) => {
    if (!str) return null;
    const parts = str.split('/');
    if (parts.length === 3) {
      const year = parts[2].length === 2 ? 2000 + parseInt(parts[2], 10) : parseInt(parts[2], 10);
      return new Date(year, parseInt(parts[1], 10) - 1, parseInt(parts[0], 10));
    } else if (parts.length === 2) {
      return new Date(new Date().getFullYear(), parseInt(parts[1], 10) - 1, parseInt(parts[0], 10));
    }
    return null;
  };

  const reportDate = parseDateStr(data?.date) || new Date('2026-07-14');
  let currentWeekIdx = -1;
  let minDiff = Infinity;
  for (let i = 0; i < rawChartData.length; i++) {
    const itemDate = parseDateStr(rawChartData[i].date);
    if (itemDate) {
      const diff = Math.abs(reportDate.getTime() - itemDate.getTime());
      if (diff < minDiff) {
        minDiff = diff;
        currentWeekIdx = i;
      }
    }
  }

  if (currentWeekIdx === -1 && rawChartData.length > 0) {
    currentWeekIdx = 0;
  }

  // Compute delayed days count corresponding to column I of the week displayed on the chart
  const currentWeekDelayedDays = useMemo(() => {
    if (!rawChartData || rawChartData.length === 0) return null;
    if (currentWeekIdx >= 0 && currentWeekIdx < rawChartData.length) {
      const val = rawChartData[currentWeekIdx].delayedDays;
      if (val !== undefined && val !== null) {
        return val;
      }
      for (let i = currentWeekIdx; i >= 0; i--) {
        const v = rawChartData[i].delayedDays;
        if (v !== undefined && v !== null) {
          return v;
        }
      }
    }
    for (let i = rawChartData.length - 1; i >= 0; i--) {
      const v = rawChartData[i].delayedDays;
      if (v !== undefined && v !== null) {
        return v;
      }
    }
    return null;
  }, [rawChartData, currentWeekIdx]);

  const actualPoints = rawChartData
    .map((item, index) => ({ x: index, y: item.actual }))
    .slice(0, currentWeekIdx + 1)
    .filter(p => p.y !== null && p.y !== undefined) as { x: number, y: number }[];

  const n = actualPoints.length;
  const chartDataWithForecast = rawChartData.map(item => ({ ...item, forecast: null as number | null }));

  if (n >= 1) {
    const lastActualPoint = actualPoints[n - 1];
    const lastActualIdx = lastActualPoint.x;
    const lastActualValue = lastActualPoint.y;

    let slope = 0;
    if (n >= 2) {
      let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0;
      for (const p of actualPoints) {
        sumX += p.x;
        sumY += p.y;
        sumXY += p.x * p.y;
        sumX2 += p.x * p.x;
      }
      const denom = (n * sumX2 - sumX * sumX);
      slope = denom !== 0 ? (n * sumXY - sumX * sumY) / denom : 0;
    }

    if (slope <= 0) {
      slope = lastActualIdx > 0 ? lastActualValue / lastActualIdx : 0.5;
    }

    for (let i = lastActualIdx; i < chartDataWithForecast.length; i++) {
      const forecastVal = lastActualValue + slope * (i - lastActualIdx);
      chartDataWithForecast[i].forecast = Math.max(0, Math.min(100, Number(forecastVal.toFixed(2))));
    }
  }

  let windowedChartData = chartDataWithForecast;
  if (chartDataWithForecast.length > 0) {
    let tempChartData = [...chartDataWithForecast];
    let adjustedCurrentWeekIdx = currentWeekIdx;

    const neededEndIndex = currentWeekIdx + 5;
    while (tempChartData.length <= neededEndIndex) {
      const lastItem = tempChartData[tempChartData.length - 1];
      let nextWeek = '';
      let nextDate = '';
      if (lastItem) {
        const weekNumMatch = lastItem.week.match(/\d+/);
        if (weekNumMatch) {
          const num = parseInt(weekNumMatch[0], 10);
          nextWeek = lastItem.week.replace(/\d+/, (num + 1).toString());
        } else {
          nextWeek = lastItem.week + ' +';
        }
        
        const dateParts = lastItem.date.split('/');
        if (dateParts.length >= 2) {
          const day = parseInt(dateParts[0], 10);
          const month = parseInt(dateParts[1], 10) - 1;
          const year = dateParts.length === 3 ? parseInt(dateParts[2], 10) : new Date().getFullYear();
          const d = new Date(year, month, day);
          d.setDate(d.getDate() + 7);
          const nextDayStr = d.getDate().toString().padStart(2, '0');
          const nextMonthStr = (d.getMonth() + 1).toString().padStart(2, '0');
          nextDate = dateParts.length === 3 ? `${nextDayStr}/${nextMonthStr}/${d.getFullYear()}` : `${nextDayStr}/${nextMonthStr}`;
        } else {
          nextDate = lastItem.date;
        }
      } else {
        nextWeek = 'W1';
        nextDate = '01/01';
      }

      tempChartData.push({
        week: nextWeek,
        date: nextDate,
        plan: null,
        actual: null,
        forecast: null,
        delayedDays: null,
        xAxisLabel: `${nextDate}|${nextWeek}`
      } as any);
    }

    const prependedItems: any[] = [];
    while (adjustedCurrentWeekIdx - 5 < 0) {
      const firstItem = prependedItems[0] || tempChartData[0];
      let prevWeek = '';
      let prevDate = '';
      if (firstItem) {
        const weekNumMatch = firstItem.week.match(/\d+/);
        if (weekNumMatch) {
          const num = parseInt(weekNumMatch[0], 10);
          prevWeek = firstItem.week.replace(/\d+/, Math.max(1, num - 1).toString());
        } else {
          prevWeek = firstItem.week + ' -';
        }
        
        const dateParts = firstItem.date.split('/');
        if (dateParts.length >= 2) {
          const day = parseInt(dateParts[0], 10);
          const month = parseInt(dateParts[1], 10) - 1;
          const year = dateParts.length === 3 ? parseInt(dateParts[2], 10) : new Date().getFullYear();
          const d = new Date(year, month, day);
          d.setDate(d.getDate() - 7);
          const prevDayStr = d.getDate().toString().padStart(2, '0');
          const prevMonthStr = (d.getMonth() + 1).toString().padStart(2, '0');
          prevDate = dateParts.length === 3 ? `${prevDayStr}/${prevMonthStr}/${d.getFullYear()}` : `${prevDayStr}/${prevMonthStr}`;
        } else {
          prevDate = firstItem.date;
        }
      } else {
        prevWeek = 'W0';
        prevDate = '01/01';
      }

      prependedItems.unshift({
        week: prevWeek,
        date: prevDate,
        plan: null,
        actual: null,
        forecast: null,
        delayedDays: null,
        xAxisLabel: `${prevDate}|${prevWeek}`
      });
      adjustedCurrentWeekIdx++;
    }

    const finalChartData = [...prependedItems, ...tempChartData];
    windowedChartData = finalChartData.slice(adjustedCurrentWeekIdx - 5, adjustedCurrentWeekIdx + 6);
  } else {
    windowedChartData = [];
  }

  const delayedTasksList = data?.delayedTasks || [];
  const submittals3PlusList = data?.submittals3Plus || [];
  const manpowerAvgList = data?.manpowerAvg || [];

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-8 animate-fade-in pb-20">
      
      {/* HEADER BANNER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
        <div className="flex items-center gap-4">
          <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-3.5 rounded-xl shadow-md text-white">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-2xl font-bold text-slate-900">{t('schedule')}</h2>
              <span className="px-2.5 py-0.5 bg-blue-50 text-blue-700 border border-blue-200 rounded-full text-xs font-extrabold">
                {t('weekly_progress')}
              </span>
            </div>
            <p className="text-slate-500 text-xs font-medium mt-0.5">
              {t('weekly_report_summary_desc')}
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-3">
          <a 
            href={DEFECT_LIST_URL}
            target="_blank" 
            rel="noopener noreferrer"
            onClick={(e) => onProtectedAction && onProtectedAction(e, DEFECT_LIST_URL)}
            className="flex items-center justify-center gap-2 px-3.5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs hover:shadow-md active:scale-95"
          >
            <ExternalLink className="w-3.5 h-3.5 text-white" />
            Defect list
          </a>
          {reportLink && (
            <a 
              href={reportLink} 
              target="_blank" 
              rel="noopener noreferrer"
              onClick={(e) => onProtectedAction && onProtectedAction(e, reportLink)}
              className="flex items-center justify-center gap-2 px-3.5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs hover:shadow-md active:scale-95"
            >
              <FileText className="w-3.5 h-3.5" />
              {t('open_weekly_report')}
            </a>
          )}
        </div>
      </div>

      {/* TOP KPI STATS SUMMARY GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* KPI 1: Số ngày đang trễ */}
        <div className="bg-white p-5 rounded-2xl shadow-xs border border-slate-200 hover:border-rose-300 transition-all flex items-center justify-between group">
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">{t('days_delayed')}</p>
            <p className={`text-3xl font-black tracking-tight mt-1 ${
              currentWeekDelayedDays !== null && currentWeekDelayedDays > 0 ? 'text-rose-600' : 'text-emerald-600'
            }`}>
              {currentWeekDelayedDays !== null ? `${currentWeekDelayedDays} ${t('days')}` : '---'}
            </p>
            <p className="text-[11px] text-slate-400 mt-1">{t('latest_weekly_evaluation')}</p>
          </div>
          <div className={`p-3 rounded-xl border group-hover:scale-105 transition-transform ${
            currentWeekDelayedDays !== null && currentWeekDelayedDays > 0 
              ? 'bg-rose-50 text-rose-600 border-rose-100' 
              : 'bg-emerald-50 text-emerald-600 border-emerald-100'
          }`}>
            <Clock className="w-6 h-6" />
          </div>
        </div>

        {/* KPI 2: Công tác lệch kế hoạch */}
        <div className="bg-white p-5 rounded-2xl shadow-xs border border-slate-200 hover:border-amber-300 transition-all flex items-center justify-between group">
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">{t('off_plan_tasks')}</p>
            <p className="text-3xl font-black text-amber-600 tracking-tight mt-1">{delayedTasksList.length}</p>
            <p className="text-[11px] text-slate-400 mt-1">{t('need_acceleration')}</p>
          </div>
          <div className="p-3 bg-amber-50 text-amber-600 rounded-xl border border-amber-100 group-hover:scale-105 transition-transform">
            <AlertTriangle className="w-6 h-6" />
          </div>
        </div>

        {/* KPI 3: Hồ sơ trình lần 3 trở lên */}
        <div className="bg-white p-5 rounded-2xl shadow-xs border border-slate-200 hover:border-indigo-300 transition-all flex items-center justify-between group">
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">{t('submittals_3plus')}</p>
            <p className="text-3xl font-black text-indigo-600 tracking-tight mt-1">{submittals3PlusList.length}</p>
            <p className="text-[11px] text-slate-400 mt-1">{t('need_review_approval')}</p>
          </div>
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl border border-indigo-100 group-hover:scale-105 transition-transform">
            <ShieldAlert className="w-6 h-6" />
          </div>
        </div>

        {/* KPI 4: Nhân lực trung bình */}
        <div className="bg-white p-5 rounded-2xl shadow-xs border border-slate-200 hover:border-blue-300 transition-all flex items-center justify-between group">
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">{t('avg_manpower_total')}</p>
            <p className="text-3xl font-black text-blue-600 tracking-tight mt-1">{totalAverageManpower} {t('persons')}</p>
            <p className="text-[11px] text-slate-400 mt-1">{t('avg_daily_mobilization')}</p>
          </div>
          <div className="p-3 bg-blue-50 text-blue-600 rounded-xl border border-blue-100 group-hover:scale-105 transition-transform">
            <Users className="w-6 h-6" />
          </div>
        </div>

      </div>

      {/* WEEKLY PROGRESS CHART SECTION */}
      {rawChartData.length > 0 && (
        <div className="bg-white p-4 sm:p-6 rounded-2xl shadow-xs border border-slate-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                <TrendingUp className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-lg">{t('weekly_progress')}</h3>
                <p className="text-xs text-slate-500 font-medium">{t('schedule_comparison_sub')}</p>
              </div>
            </div>

            {currentWeekDelayedDays !== null && (
              <div className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-2 border ${
                currentWeekDelayedDays > 0 
                  ? 'bg-rose-50 text-rose-700 border-rose-200' 
                  : 'bg-emerald-50 text-emerald-700 border-emerald-200'
              }`}>
                <Clock className="w-4 h-4" />
                {t('currently_delayed')} <span className="font-black text-sm">{currentWeekDelayedDays} {t('days')}</span>
              </div>
            )}
          </div>

          <div className="h-[360px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={windowedChartData} margin={{ top: 25, right: 15, left: -15, bottom: 30 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="xAxisLabel" tick={<CustomXAxisTick />} axisLine={false} tickLine={false} />
                <YAxis tick={{fontSize: 12, fill: '#64748b'}} axisLine={false} tickLine={false} dx={-5} domain={['auto', 'auto']} tickFormatter={(val) => `${val}%`} />
                <Tooltip content={<CustomTooltip language={language} />} />
                <Legend verticalAlign="top" align="right" height={36} iconType="circle" wrapperStyle={{ paddingBottom: '10px', fontSize: '12px', fontWeight: '600' }} />
                <Line type="monotone" dataKey="plan" stroke="#3b82f6" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} name={t('plan')}>
                  <LabelList dataKey="plan" position="top" fill="#3b82f6" fontSize={11} fontWeight="bold" formatter={(val: number) => val !== null ? `${val}%` : ''} />
                </Line>
                <Line type="monotone" dataKey="actual" stroke="#ef4444" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} name={t('actual')}>
                  <LabelList dataKey="actual" position="bottom" fill="#ef4444" fontSize={11} fontWeight="bold" formatter={(val: number) => val !== null ? `${val}%` : ''} />
                </Line>
                <Line type="monotone" dataKey="forecast" stroke="#22c55e" strokeWidth={3} strokeDasharray="5 5" dot={false} name={t('forecast')} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* 3 CORE ANALYTICAL PANELS GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* PANEL 1: CÔNG TÁC THI CÔNG KHÔNG ĐÚNG SO VỚI KẾ HOẠCH */}
        <div className="bg-white rounded-2xl shadow-xs border border-slate-200 overflow-hidden flex flex-col">
          <div className="p-4 border-b border-slate-100 bg-amber-50/50 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-amber-100 text-amber-700 rounded-lg">
                <AlertTriangle className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-sm">{t('off_schedule_construction')}</h3>
                <p className="text-[11px] text-slate-500 font-medium">{t('delayed_construction_items')}</p>
              </div>
            </div>
            <span className="px-2.5 py-0.5 bg-amber-100 text-amber-800 border border-amber-200 rounded-full text-xs font-black">
              {delayedTasksList.length} {t('items')}
            </span>
          </div>

          <div className="p-4 flex-1 overflow-y-auto max-h-[420px] custom-scrollbar space-y-2.5">
            {delayedTasksList.length > 0 ? (
              delayedTasksList.map((taskItem, idx) => {
                const taskDesc = typeof taskItem === 'string' ? taskItem : taskItem.description;
                const diffPercent = typeof taskItem === 'object' && taskItem?.diffPercent ? taskItem.diffPercent : null;

                return (
                  <div key={idx} className="p-3 bg-amber-50/30 hover:bg-amber-50/70 border border-amber-100 rounded-xl transition-all flex items-start gap-3 group">
                    <span className="w-5 h-5 rounded-full bg-amber-100 text-amber-800 font-extrabold text-[10px] flex items-center justify-center flex-shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <div className="flex-1 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <p className="text-xs font-bold text-slate-800 leading-snug">
                        {taskDesc}
                      </p>
                      {diffPercent && (
                        <span className="px-2 py-0.5 bg-rose-100 text-rose-800 border border-rose-200 rounded font-black text-[11px] whitespace-nowrap self-start sm:self-center">
                          {t('variance')}: {diffPercent}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="flex flex-col items-center justify-center p-8 text-center text-slate-400 space-y-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-500/40" />
                <p className="text-xs font-semibold">{t('all_tasks_on_schedule')}</p>
              </div>
            )}
          </div>
        </div>

        {/* PANEL 2: CÁC HỒ SƠ TRÌNH LẦN 3 TRỞ LÊN */}
        <div className="bg-white rounded-2xl shadow-xs border border-slate-200 overflow-hidden flex flex-col">
          <div className="p-4 border-b border-slate-100 bg-rose-50/50 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-rose-100 text-rose-700 rounded-lg">
                <ShieldAlert className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-sm">{t('submittals_3plus')}</h3>
                <p className="text-[11px] text-slate-500 font-medium">{t('submittals_3plus_list')}</p>
              </div>
            </div>
            <span className="px-2.5 py-0.5 bg-rose-100 text-rose-800 border border-rose-200 rounded-full text-xs font-black">
              {submittals3PlusList.length} {t('documents')}
            </span>
          </div>

          <div className="p-4 flex-1 overflow-y-auto max-h-[420px] custom-scrollbar space-y-2.5">
            {submittals3PlusList.length > 0 ? (
              submittals3PlusList.map((sub, idx) => (
                <div key={idx} className="p-3 bg-rose-50/30 hover:bg-rose-50/70 border border-rose-100 rounded-xl transition-all flex items-start justify-between gap-3 group">
                  <div className="flex items-start gap-2.5 flex-1">
                    <FileText className="w-4 h-4 text-rose-500 flex-shrink-0 mt-0.5" />
                    <p className="text-xs font-bold text-slate-800 leading-snug">
                      {sub}
                    </p>
                  </div>
                  <span className="px-2 py-0.5 bg-rose-100 text-rose-800 rounded font-black text-[10px] uppercase whitespace-nowrap">
                    {t('submittals_3plus')}
                  </span>
                </div>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center p-8 text-center text-slate-400 space-y-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-500/40" />
                <p className="text-xs font-semibold">{t('no_submittals_3plus')}</p>
              </div>
            )}
          </div>
        </div>

        {/* PANEL 3: THÀNH PHẦN NHÂN SỰ & SỐ NGƯỜI TRUNG BÌNH */}
        <div className="bg-white rounded-2xl shadow-xs border border-slate-200 overflow-hidden flex flex-col">
          <div className="p-4 border-b border-slate-100 bg-blue-50/50 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-blue-100 text-blue-700 rounded-lg">
                <Users className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-sm">{t('avg_manpower')}</h3>
                <p className="text-[11px] text-slate-500 font-medium">{t('site_manpower_structure')}</p>
              </div>
            </div>
            <span className="px-2.5 py-0.5 bg-blue-100 text-blue-800 border border-blue-200 rounded-full text-xs font-black">
              {totalAverageManpower} {t('persons')}
            </span>
          </div>

          <div className="p-4 flex-1 overflow-y-auto max-h-[420px] custom-scrollbar space-y-3">
            {/* Summary Top Banner */}
            <div className="p-3 bg-gradient-to-r from-blue-50 via-indigo-50 to-slate-50 border border-blue-100 rounded-xl flex items-center justify-between">
              <div className="flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-blue-600" />
                <span className="text-xs font-bold text-blue-900">{t('avg_manpower_total')}</span>
              </div>
              <span className="text-xs font-black text-blue-700 bg-white px-2.5 py-1 rounded-lg border border-blue-200 shadow-2xs">
                {totalAverageManpower} {t('persons')}
              </span>
            </div>

            {manpowerAvgList.length > 0 ? (
              <div className="grid grid-cols-1 gap-2.5">
                {manpowerAvgList.map((item, idx) => {
                  const roundedCount = Math.round(item.count || 0);

                  return (
                    <div key={idx} className="p-3 bg-slate-50 hover:bg-slate-100/80 border border-slate-200/80 rounded-xl transition-all flex items-center justify-between group">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-700 font-extrabold text-xs flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                          <HardHat className="w-4 h-4 text-blue-600" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-800">{item.role}</p>
                          <p className="text-[10px] text-slate-400 font-medium">{t('personnel_breakdown')}</p>
                        </div>
                      </div>
                      <span className="px-3 py-1 bg-white text-slate-900 font-extrabold text-xs rounded-xl border border-slate-200 shadow-2xs">
                        {roundedCount} <span className="text-[11px] font-normal text-slate-500">{t('persons')}</span>
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center p-8 text-center text-slate-400 space-y-2">
                <Users className="w-8 h-8 text-slate-300" />
                <p className="text-xs font-semibold">{t('no_avg_manpower_data')}</p>
              </div>
            )}
          </div>
        </div>

      </div>

      {/* BOTTOM SECTION: 2 KHUNG PREVIEW BIÊN BẢN HỌP (TUẦN & MEP) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-4 border-t border-slate-200">
        
        {/* Weekly Meeting Minutes Frame */}
        <div className="bg-white rounded-2xl shadow-xs border border-slate-200 overflow-hidden flex flex-col h-[750px]">
          <div className="p-4 border-b border-slate-100 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-500 animate-pulse"></span>
              <h3 className="font-bold text-slate-900 text-base">{t('weekly_meeting_minutes')}</h3>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-slate-500">{t('review_label')}</span>
              {loadingWeekly ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-blue-500" />
              ) : weeklyFiles.length > 0 ? (
                <select
                  value={selectedWeeklyId}
                  onChange={(e) => setSelectedWeeklyId(e.target.value)}
                  className="border border-slate-200 rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 max-w-[200px] truncate"
                >
                  {weeklyFiles.map((file, idx) => (
                    <option key={file.id} value={file.id}>
                      {idx === 0 ? `${t('latest_tag')} ${file.name}` : file.name}
                    </option>
                  ))}
                </select>
              ) : (
                <span className="text-xs text-slate-400">{t('file_not_found')}</span>
              )}
            </div>
          </div>
          <div className="flex-1 bg-slate-100 relative">
            {selectedWeeklyId ? (
              <iframe
                src={`https://drive.google.com/file/d/${selectedWeeklyId}/preview`}
                width="100%"
                height="100%"
                frameBorder="0"
                title={t('weekly_meeting_minutes')}
                className="w-full h-full"
                allow="autoplay"
              ></iframe>
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
                <FileText className="w-12 h-12 text-slate-300 mb-3" />
                <p className="text-slate-600 font-medium text-sm">{t('no_weekly_meeting_file')}</p>
                <a
                  href="https://drive.google.com/drive/folders/1t5YjAEDdfx7qQmdHXX7IxdV4-REBCJ3G"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition inline-flex items-center gap-1.5"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  {t('open_drive_folder')}
                </a>
              </div>
            )}
          </div>
        </div>

        {/* MEP Meeting Minutes Frame */}
        <div className="bg-white rounded-2xl shadow-xs border border-slate-200 overflow-hidden flex flex-col h-[750px]">
          <div className="p-4 border-b border-slate-100 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <h3 className="font-bold text-slate-900 text-base">{t('mep_meeting_minutes')}</h3>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-slate-500">{t('review_label')}</span>
              {loadingMep ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-emerald-500" />
              ) : mepFiles.length > 0 ? (
                <select
                  value={selectedMepId}
                  onChange={(e) => setSelectedMepId(e.target.value)}
                  className="border border-slate-200 rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 max-w-[200px] truncate"
                >
                  {mepFiles.map((file, idx) => (
                    <option key={file.id} value={file.id}>
                      {idx === 0 ? `${t('latest_tag')} ${file.name}` : file.name}
                    </option>
                  ))}
                </select>
              ) : (
                <span className="text-xs text-slate-400">{t('file_not_found')}</span>
              )}
            </div>
          </div>
          <div className="flex-1 bg-slate-100 relative">
            {selectedMepId ? (
              <iframe
                src={`https://drive.google.com/file/d/${selectedMepId}/preview`}
                width="100%"
                height="100%"
                frameBorder="0"
                title={t('mep_meeting_minutes')}
                className="w-full h-full"
                allow="autoplay"
              ></iframe>
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
                <FileText className="w-12 h-12 text-slate-300 mb-3" />
                <p className="text-slate-600 font-medium text-sm">{t('file_not_found')}</p>
                <a
                  href={MEP_FOLDER_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition inline-flex items-center gap-1.5"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  {t('open_drive_folder')}
                </a>
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
};

export default Schedule;
