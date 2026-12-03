import React, { useState, useEffect, useMemo } from 'react';
import { 
    FileText, RefreshCw, Wrench, Users, CloudSun, Calendar, 
    CheckCircle2, AlertCircle, ArrowRight, Sparkles, Sun, HardHat, ListTodo, ClipboardList, PlusCircle, ExternalLink 
} from 'lucide-react';
import { Language } from '../types';
import { TRANSLATIONS } from '../constants';
import { ScheduleData, EquipmentData, DailyTabData } from '../services/sheetsService';
import { fetchRecentDailyReports, DriveReportFile } from '../services/driveService';

interface DailyReportProps {
    data: ScheduleData | null;
    equipment: EquipmentData | null;
    dailyTab?: DailyTabData | null;
    loading: boolean;
    error: boolean;
    language: Language;
}

const REPORT_FILE_LINKS: Record<string, string> = {};

const DailyReport: React.FC<DailyReportProps> = ({ data, equipment, dailyTab, loading, error, language }) => {
    const t = (key: string) => TRANSLATIONS[language][key] || key;

    const [driveFiles, setDriveFiles] = useState<DriveReportFile[]>([]);
    const [selectedFileId, setSelectedFileId] = useState<string>('');
    const [loadingDrive, setLoadingDrive] = useState<boolean>(true);

    const recentDates = useMemo(() => {
        return Array.from({ length: 7 }).map((_, i) => {
            const d = new Date();
            d.setDate(d.getDate() - i);
            return d.toLocaleDateString('vi-VN');
        });
    }, []);

    const [selectedDate, setSelectedDate] = useState<string>(data?.date || recentDates[0]);

    useEffect(() => {
        if (data?.date) {
            setSelectedDate(data.date);
        }
    }, [data?.date]);

    useEffect(() => {
        const loadDriveFiles = async () => {
            try {
                setLoadingDrive(true);
                const files = await fetchRecentDailyReports();
                setDriveFiles(files || []);
                if (files && files.length > 0) {
                    setSelectedFileId(files[0].id);
                }
            } catch (err) {
                console.error("Error loading drive files in DailyReport:", err);
            } finally {
                setLoadingDrive(false);
            }
        };
        loadDriveFiles();
    }, []);

    if (loading && !data && !dailyTab) {
        return (
            <div className="p-8 flex justify-center items-center h-64">
                <RefreshCw className="w-8 h-8 text-blue-500 animate-spin" />
            </div>
        );
    }

    if (error && !data && !dailyTab) {
        return (
            <div className="p-8 text-center text-red-500">
                {t('no_data')}
            </div>
        );
    }

    const currentFileUrl = driveFiles.length > 0 && selectedFileId
        ? `https://drive.google.com/file/d/${selectedFileId}/preview`
        : REPORT_FILE_LINKS[selectedDate];

    const displayDate = selectedDate || data?.date || recentDates[0];

    // Total manpower & equipment calculation for header summary
    const totalPersonnel = dailyTab?.personnel?.reduce((sum, item) => {
        const num = typeof item.count === 'number' ? item.count : parseFloat(String(item.count));
        return sum + (isNaN(num) ? 0 : num);
    }, 0) || 0;

    const totalEquipment = dailyTab?.equipment?.reduce((sum, item) => {
        const num = typeof item.count === 'number' ? item.count : parseFloat(String(item.count));
        return sum + (isNaN(num) ? 0 : num);
    }, 0) || 0;

    return (
        <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-6 animate-fade-in pb-20">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
                <div className="flex items-center gap-4">
                    <div className="bg-blue-600 p-3 rounded-xl shadow-md text-white">
                        <FileText className="w-6 h-6" />
                    </div>
                    <div>
                        <div className="flex items-center gap-2 flex-wrap">
                            <h2 className="text-2xl font-bold text-slate-800">
                                {t('daily_report')}
                            </h2>
                            {displayDate && (
                                <span className="bg-blue-50 text-blue-700 px-2.5 py-1 rounded-lg text-xs font-semibold border border-blue-100 flex items-center gap-1">
                                    <Calendar className="w-3.5 h-3.5" />
                                    {displayDate}
                                </span>
                            )}
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">
                            {t('daily_report_summary_desc')}
                        </p>
                    </div>
                </div>

                {/* Right Action Bar: Weather Quick Badge & "Tạo báo cáo ngày" button */}
                <div className="flex items-center gap-3 flex-wrap self-start md:self-auto">
                    {dailyTab?.weather ? (
                        <div className="flex items-center gap-2 bg-amber-50/80 border border-amber-200 px-3.5 py-2 rounded-xl text-amber-900">
                            <CloudSun className="w-5 h-5 text-amber-600 shrink-0" />
                            <div>
                                <span className="text-xs text-amber-600 font-semibold uppercase tracking-wider block">{t('weather')}</span>
                                <span className="text-sm font-bold text-amber-900">{dailyTab.weather}</span>
                            </div>
                        </div>
                    ) : (
                        <div className="flex items-center gap-2 bg-amber-50/80 border border-amber-200 px-3.5 py-2 rounded-xl text-amber-900">
                            <CloudSun className="w-5 h-5 text-amber-600 shrink-0" />
                            <div>
                                <span className="text-xs text-amber-600 font-semibold uppercase tracking-wider block">{t('weather')}</span>
                                <span className="text-sm font-bold text-amber-900">Nắng nhẹ</span>
                            </div>
                        </div>
                    )}

                    <a 
                        href="https://construction-daily-report-schema-402635917942.us-west1.run.app" 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white font-bold text-xs rounded-xl shadow-xs transition-all duration-200"
                    >
                        <PlusCircle className="w-4 h-4" />
                        <span>Tạo báo cáo ngày</span>
                        <ExternalLink className="w-3.5 h-3.5 opacity-80" />
                    </a>
                </div>
            </div>

            {/* AI Summary Section ("Tóm tắt của AI") */}
            {((data?.dailyNotes && data.dailyNotes.length > 0) || (data?.mepNotes && data.mepNotes.length > 0)) && (
                <div className="bg-gradient-to-r from-blue-900 to-indigo-900 rounded-2xl p-5 text-white shadow-md relative overflow-hidden">
                    <div className="absolute right-0 top-0 translate-x-4 -translate-y-4 opacity-10 pointer-events-none">
                        <Sparkles className="w-48 h-48" />
                    </div>
                    <div className="flex items-center gap-2 mb-3 text-blue-200 font-semibold text-sm">
                        <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" />
                        <span>{t('ai_summary')}</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {data?.dailyNotes && data.dailyNotes.length > 0 && (
                            <div className="bg-white/10 backdrop-blur-md border border-white/10 rounded-xl p-3.5 text-xs">
                                <span className="font-bold text-blue-200 block mb-1.5 uppercase text-[11px] tracking-wide">
                                    • {t('civil_notes')}
                                </span>
                                <ul className="space-y-1 text-slate-100 list-disc list-inside">
                                    {data.dailyNotes.map((note, idx) => (
                                        <li key={idx} className="leading-relaxed">{note}</li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {data?.mepNotes && data.mepNotes.length > 0 && (
                            <div className="bg-white/10 backdrop-blur-md border border-white/10 rounded-xl p-3.5 text-xs">
                                <span className="font-bold text-emerald-200 block mb-1.5 uppercase text-[11px] tracking-wide">
                                    • {t('mep_notes')}
                                </span>
                                <ul className="space-y-1 text-slate-100 list-disc list-inside">
                                    {data.mepNotes.map((note, idx) => (
                                        <li key={idx} className="leading-relaxed">{note}</li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Tab Daily Data: Personnel, Equipment, Today Work, Tomorrow Work */}
            {dailyTab && (
                <div className="space-y-5">
                    {/* Compact Resource Summary Bar (Personnel & Equipment) */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Personnel (B2:C) */}
                        <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200">
                            <div className="flex items-center justify-between mb-2.5 pb-2 border-b border-slate-100">
                                <div className="flex items-center gap-2">
                                    <div className="p-1.5 bg-blue-50 text-blue-600 rounded-lg">
                                        <Users className="w-4 h-4" />
                                    </div>
                                    <h3 className="text-sm font-bold text-slate-800">{t('personnel_breakdown')}</h3>
                                </div>
                                {totalPersonnel > 0 && (
                                    <span className="text-xs font-semibold px-2 py-0.5 bg-blue-50 text-blue-700 rounded-md border border-blue-100">
                                        {t('total')}: {totalPersonnel} {t('persons')}
                                    </span>
                                )}
                            </div>

                            {dailyTab.personnel && dailyTab.personnel.length > 0 ? (
                                <div className="overflow-x-auto max-h-[240px] custom-scrollbar border border-slate-100 rounded-lg">
                                    <table className="w-full text-xs text-left">
                                        <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200 sticky top-0">
                                            <tr>
                                                <th className="py-2 px-3">{t('personnel_col')}</th>
                                                <th className="py-2 px-3 text-right w-24">{t('quantity')}</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100 bg-white">
                                            {dailyTab.personnel.map((p, idx) => (
                                                <tr key={idx} className="hover:bg-slate-50/80 transition-colors">
                                                    <td className="py-2 px-3 text-slate-700 font-medium">{p.role}</td>
                                                    <td className="py-2 px-3 text-right font-bold text-blue-700">{p.count}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <p className="text-xs text-slate-400 italic">{t('no_personnel_data')}</p>
                            )}
                        </div>

                        {/* Equipment / Machinery (D2:E) */}
                        <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200">
                            <div className="flex items-center justify-between mb-2.5 pb-2 border-b border-slate-100">
                                <div className="flex items-center gap-2">
                                    <div className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg">
                                        <Wrench className="w-4 h-4" />
                                    </div>
                                    <h3 className="text-sm font-bold text-slate-800">{t('machinery_breakdown')}</h3>
                                </div>
                                {totalEquipment > 0 && (
                                    <span className="text-xs font-semibold px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded-md border border-indigo-100">
                                        {t('total')}: {totalEquipment} {t('equipment_unit')}
                                    </span>
                                )}
                            </div>

                            {dailyTab.equipment && dailyTab.equipment.length > 0 ? (
                                <div className="overflow-x-auto max-h-[240px] custom-scrollbar border border-slate-100 rounded-lg">
                                    <table className="w-full text-xs text-left">
                                        <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200 sticky top-0">
                                            <tr>
                                                <th className="py-2 px-3">{t('machinery_col')}</th>
                                                <th className="py-2 px-3 text-right w-24">{t('quantity')}</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100 bg-white">
                                            {dailyTab.equipment.map((eq, idx) => (
                                                <tr key={idx} className="hover:bg-slate-50/80 transition-colors">
                                                    <td className="py-2 px-3 text-slate-700 font-medium">{eq.name}</td>
                                                    <td className="py-2 px-3 text-right font-bold text-indigo-700">{eq.count}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <p className="text-xs text-slate-400 italic">{t('no_equipment_data_msg')}</p>
                            )}
                        </div>
                    </div>

                    {/* Concise Tasks Tables Grid */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                        {/* Today's Tasks (F, G, H) - 7 cols on lg */}
                        <div className="lg:col-span-7 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
                            <div className="p-3.5 bg-slate-50 border-b border-slate-200 flex items-center gap-2">
                                <ListTodo className="w-4 h-4 text-emerald-600" />
                                <h3 className="text-sm font-bold text-slate-800">{t('today_tasks')}</h3>
                                <span className="ml-auto text-xs font-medium text-slate-500">
                                    {dailyTab.todayTasks?.length || 0} {t('items')}
                                </span>
                            </div>

                            <div className="overflow-x-auto max-h-[360px]">
                                {dailyTab.todayTasks && dailyTab.todayTasks.length > 0 ? (
                                    <table className="w-full text-left text-xs">
                                        <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200 sticky top-0">
                                            <tr>
                                                <th className="p-2.5">{t('task')}</th>
                                                <th className="p-2.5 w-28 text-center">{t('volume')}</th>
                                                <th className="p-2.5 w-36 text-center">{t('prev_eval')}</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {dailyTab.todayTasks.map((t, idx) => {
                                                const evalLower = (t.evaluation || '').toLowerCase();
                                                const isOk = evalLower.includes('đạt') || evalLower.includes('hoàn thành') || evalLower.includes('ok') || evalLower.includes('100%');
                                                const isSlow = evalLower.includes('chậm') || evalLower.includes('chưa') || evalLower.includes('trễ');

                                                return (
                                                    <tr key={idx} className="hover:bg-slate-50/80 transition-colors">
                                                        <td className="p-2.5 font-medium text-slate-800">
                                                            {t.task}
                                                        </td>
                                                        <td className="p-2.5 text-center font-semibold text-slate-600 whitespace-nowrap">
                                                            {t.volume || '-'}
                                                        </td>
                                                        <td className="p-2.5 text-center">
                                                            {t.evaluation ? (
                                                                <span className={`inline-block px-2 py-0.5 rounded text-[11px] font-semibold ${
                                                                    isOk ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                                                                    isSlow ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                                                                    'bg-slate-100 text-slate-700 border border-slate-200'
                                                                }`}>
                                                                    {t.evaluation}
                                                                </span>
                                                            ) : (
                                                                <span className="text-slate-300">-</span>
                                                            )}
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                ) : (
                                    <div className="p-6 text-center text-xs text-slate-400">
                                        {t('no_today_tasks')}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Tomorrow's Tasks (I, J) - 5 cols on lg */}
                        <div className="lg:col-span-5 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
                            <div className="p-3.5 bg-slate-50 border-b border-slate-200 flex items-center gap-2">
                                <ClipboardList className="w-4 h-4 text-blue-600" />
                                <h3 className="text-sm font-bold text-slate-800">{t('tomorrow_tasks')}</h3>
                                <span className="ml-auto text-xs font-medium text-slate-500">
                                    {dailyTab.tomorrowTasks?.length || 0} {t('items')}
                                </span>
                            </div>

                            <div className="overflow-x-auto max-h-[360px]">
                                {dailyTab.tomorrowTasks && dailyTab.tomorrowTasks.length > 0 ? (
                                    <table className="w-full text-left text-xs">
                                        <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200 sticky top-0">
                                            <tr>
                                                <th className="p-2.5">{t('planned_task')}</th>
                                                <th className="p-2.5 w-28 text-center">{t('planned_volume')}</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {dailyTab.tomorrowTasks.map((t, idx) => (
                                                <tr key={idx} className="hover:bg-slate-50/80 transition-colors">
                                                    <td className="p-2.5 font-medium text-slate-800">
                                                        {t.task}
                                                    </td>
                                                    <td className="p-2.5 text-center font-semibold text-blue-700 whitespace-nowrap">
                                                        {t.volume || '-'}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                ) : (
                                    <div className="p-6 text-center text-xs text-slate-400">
                                        {t('no_tomorrow_tasks')}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Detail Report PDF Viewer ("Chi tiết báo cáo") */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
                <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
                        <FileText className="w-4 h-4 text-blue-600" />
                        {t('detailed_pdf_report')}
                    </h3>
                    <div className="flex items-center gap-3">
                        <span className="text-xs font-medium text-slate-600 whitespace-nowrap">{t('select_file')}</span>
                        {loadingDrive ? (
                            <div className="flex items-center gap-2 text-xs text-slate-500">
                                <RefreshCw className="w-3.5 h-3.5 animate-spin text-blue-500" />
                                <span>{t('loading_list')}</span>
                            </div>
                        ) : driveFiles.length > 0 ? (
                            <select 
                                value={selectedFileId}
                                onChange={(e) => setSelectedFileId(e.target.value)}
                                className="border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 max-w-[240px] truncate"
                            >
                                {driveFiles.map((file, idx) => (
                                    <option key={file.id} value={file.id}>
                                        {idx === 0 ? `${t('latest_tag')} ${file.name}` : file.name}
                                    </option>
                                ))}
                            </select>
                        ) : (
                            <select 
                                value={selectedDate}
                                onChange={(e) => setSelectedDate(e.target.value)}
                                className="border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                {data?.date && !recentDates.includes(data.date) && (
                                    <option value={data.date}>
                                        {data.date} ({t('current_label')})
                                    </option>
                                )}
                                {recentDates.map(date => (
                                    <option key={date} value={date}>
                                        {date === data?.date ? `${date} (${t('current_label')})` : date}
                                    </option>
                                ))}
                            </select>
                        )}
                    </div>
                </div>

                <div className="w-full h-[750px] bg-slate-50 flex flex-col items-center justify-center">
                    {currentFileUrl ? (
                        <iframe 
                            src={currentFileUrl} 
                            width="100%" 
                            height="100%" 
                            frameBorder="0"
                            title={t('daily_report')}
                            allow="autoplay"
                        ></iframe>
                    ) : (
                        <div className="text-center p-8 max-w-md">
                            <div className="w-14 h-14 bg-amber-50 text-amber-500 rounded-full flex items-center justify-center mx-auto mb-3 border border-amber-200">
                                <FileText className="w-7 h-7" />
                            </div>
                            <p className="text-slate-800 font-bold text-base">{t('report_not_updated')}</p>
                            <p className="text-slate-500 text-xs mt-1.5 leading-relaxed">
                                {t('detailed_report_for_date')} {displayDate} {t('not_available_or_synthesizing')}
                            </p>
                            <a 
                                href="https://drive.google.com/drive/folders/10sldhCeoddg_8qx78DKVAauYET2J4sCp" 
                                target="_blank" 
                                rel="noopener noreferrer" 
                                className="inline-flex items-center gap-2 mt-4 px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-semibold hover:bg-blue-700 transition shadow-sm"
                            >
                                {t('open_google_drive_folder')}
                            </a>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default DailyReport;
