import React, { useState } from 'react';
import { Layers, X, HardHat, Paintbrush, Zap, ClipboardCheck } from 'lucide-react';
import { Language } from '../types';

interface SelectedFloorInfo {
  id: string;
  name: string;
  tower: string;
  level: string;
  elevation: string;
  status: string;
  structureProgress: number;  // Kết cấu (default 0%)
  finishingProgress: number;  // Hoàn thiện (default 0%)
  mepProgress: number;        // Cơ điện MEP (default 0%)
  inspectionProgress: number; // Nghiệm thu (default 0%)
}

interface BuildingFloorPlanProps {
  language?: Language;
}

export const BuildingFloorPlan: React.FC<BuildingFloorPlanProps> = ({ language = 'VN' }) => {
  const [selectedFloor, setSelectedFloor] = useState<SelectedFloorInfo | null>(null);
  const [hoveredFloor, setHoveredFloor] = useState<SelectedFloorInfo | null>(null);
  const [filterTower, setFilterTower] = useState<'ALL' | 'A' | 'B' | 'PODIUM' | 'BASEMENT'>('ALL');

  // Helper to extract floor data from SVG clicked or hovered element
  const parseFloorElement = (target: HTMLElement): SelectedFloorInfo | null => {
    const floorGroup = target.closest('.floor') as HTMLElement | null;
    if (!floorGroup) return null;

    const id = floorGroup.id || '';
    const name = floorGroup.getAttribute('data-name') || id;
    const tower = floorGroup.getAttribute('data-tower') || '';
    const level = floorGroup.getAttribute('data-level') || '';
    const elevation = floorGroup.getAttribute('data-fl') || '';
    const status = floorGroup.getAttribute('data-status') || 'not-started';

    let towerLabel = language === 'EN' ? 'Podium' : 'Khối đế';
    if (tower === 'A') towerLabel = language === 'EN' ? 'Tower A' : 'Tháp A';
    else if (tower === 'B') towerLabel = language === 'EN' ? 'Tower B' : 'Tháp B';
    else if (tower === 'COMMON') towerLabel = language === 'EN' ? 'Common Basement' : 'Tầng hầm chung';

    let displayName = name;
    if (language === 'EN') {
      displayName = name
        .replace(/Tầng hầm/g, 'Basement')
        .replace(/Tầng 1 \/ Trệt/g, 'Floor 1 / Ground')
        .replace(/Tầng (\d+)/g, 'Floor $1');
    }

    return {
      id,
      name: `${displayName} (${towerLabel})`,
      tower,
      level,
      elevation,
      status,
      structureProgress: 0,
      finishingProgress: 0,
      mepProgress: 0,
      inspectionProgress: 0
    };
  };

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const info = parseFloorElement(e.target as HTMLElement);
    if (info) {
      if (selectedFloor?.id === info.id) {
        setSelectedFloor(null);
      } else {
        setSelectedFloor(info);
      }
    }
  };

  const handleSvgMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const info = parseFloorElement(e.target as HTMLElement);
    if (info && info.id !== hoveredFloor?.id) {
      setHoveredFloor(info);
    } else if (!info && hoveredFloor) {
      setHoveredFloor(null);
    }
  };

  const handleSvgMouseLeave = () => {
    setHoveredFloor(null);
  };

  // Active Floor for Detail Panel (selected takes priority over hovered)
  const activeFloor = selectedFloor || hoveredFloor;

  return (
    <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/80 shadow-2xs w-full transition-all flex flex-col h-full">
      {/* Header with Title & Filter Buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-100">
        <h3 className="font-extrabold text-slate-900 text-base sm:text-lg flex items-center gap-2 tracking-tight">
          <Layers className="w-5 h-5 text-indigo-600" /> {language === 'EN' ? 'Project Floor Plan' : 'Mặt cắt dự án'}
        </h3>

        {/* Filter Buttons */}
        <div className="flex items-center gap-1 self-start sm:self-auto bg-slate-100 p-1 rounded-xl text-xs font-semibold flex-wrap">
          <button
            onClick={() => setFilterTower('ALL')}
            className={`px-3 py-1 rounded-lg transition-all ${filterTower === 'ALL' ? 'bg-white text-indigo-700 shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900'}`}
          >
            {language === 'EN' ? 'All' : 'Tất cả'}
          </button>
          <button
            onClick={() => setFilterTower('A')}
            className={`px-3 py-1 rounded-lg transition-all ${filterTower === 'A' ? 'bg-white text-blue-700 shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900'}`}
          >
            {language === 'EN' ? 'Tower A' : 'Tháp A'}
          </button>
          <button
            onClick={() => setFilterTower('B')}
            className={`px-3 py-1 rounded-lg transition-all ${filterTower === 'B' ? 'bg-white text-emerald-700 shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900'}`}
          >
            {language === 'EN' ? 'Tower B' : 'Tháp B'}
          </button>
          <button
            onClick={() => setFilterTower('PODIUM')}
            className={`px-3 py-1 rounded-lg transition-all ${filterTower === 'PODIUM' ? 'bg-white text-amber-700 shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900'}`}
          >
            {language === 'EN' ? 'Podium' : 'Khối đế'}
          </button>
          <button
            onClick={() => setFilterTower('BASEMENT')}
            className={`px-3 py-1 rounded-lg transition-all ${filterTower === 'BASEMENT' ? 'bg-white text-purple-700 shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900'}`}
          >
            {language === 'EN' ? 'Basement' : 'Tầng hầm'}
          </button>
        </div>
      </div>

      {/* Main Interactive Model Container with Floating Tab */}
      <div className="bg-slate-50 p-2 sm:p-4 rounded-2xl border border-slate-200 flex-1 flex flex-col items-center justify-center overflow-hidden relative min-h-[480px]">
        
        {/* Floating Popover / Tab nổi when floor is selected or hovered - Styled in Dark High Contrast */}
        {activeFloor && (
          <div className={`absolute top-3 ${activeFloor.tower === 'B' ? 'left-3 sm:left-4' : 'right-3 sm:right-4'} z-20 bg-slate-900/95 text-white backdrop-blur-md p-4 rounded-2xl border border-slate-700/80 shadow-2xl w-64 sm:w-72 space-y-3 transition-all duration-300 animate-in fade-in zoom-in-95 ${!selectedFloor ? 'pointer-events-none' : 'pointer-events-auto'}`}>
            <div className="flex items-start justify-between gap-2 border-b border-slate-800 pb-2.5">
              <div>
                <div className="flex items-center gap-1.5 mb-1">
                  <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                    {activeFloor.tower === 'A' 
                      ? (language === 'EN' ? 'Tower A' : 'Tháp A') 
                      : activeFloor.tower === 'B' 
                      ? (language === 'EN' ? 'Tower B' : 'Tháp B') 
                      : activeFloor.tower === 'PODIUM' 
                      ? (language === 'EN' ? 'Podium' : 'Khối đế') 
                      : (language === 'EN' ? 'Basement' : 'Hầm chung')}
                  </span>
                  <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                    FL: {activeFloor.elevation}
                  </span>
                </div>
                <h4 className="text-sm sm:text-base font-black text-white">{activeFloor.name}</h4>
              </div>
              {selectedFloor && (
                <button
                  onClick={() => setSelectedFloor(null)}
                  className="text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 p-1 rounded-full transition-colors shrink-0"
                  title={language === 'EN' ? 'Close details' : 'Đóng chi tiết'}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Status metrics: 1. Kết cấu, 2. Hoàn thiện, 3. MEP, 4. Nghiệm thu */}
            <div className="space-y-2 pt-0.5 text-xs">
              {/* 1. Kết cấu (Structure) */}
              <div className="bg-slate-800/90 p-2.5 rounded-xl border border-amber-500/30 space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-bold text-amber-400 flex items-center gap-1.5">
                    <HardHat className="w-3.5 h-3.5 text-amber-400" /> {language === 'EN' ? 'Structure' : 'Kết cấu'}
                  </span>
                  <strong className="font-black text-amber-300">
                    {activeFloor.structureProgress}%
                  </strong>
                </div>
                <div className="w-full bg-slate-700 h-1.5 rounded-full overflow-hidden">
                  <div
                    className="bg-amber-400 h-full rounded-full transition-all duration-300"
                    style={{ width: `${activeFloor.structureProgress}%` }}
                  />
                </div>
              </div>

              {/* 2. Hoàn thiện (Finishing) */}
              <div className="bg-slate-800/90 p-2.5 rounded-xl border border-emerald-500/30 space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-bold text-emerald-400 flex items-center gap-1.5">
                    <Paintbrush className="w-3.5 h-3.5 text-emerald-400" /> {language === 'EN' ? 'Finishing' : 'Hoàn thiện'}
                  </span>
                  <strong className="font-black text-emerald-300">
                    {activeFloor.finishingProgress}%
                  </strong>
                </div>
                <div className="w-full bg-slate-700 h-1.5 rounded-full overflow-hidden">
                  <div
                    className="bg-emerald-400 h-full rounded-full transition-all duration-300"
                    style={{ width: `${activeFloor.finishingProgress}%` }}
                  />
                </div>
              </div>

              {/* 3. Cơ điện (MEP) */}
              <div className="bg-slate-800/90 p-2.5 rounded-xl border border-blue-500/30 space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-bold text-blue-400 flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5 text-blue-400" /> {language === 'EN' ? 'MEP' : 'Cơ điện (MEP)'}
                  </span>
                  <strong className="font-black text-blue-300">
                    {activeFloor.mepProgress}%
                  </strong>
                </div>
                <div className="w-full bg-slate-700 h-1.5 rounded-full overflow-hidden">
                  <div
                    className="bg-blue-400 h-full rounded-full transition-all duration-300"
                    style={{ width: `${activeFloor.mepProgress}%` }}
                  />
                </div>
              </div>

              {/* 4. Nghiệm thu (Inspection / Acceptance) */}
              <div className="bg-slate-800/90 p-2.5 rounded-xl border border-purple-500/30 space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-bold text-purple-400 flex items-center gap-1.5">
                    <ClipboardCheck className="w-3.5 h-3.5 text-purple-400" /> {language === 'EN' ? 'Inspection' : 'Nghiệm thu'}
                  </span>
                  <strong className="font-black text-purple-300">
                    {activeFloor.inspectionProgress}%
                  </strong>
                </div>
                <div className="w-full bg-slate-700 h-1.5 rounded-full overflow-hidden">
                  <div
                    className="bg-purple-400 h-full rounded-full transition-all duration-300"
                    style={{ width: `${activeFloor.inspectionProgress}%` }}
                  />
                </div>
              </div>

            </div>
          </div>
        )}

        {/* Custom Dynamic CSS according to filterTower */}
        <style>{`
          .floor {
            cursor: pointer;
            transition: opacity 0.25s ease, filter 0.25s ease, transform 0.15s ease;
          }
          .floor:hover {
            filter: brightness(1.15) drop-shadow(0 4px 8px rgba(37,99,235,0.25));
          }
          ${filterTower === 'A' ? `
            .floor:not(.tower-a) { opacity: 0.18; filter: grayscale(90%); }
            .floor.tower-a { opacity: 1; filter: none; }
          ` : ''}
          ${filterTower === 'B' ? `
            .floor:not(.tower-b) { opacity: 0.18; filter: grayscale(90%); }
            .floor.tower-b { opacity: 1; filter: none; }
          ` : ''}
          ${filterTower === 'PODIUM' ? `
            .floor:not(.podium) { opacity: 0.18; filter: grayscale(90%); }
            .floor.podium { opacity: 1; filter: none; }
          ` : ''}
          ${filterTower === 'BASEMENT' ? `
            .floor:not(.basement) { opacity: 0.18; filter: grayscale(90%); }
            .floor.basement { opacity: 1; filter: none; }
          ` : ''}
        `}</style>

        {/* Interactive SVG Render */}
        <div className="w-full flex justify-center items-center [&>svg]:max-w-full [&>svg]:h-auto [&>svg]:max-h-[580px]">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 1400 1140"
            width="1400"
            height="1140"
            id="cn82-building-floor-status"
            role="img"
            onClick={handleSvgClick}
            onMouseMove={handleSvgMouseMove}
            onMouseLeave={handleSvgMouseLeave}
            className="w-full h-auto drop-shadow-xs select-none"
          >
            <defs>
              <filter id="soft-shadow" x="-10%" y="-20%" width="120%" height="150%">
                <feDropShadow dx="0" dy="2" stdDeviation="2.4" floodColor="#0f172a" floodOpacity=".10"/>
              </filter>

              <linearGradient id="page-bg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#f8fafc"/>
                <stop offset="1" stopColor="#eef2f7"/>
              </linearGradient>

              <linearGradient id="glass-a" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#dbeafe" stopOpacity=".34"/>
                <stop offset=".5" stopColor="#ffffff" stopOpacity=".16"/>
                <stop offset="1" stopColor="#bfdbfe" stopOpacity=".30"/>
              </linearGradient>

              <linearGradient id="glass-b" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#dcfce7" stopOpacity=".30"/>
                <stop offset=".5" stopColor="#ffffff" stopOpacity=".16"/>
                <stop offset="1" stopColor="#bbf7d0" stopOpacity=".28"/>
              </linearGradient>

              <pattern id="facade-grid-a" width="69.4" height="36" patternUnits="userSpaceOnUse">
                <path d="M69.4 0V36" fill="none" stroke="#2563eb" strokeOpacity=".18" strokeWidth="1"/>
              </pattern>

              <pattern id="facade-grid-b" width="52" height="36" patternUnits="userSpaceOnUse">
                <path d="M52 0V36" fill="none" stroke="#059669" strokeOpacity=".18" strokeWidth="1"/>
              </pattern>

              <g id="shape-tower-a">
                <rect className="floor-block" width="347" height="36" rx="4"/>
                <rect className="floor-glass" width="347" height="36" rx="4" fill="url(#glass-a)"/>
                <rect className="floor-grid" width="347" height="36" rx="4" fill="url(#facade-grid-a)"/>
              </g>

              <g id="shape-tower-b">
                <rect className="floor-block" width="260" height="36" rx="4"/>
                <rect className="floor-glass" width="260" height="36" rx="4" fill="url(#glass-b)"/>
                <rect className="floor-grid" width="260" height="36" rx="4" fill="url(#facade-grid-b)"/>
              </g>

              <g id="shape-roof-a">
                <path className="floor-block" d="M20 44V14L55 0H292L327 14V44Z"/>
                <path className="floor-glass" d="M20 44V14L55 0H292L327 14V44Z" fill="url(#glass-a)"/>
                <path className="roof-line" d="M55 0V44M292 0V44M173.5 0V44"/>
              </g>

              <g id="shape-roof-b">
                <path className="floor-block" d="M15 44V14L45 0H215L245 14V44Z"/>
                <path className="floor-glass" d="M15 44V14L45 0H215L245 14V44Z" fill="url(#glass-b)"/>
                <path className="roof-line" d="M45 0V44M215 0V44M130 0V44"/>
              </g>

              <g id="shape-podium">
                <rect className="floor-block" width="1040" height="42"/>
                <rect className="floor-glass" width="1040" height="42" fill="url(#glass-a)" opacity=".42"/>
                <path className="basement-grid" d="M130 0V42M260 0V42M390 0V42M520 0V42M650 0V42M780 0V42M910 0V42"/>
              </g>

              <g id="shape-basement">
                <rect className="floor-block" width="1040" height="42" rx="4"/>
                <path className="basement-grid" d="M130 0V42M260 0V42M390 0V42M520 0V42M650 0V42M780 0V42M910 0V42"/>
              </g>

              <style>{`
                text { font-family: "Segoe UI", Arial, Tahoma, sans-serif; }
                .tower-heading { fill: #0f172a; font-size: 22px; font-weight: 700; letter-spacing: .10em; text-anchor: middle; }
                .floor { color: #cbd5e1; cursor: pointer; outline: none; }
                .floor-block { fill: currentColor; fill-opacity: .80; stroke: #334155; stroke-width: 1.15; vector-effect: non-scaling-stroke; filter: url(#soft-shadow); }
                .floor-glass, .floor-grid, .roof-line, .basement-grid { pointer-events: none; }
                .roof-line, .basement-grid { fill: none; stroke: #334155; stroke-opacity: .22; stroke-width: 1; vector-effect: non-scaling-stroke; }
                .floor:hover .floor-block { fill-opacity: 1; stroke-width: 2.5; stroke: #2563eb; }
                .floor[data-status="on-track"] { color: #22c55e; }
                .floor[data-status="attention"] { color: #fbbf24; }
                .floor[data-status="delayed"] { color: #ef4444; }
                .floor[data-status="complete"] { color: #0ea5e9; }
                .floor[data-status="not-started"] { color: #94a3b8; }
                .level-label { fill: #0f172a; font-size: 13px; font-weight: 700; text-anchor: end; dominant-baseline: middle; }
                .level-line { stroke: #94a3b8; stroke-width: 1; stroke-dasharray: 5 5; vector-effect: non-scaling-stroke; }
                .tower-outline { fill: none; stroke: #94a3b8; stroke-width: 1.2; stroke-dasharray: 6 5; vector-effect: non-scaling-stroke; }
                .podium-band { fill: #f59e0b; fill-opacity: .06; stroke: #d97706; stroke-opacity: .28; stroke-width: 1; pointer-events: none; }
                .ground-line { stroke: #475569; stroke-width: 2; vector-effect: non-scaling-stroke; }
                .ground-label { fill: #475569; font-size: 11px; font-weight: 700; letter-spacing: .05em; }
                .basement-zone { fill: #7c3aed; fill-opacity: .045; stroke: #7c3aed; stroke-opacity: .22; stroke-width: 1; pointer-events: none; }
              `}</style>
            </defs>

            <rect width="1400" height="1140" fill="url(#page-bg)"/>

            <g id="tower-headings" aria-hidden="true">
              <text className="tower-heading" x="453.5" y="44">{language === 'EN' ? 'TOWER A' : 'THÁP A'}</text>
              <text className="tower-heading" x="1150" y="44">{language === 'EN' ? 'TOWER B' : 'THÁP B'}</text>
            </g>

            <g id="architectural-guides" aria-hidden="true">
              <rect className="tower-outline" x="280" y="72" width="347" height="758" rx="8"/>
              <rect className="tower-outline" x="1020" y="72" width="260" height="758" rx="8"/>
              <rect className="podium-band" x="248" y="830" width="1064" height="132" rx="8"/>
              <line className="ground-line" x1="248" y1="962" x2="1312" y2="962"/>
              <text className="ground-label" x="1312" y="978" textAnchor="end">{language === 'EN' ? 'ELEV. ±0.000' : 'CỐT ±0.000'}</text>
              <rect className="basement-zone" x="248" y="976" width="1064" height="96" rx="8"/>
            </g>

            <g id="level-labels" aria-label="Level Labels">
              <text className="level-label" x="220" y="94">ROOF</text><line className="level-line" x1="232" y1="94" x2="252" y2="94"/>
              <text className="level-label" x="220" y="140">{language === 'EN' ? 'FLOOR 20' : 'TẦNG 20'}</text><line className="level-line" x1="232" y1="140" x2="252" y2="140"/>
              <text className="level-label" x="220" y="182">{language === 'EN' ? 'FLOOR 19' : 'TẦNG 19'}</text><line className="level-line" x1="232" y1="182" x2="252" y2="182"/>
              <text className="level-label" x="220" y="224">{language === 'EN' ? 'FLOOR 18' : 'TẦNG 18'}</text><line className="level-line" x1="232" y1="224" x2="252" y2="224"/>
              <text className="level-label" x="220" y="266">{language === 'EN' ? 'FLOOR 17' : 'TẦNG 17'}</text><line className="level-line" x1="232" y1="266" x2="252" y2="266"/>
              <text className="level-label" x="220" y="308">{language === 'EN' ? 'FLOOR 16' : 'TẦNG 16'}</text><line className="level-line" x1="232" y1="308" x2="252" y2="308"/>
              <text className="level-label" x="220" y="350">{language === 'EN' ? 'FLOOR 15' : 'TẦNG 15'}</text><line className="level-line" x1="232" y1="350" x2="252" y2="350"/>
              <text className="level-label" x="220" y="392">{language === 'EN' ? 'FLOOR 14' : 'TẦNG 14'}</text><line className="level-line" x1="232" y1="392" x2="252" y2="392"/>
              <text className="level-label" x="220" y="434">{language === 'EN' ? 'FLOOR 13' : 'TẦNG 13'}</text><line className="level-line" x1="232" y1="434" x2="252" y2="434"/>
              <text className="level-label" x="220" y="476">{language === 'EN' ? 'FLOOR 12' : 'TẦNG 12'}</text><line className="level-line" x1="232" y1="476" x2="252" y2="476"/>
              <text className="level-label" x="220" y="518">{language === 'EN' ? 'FLOOR 11' : 'TẦNG 11'}</text><line className="level-line" x1="232" y1="518" x2="252" y2="518"/>
              <text className="level-label" x="220" y="560">{language === 'EN' ? 'FLOOR 10' : 'TẦNG 10'}</text><line className="level-line" x1="232" y1="560" x2="252" y2="560"/>
              <text className="level-label" x="220" y="602">{language === 'EN' ? 'FLOOR 9' : 'TẦNG 9'}</text><line className="level-line" x1="232" y1="602" x2="252" y2="602"/>
              <text className="level-label" x="220" y="644">{language === 'EN' ? 'FLOOR 8' : 'TẦNG 8'}</text><line className="level-line" x1="232" y1="644" x2="252" y2="644"/>
              <text className="level-label" x="220" y="686">{language === 'EN' ? 'FLOOR 7' : 'TẦNG 7'}</text><line className="level-line" x1="232" y1="686" x2="252" y2="686"/>
              <text className="level-label" x="220" y="728">{language === 'EN' ? 'FLOOR 6' : 'TẦNG 6'}</text><line className="level-line" x1="232" y1="728" x2="252" y2="728"/>
              <text className="level-label" x="220" y="770">{language === 'EN' ? 'FLOOR 5' : 'TẦNG 5'}</text><line className="level-line" x1="232" y1="770" x2="252" y2="770"/>
              <text className="level-label" x="220" y="812">{language === 'EN' ? 'FLOOR 4' : 'TẦNG 4'}</text><line className="level-line" x1="232" y1="812" x2="252" y2="812"/>
              <text className="level-label" x="220" y="854">{language === 'EN' ? 'FLOOR 3' : 'TẦNG 3'}</text><line className="level-line" x1="232" y1="854" x2="252" y2="854"/>
              <text className="level-label" x="220" y="896">{language === 'EN' ? 'FLOOR 2' : 'TẦNG 2'}</text><line className="level-line" x1="232" y1="896" x2="252" y2="896"/>
              <text className="level-label" x="220" y="938">{language === 'EN' ? 'FLOOR 1 / GROUND' : 'TẦNG 1 / TRỆT'}</text><line className="level-line" x1="232" y1="938" x2="252" y2="938"/>
              <text className="level-label" x="220" y="997">{language === 'EN' ? 'BF1 · BASEMENT 1' : 'BF1 · HẦM 1'}</text><line className="level-line" x1="232" y1="997" x2="252" y2="997"/>
              <text className="level-label" x="220" y="1049">{language === 'EN' ? 'BF2 · BASEMENT 2' : 'BF2 · HẦM 2'}</text><line className="level-line" x1="232" y1="1049" x2="252" y2="1049"/>
            </g>

            {/* Roof Floors */}
            <g id="floors-roof">
              <g className="floor tower-a" id="tower-a-roof" data-level="ROOF" data-tower="A" data-name="Roof" data-fl="+79.500" data-status="not-started">
                <title>Tháp A · Roof · FL +79.500</title>
                <use href="#shape-roof-a" x="280" y="72"/>
              </g>
              <g className="floor tower-b" id="tower-b-roof" data-level="ROOF" data-tower="B" data-name="Roof" data-fl="+79.500" data-status="not-started">
                <title>Tháp B · Roof · FL +79.500</title>
                <use href="#shape-roof-b" x="1020" y="72"/>
              </g>
            </g>

            {/* Tower A Floors */}
            <g id="floors-tower-a" transform="translate(20 0)">
              <g className="floor tower-a" id="tower-a-l20" data-level="L20" data-tower="A" data-name="Tầng 20" data-fl="+72.700" data-status="not-started"><use href="#shape-tower-a" x="260" y="122"/></g>
              <g className="floor tower-a" id="tower-a-l19" data-level="L19" data-tower="A" data-name="Tầng 19" data-fl="+68.600" data-status="not-started"><use href="#shape-tower-a" x="260" y="164"/></g>
              <g className="floor tower-a" id="tower-a-l18" data-level="L18" data-tower="A" data-name="Tầng 18" data-fl="+64.500" data-status="not-started"><use href="#shape-tower-a" x="260" y="206"/></g>
              <g className="floor tower-a" id="tower-a-l17" data-level="L17" data-tower="A" data-name="Tầng 17" data-fl="+60.800" data-status="not-started"><use href="#shape-tower-a" x="260" y="248"/></g>
              <g className="floor tower-a" id="tower-a-l16" data-level="L16" data-tower="A" data-name="Tầng 16" data-fl="+57.100" data-status="not-started"><use href="#shape-tower-a" x="260" y="290"/></g>
              <g className="floor tower-a" id="tower-a-l15" data-level="L15" data-tower="A" data-name="Tầng 15" data-fl="+53.400" data-status="not-started"><use href="#shape-tower-a" x="260" y="332"/></g>
              <g className="floor tower-a" id="tower-a-l14" data-level="L14" data-tower="A" data-name="Tầng 14" data-fl="+49.700" data-status="not-started"><use href="#shape-tower-a" x="260" y="374"/></g>
              <g className="floor tower-a" id="tower-a-l13" data-level="L13" data-tower="A" data-name="Tầng 13" data-fl="+46.000" data-status="not-started"><use href="#shape-tower-a" x="260" y="416"/></g>
              <g className="floor tower-a" id="tower-a-l12" data-level="L12" data-tower="A" data-name="Tầng 12" data-fl="+42.300" data-status="not-started"><use href="#shape-tower-a" x="260" y="458"/></g>
              <g className="floor tower-a" id="tower-a-l11" data-level="L11" data-tower="A" data-name="Tầng 11" data-fl="+38.600" data-status="not-started"><use href="#shape-tower-a" x="260" y="500"/></g>
              <g className="floor tower-a" id="tower-a-l10" data-level="L10" data-tower="A" data-name="Tầng 10" data-fl="+34.900" data-status="not-started"><use href="#shape-tower-a" x="260" y="542"/></g>
              <g className="floor tower-a" id="tower-a-l9" data-level="L9" data-tower="A" data-name="Tầng 9" data-fl="+31.200" data-status="not-started"><use href="#shape-tower-a" x="260" y="584"/></g>
              <g className="floor tower-a" id="tower-a-l8" data-level="L8" data-tower="A" data-name="Tầng 8" data-fl="+27.500" data-status="not-started"><use href="#shape-tower-a" x="260" y="626"/></g>
              <g className="floor tower-a" id="tower-a-l7" data-level="L7" data-tower="A" data-name="Tầng 7" data-fl="+23.800" data-status="not-started"><use href="#shape-tower-a" x="260" y="668"/></g>
              <g className="floor tower-a" id="tower-a-l6" data-level="L6" data-tower="A" data-name="Tầng 6" data-fl="+20.100" data-status="not-started"><use href="#shape-tower-a" x="260" y="710"/></g>
              <g className="floor tower-a" id="tower-a-l5" data-level="L5" data-tower="A" data-name="Tầng 5" data-fl="+16.400" data-status="not-started"><use href="#shape-tower-a" x="260" y="752"/></g>
              <g className="floor tower-a" id="tower-a-l4" data-level="L4" data-tower="A" data-name="Tầng 4" data-fl="+12.700" data-status="not-started"><use href="#shape-tower-a" x="260" y="794"/></g>
            </g>

            {/* Tower B Floors */}
            <g id="floors-tower-b" transform="translate(90 0)">
              <g className="floor tower-b" id="tower-b-l20" data-level="L20" data-tower="B" data-name="Tầng 20" data-fl="+72.700" data-status="not-started"><use href="#shape-tower-b" x="930" y="122"/></g>
              <g className="floor tower-b" id="tower-b-l19" data-level="L19" data-tower="B" data-name="Tầng 19" data-fl="+68.600" data-status="not-started"><use href="#shape-tower-b" x="930" y="164"/></g>
              <g className="floor tower-b" id="tower-b-l18" data-level="L18" data-tower="B" data-name="Tầng 18" data-fl="+64.500" data-status="not-started"><use href="#shape-tower-b" x="930" y="206"/></g>
              <g className="floor tower-b" id="tower-b-l17" data-level="L17" data-tower="B" data-name="Tầng 17" data-fl="+60.800" data-status="not-started"><use href="#shape-tower-b" x="930" y="248"/></g>
              <g className="floor tower-b" id="tower-b-l16" data-level="L16" data-tower="B" data-name="Tầng 16" data-fl="+57.100" data-status="not-started"><use href="#shape-tower-b" x="930" y="290"/></g>
              <g className="floor tower-b" id="tower-b-l15" data-level="L15" data-tower="B" data-name="Tầng 15" data-fl="+53.400" data-status="not-started"><use href="#shape-tower-b" x="930" y="332"/></g>
              <g className="floor tower-b" id="tower-b-l14" data-level="L14" data-tower="B" data-name="Tầng 14" data-fl="+49.700" data-status="not-started"><use href="#shape-tower-b" x="930" y="374"/></g>
              <g className="floor tower-b" id="tower-b-l13" data-level="L13" data-tower="B" data-name="Tầng 13" data-fl="+46.000" data-status="not-started"><use href="#shape-tower-b" x="930" y="416"/></g>
              <g className="floor tower-b" id="tower-b-l12" data-level="L12" data-tower="B" data-name="Tầng 12" data-fl="+42.300" data-status="not-started"><use href="#shape-tower-b" x="930" y="458"/></g>
              <g className="floor tower-b" id="tower-b-l11" data-level="L11" data-tower="B" data-name="Tầng 11" data-fl="+38.600" data-status="not-started"><use href="#shape-tower-b" x="930" y="500"/></g>
              <g className="floor tower-b" id="tower-b-l10" data-level="L10" data-tower="B" data-name="Tầng 10" data-fl="+34.900" data-status="not-started"><use href="#shape-tower-b" x="930" y="542"/></g>
              <g className="floor tower-b" id="tower-b-l9" data-level="L9" data-tower="B" data-name="Tầng 9" data-fl="+31.200" data-status="not-started"><use href="#shape-tower-b" x="930" y="584"/></g>
              <g className="floor tower-b" id="tower-b-l8" data-level="L8" data-tower="B" data-name="Tầng 8" data-fl="+27.500" data-status="not-started"><use href="#shape-tower-b" x="930" y="626"/></g>
              <g className="floor tower-b" id="tower-b-l7" data-level="L7" data-tower="B" data-name="Tầng 7" data-fl="+23.800" data-status="not-started"><use href="#shape-tower-b" x="930" y="668"/></g>
              <g className="floor tower-b" id="tower-b-l6" data-level="L6" data-tower="B" data-name="Tầng 6" data-fl="+20.100" data-status="not-started"><use href="#shape-tower-b" x="930" y="710"/></g>
              <g className="floor tower-b" id="tower-b-l5" data-level="L5" data-tower="B" data-name="Tầng 5" data-fl="+16.400" data-status="not-started"><use href="#shape-tower-b" x="930" y="752"/></g>
              <g className="floor tower-b" id="tower-b-l4" data-level="L4" data-tower="B" data-name="Tầng 4" data-fl="+12.700" data-status="not-started"><use href="#shape-tower-b" x="930" y="794"/></g>
            </g>

            {/* Podium Floors */}
            <g id="floors-podium">
              <g className="floor podium" id="podium-l3" data-level="L3" data-tower="PODIUM" data-name="Tầng 3" data-fl="+9.000" data-status="not-started"><use href="#shape-podium" x="260" y="836"/></g>
              <g className="floor podium" id="podium-l2" data-level="L2" data-tower="PODIUM" data-name="Tầng 2" data-fl="+4.500" data-status="not-started"><use href="#shape-podium" x="260" y="878"/></g>
              <g className="floor podium" id="podium-l1" data-level="L1" data-tower="PODIUM" data-name="Tầng 1 / Trệt" data-fl="+0.000" data-status="not-started"><use href="#shape-podium" x="260" y="920"/></g>
            </g>

            {/* Basement Floors */}
            <g id="floors-basement">
              <g className="floor basement" id="building-bf1" data-level="BF1" data-tower="COMMON" data-name="Tầng hầm 1" data-fl="-4.500" data-status="not-started"><use href="#shape-basement" x="260" y="976"/></g>
              <g className="floor basement" id="building-bf2" data-level="BF2" data-tower="COMMON" data-name="Tầng hầm 2" data-fl="-8.500" data-status="not-started"><use href="#shape-basement" x="260" y="1028"/></g>
            </g>
          </svg>
        </div>
      </div>
    </div>
  );
};

export default BuildingFloorPlan;

