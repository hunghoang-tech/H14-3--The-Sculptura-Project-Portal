import React from 'react';
import { 
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import { 
    ExternalLink, Activity, Layers, Building2, Gauge, 
    Home, Compass, Route, ShieldCheck, FileSpreadsheet, CheckCircle2, ArrowDown
} from 'lucide-react';
import { MonitoringData, MonitoringSumItem } from '../services/sheetsService';
import { TRANSLATIONS } from '../constants';
import { Language } from '../types';

interface MonitoringProps {
    data: MonitoringData | null;
    loading: boolean;
    error: boolean;
    language: Language;
}

const colors = [
    '#dc2626', // First line is Warning (Cảnh báo), explicitly requested red
    '#2563eb', '#16a34a', '#d97706', '#9333ea', 
    '#0ea5e9', '#ec4899', '#facc15', '#14b8a6', '#6366f1'
];

// Helper to map category id to icon and scroll target
const getCategoryMeta = (id: string) => {
    switch (id) {
        case 'icl':
            return { icon: Layers, color: 'text-blue-600 bg-blue-50 border-blue-200', targetId: 'chart-icl' };
        case 'tc':
            return { icon: Building2, color: 'text-indigo-600 bg-indigo-50 border-indigo-200', targetId: 'chart-tc' };
        case 'ss':
            return { icon: Gauge, color: 'text-amber-600 bg-amber-50 border-amber-200', targetId: 'chart-ss' };
        case 'sm':
            return { icon: Home, color: 'text-emerald-600 bg-emerald-50 border-emerald-200', targetId: 'chart-sm' };
        case 'tm':
            return { icon: Compass, color: 'text-purple-600 bg-purple-50 border-purple-200', targetId: 'chart-tm' };
        case 'rsm':
            return { icon: Route, color: 'text-rose-600 bg-rose-50 border-rose-200', targetId: 'chart-rsm' };
        case 'tdw':
            return { icon: ShieldCheck, color: 'text-cyan-600 bg-cyan-50 border-cyan-200', targetId: 'chart-tdw' };
        default:
            return { icon: Activity, color: 'text-blue-600 bg-blue-50 border-blue-200', targetId: '' };
    }
};

const Monitoring: React.FC<MonitoringProps> = ({ data, loading, error, language }) => {
    const t = (key: string) => TRANSLATIONS[language][key] || key;

    const handleGoToClick = () => {
        window.open('https://drive.google.com/drive/folders/1jBXd3QDYnCmCWHjys2Wt-uqg57r3n6Ba', '_blank', 'noopener,noreferrer');
    };

    const scrollToChart = (targetId: string) => {
        if (!targetId) return;
        const el = document.getElementById(targetId);
        if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center p-8 bg-white rounded-2xl shadow-sm border border-slate-200 min-h-[400px]">
                <div className="flex flex-col items-center gap-3">
                    <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-slate-500 font-medium">{t('updating_data')}</p>
                </div>
            </div>
        );
    }

    if (error || !data) {
        return (
            <div className="flex items-center justify-center p-8 bg-white rounded-2xl shadow-sm border border-slate-200 min-h-[400px]">
                <p className="text-red-500 font-medium">{t('failed_to_load')}</p>
            </div>
        );
    }

    const renderChart = (id: string, title: string, axisName: string, chartData: any[], headers: string[], unit: string = 'mm(±)', unitDesc: string = 'mm') => {
        if (!chartData || chartData.length === 0) return null;

        return (
            <div id={id} className="bg-white p-3 sm:p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col scroll-mt-6">
                <div className="mb-4 sm:mb-6 px-1 sm:px-0 flex items-center justify-between">
                    <h3 className="font-bold text-slate-800 text-base sm:text-lg">{title}</h3>
                </div>
                <div className="h-[400px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={chartData} margin={{ top: 40, right: 10, left: -5, bottom: 20 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                            <XAxis 
                                dataKey="name" 
                                stroke="#64748b"
                                fontSize={12}
                                tickMargin={10}
                                label={{ value: axisName, position: 'insideBottomRight', offset: -10, fill: '#64748b', fontSize: 12 }}
                            />
                            <YAxis 
                                stroke="#64748b"
                                fontSize={12}
                                width={40}
                                tickFormatter={(val) => `${val}`}
                                label={{ value: unit, position: 'top', offset: 15, fill: '#64748b', fontSize: 12 }}
                            />
                            <Tooltip 
                                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                formatter={(value: number) => [`${value} ${unitDesc}`, '']}
                            />
                            <Legend wrapperStyle={{ paddingTop: '20px' }} />
                            {headers.map((header, index) => {
                                const isWarning = header.toLowerCase().includes('cảnh báo') || header.toLowerCase().includes('warning');
                                const isNegativeWarning = header.startsWith('-');
                                return (
                                    <Line 
                                        key={header}
                                        type="monotone" 
                                        dataKey={header} 
                                        stroke={isWarning ? '#dc2626' : colors[(index + 1) % colors.length] || colors[1]}
                                        strokeWidth={isWarning ? 2 : 1}
                                        strokeDasharray={isWarning ? "5 5" : undefined}
                                        dot={isWarning ? false : { r: 3, strokeWidth: 1 }}
                                        activeDot={{ r: 5 }}
                                        legendType={isNegativeWarning ? "none" : undefined}
                                    />
                                );
                            })}
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </div>
        );
    };

    return (
        <div className="p-3 sm:p-6 space-y-6">
            {/* Header section */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
                <div className="flex items-center gap-3.5">
                    <div className="p-3 bg-blue-600 text-white rounded-xl shadow-md">
                        <Activity className="w-6 h-6" />
                    </div>
                    <div>
                        <h2 className="text-xl sm:text-2xl font-bold text-slate-800">{t('monitoring')}</h2>
                        <p className="text-xs sm:text-sm text-slate-500 font-medium">{t('monitoring_desc')}</p>
                    </div>
                </div>
                <button 
                    onClick={handleGoToClick}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-xl font-semibold hover:bg-blue-100 transition-colors text-sm self-start sm:self-auto"
                >
                    {t('go_to')}
                    <ExternalLink className="w-4 h-4" />
                </button>
            </div>

            {/* Khung Tổng hợp quan trắc (Tải dữ liệu từ tab Sum A2:G2) */}
            <div className="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-slate-200 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                    <div className="flex items-center gap-3">
                        <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl border border-blue-100">
                            <FileSpreadsheet className="w-5 h-5" />
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <h3 className="text-lg font-bold text-slate-800">{t('monitoring_summary_title')}</h3>
                            </div>
                            <p className="text-xs text-slate-500">{t('monitoring_summary_desc')}</p>
                        </div>
                    </div>
                </div>

                {/* 7 Summary Cards Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {data.sumData && data.sumData.length > 0 ? (
                        data.sumData.map((item: MonitoringSumItem) => {
                            const meta = getCategoryMeta(item.id);
                            const IconComp = meta.icon;

                            return (
                                <div 
                                    key={item.id}
                                    onClick={() => scrollToChart(meta.targetId)}
                                    className="group bg-slate-50/70 hover:bg-white p-4 rounded-xl border border-slate-200 hover:border-blue-300 hover:shadow-md transition-all duration-200 flex flex-col justify-between cursor-pointer"
                                >
                                    <div>
                                        <div className="flex items-center justify-between gap-2 mb-2.5">
                                            <div className={`p-2 rounded-lg border text-xs ${meta.color}`}>
                                                <IconComp className="w-4 h-4" />
                                            </div>
                                            <span className="text-[11px] font-semibold text-slate-400 group-hover:text-blue-600 flex items-center gap-1 transition-colors">
                                                {t('view_chart')}
                                                <ArrowDown className="w-3 h-3 group-hover:translate-y-0.5 transition-transform" />
                                            </span>
                                        </div>

                                        <h4 className="text-xs font-bold text-slate-800 group-hover:text-blue-700 transition-colors line-clamp-1 mb-2">
                                            {item.title}
                                        </h4>

                                        <p className="text-xs text-slate-600 leading-relaxed font-normal whitespace-pre-wrap">
                                            {item.content}
                                        </p>
                                    </div>
                                </div>
                            );
                        })
                    ) : (
                        <div className="col-span-full p-6 text-center text-slate-400 text-xs">
                            {t('updating_sum_data')}
                        </div>
                    )}
                </div>
            </div>

            {/* Detailed Charts Section */}
            <div className="grid grid-cols-1 gap-6 pt-2">
                {renderChart('chart-icl', t('monitoring_wall_displacement'), data.iclAxisName, data.iclData, data.iclHeaders, 'mm(±)', 'mm')}
                {renderChart('chart-tc', t('monitoring_crane_foundation'), data.tcAxisName, data.tcData, data.tcHeaders, 'mm(±)', 'mm')}
                {renderChart('chart-ss', t('monitoring_strut_stress'), data.ssAxisName, data.ssData, data.ssHeaders, 'Mpa', 'Mpa')}
                {renderChart('chart-sm', t('monitoring_settlement_adjacent'), data.smAxisName, data.smData, data.smHeaders, 'mm', 'mm')}
                {renderChart('chart-tm', t('monitoring_tilt_adjacent'), data.tmAxisName, data.tmData, data.tmHeaders, 'mm', 'mm')}
                {renderChart('chart-rsm', t('monitoring_road_settlement'), data.rsmAxisName, data.rsmData, data.rsmHeaders, 'mm', 'mm')}
                {renderChart('chart-tdw', t('monitoring_wall_top'), data.tdwAxisName, data.tdwData, data.tdwHeaders, 'mm', 'mm')}
            </div>
        </div>
    );
};

export default Monitoring;
