
import { GOOGLE_SHEET_ID } from '../constants';
import * as XLSX from 'xlsx';

const BASE_URL = `https://docs.google.com/spreadsheets/d/${GOOGLE_SHEET_ID}/gviz/tq?tqx=out:csv`;

export interface EquipmentData {
    date: string;
    total: number | null;
    crane: number | null; // Xe cẩu
    drill: number | null; // Giàn khoan
    excavator: number | null; // Xe đào
    towerCrane: number | null; // Cẩu tháp
    hoist: number | null; // Vận thăng
    welder: number | null; // Máy hàn
    pump: number | null; // Máy bơm
    cutter: number | null; // Máy cắt, uốn sắt
    concreteDrill: number | null; // Khoan bê tông
    truck: number | null; // Xe tải
    other: number | null; // Khác
}

export interface ScheduleItem {
    description: string;
    completedToday: string;
    okr: string;
    plannedTomorrow: string;
}

export interface WeeklyProgressItem {
    week: string;
    date: string;
    plan: number | null;
    actual: number | null;
    delayedDays?: number | null;
}

export interface DelayedTaskItem {
    description: string;
    diffPercent?: string | null;
}

export interface ManpowerAvgItem {
    role: string;
    count: number;
}

export interface TaskItem {
    description: string;
    percentCompleted: number | null;
    statusStr?: string | null;
}

export interface MeetingMinuteItem {
    description: string;
    status: boolean | null;
}

export interface MeetingMinutes {
    pmh: MeetingMinuteItem[];
    tvgs: MeetingMinuteItem[];
    others: string[];
}

export interface ScheduleData {
    date: string;
    items: ScheduleItem[];
    mepItems: ScheduleItem[];
    dailyNotes: string[];
    mepNotes: string[];
    weeklyProgress: WeeklyProgressItem[];
    weeklyTasks: TaskItem[];
    testingWorks: TaskItem[];
    submittals: TaskItem[];
    weeklyTasksTitle?: string;
    testingWorksTitle?: string;
    submittalsTitle?: string;
    meetingMinutes: MeetingMinutes | null;
    delayedTasks?: DelayedTaskItem[];
    submittals3Plus?: string[];
    manpowerAvg?: ManpowerAvgItem[];
}

export interface SheetData {
    d800: any[];
    payment: any[];
    manpower: any[];
    equipment: EquipmentData | null;
    schedule: ScheduleData | null;
    modelHouse: any[];
    constructionProgress: any[];
    paymentTracking: any[];
    areaProgress: any[];
    health: {
        submittal: number | null;
        manpower: number | null;
        payment: number | null;
        schedule: number | null;
        issues?: number | null;
    };
    summary: {
        overallProgress: {
            actual: number | null;
            plan: number | null;
        };
        paymentProgress: {
            actual: number | null;
        };
        issues: {
            total: number | null;
            highPriority: number | null;
            pending: number | null;
        };
        upcomingMilestone?: {
            title: string;
            content: string;
        };
    };
    issuesList: any[];
    dailyTab?: DailyTabData | null;
    todayPlans?: TodayPlans | null;
}

export interface TodayPlans {
    inspectionPlans: string[];
    concretePlans: string[];
}

export interface PersonnelItem {
    role: string;
    count: string | number;
}

export interface EquipmentItem {
    name: string;
    count: string | number;
}

export interface TodayTaskItem {
    task: string;
    volume: string;
    evaluation: string;
}

export interface TomorrowTaskItem {
    task: string;
    volume: string;
}

export interface DailyTabData {
    weather: string;
    personnel: PersonnelItem[];
    equipment: EquipmentItem[];
    todayTasks: TodayTaskItem[];
    tomorrowTasks: TomorrowTaskItem[];
}

const parseNum = (val: string | undefined | null) => {
    if (val === undefined || val === null) return null;
    let cleanVal = String(val).trim();
    if (cleanVal === '') return null;

    // Clean formula prefixes like '=' or '="' or trailing '"' and non-breaking spaces
    cleanVal = cleanVal.replace(/=/g, '').replace(/"/g, '').replace(/\u00A0/g, ' ').trim();
    if (cleanVal === '') return null;

    const hasPercent = cleanVal.includes('%');
    cleanVal = cleanVal.replace(/%/g, '').trim();

    if (cleanVal.includes(',') && cleanVal.includes('.')) {
        if (cleanVal.lastIndexOf(',') > cleanVal.lastIndexOf('.')) {
            cleanVal = cleanVal.replace(/\./g, '').replace(',', '.');
        } else {
            cleanVal = cleanVal.replace(/,/g, '');
        }
    } else if (cleanVal.includes(',')) {
        cleanVal = cleanVal.replace(',', '.');
    }

    const num = Number(cleanVal);
    if (isNaN(num)) {
        return null; // Return null if it's a date or arbitrary text instead of just numbers
    }

    let finalNum = num;

    // Heuristic: If it looks like a decimal percentage (e.g., 0.051 for 5.1%)
    // But ONLY if it didn't have a % sign and is between 0 and 1
    if (!hasPercent && finalNum > 0 && finalNum < 1) {
        finalNum = finalNum * 100;
    }

    return Math.round(finalNum * 10000) / 10000;
};

const cleanStr = (val: string | undefined) => {
    if (!val) return '';
    return val.replace(/^"|"$/g, '').trim();
};

const parseCSV = (text: string): string[][] => {
    const result: string[][] = [];
    let currentRow: string[] = [];
    let currentCell = '';
    let inQuotes = false;
    
    for (let i = 0; i < text.length; i++) {
        const char = text[i];
        const nextChar = text[i + 1];
        
        if (char === '"') {
            if (inQuotes && nextChar === '"') {
                currentCell += '"';
                i++; // Skip the escaped quote
            } else {
                inQuotes = !inQuotes;
            }
        } else if (char === ',' && !inQuotes) {
            currentRow.push(currentCell);
            currentCell = '';
        } else if ((char === '\n' || (char === '\r' && nextChar === '\n')) && !inQuotes) {
            if (char === '\r') i++; // Skip \n
            currentRow.push(currentCell);
            result.push(currentRow);
            currentRow = [];
            currentCell = '';
        } else {
            if (char !== '\r' || inQuotes) {
                currentCell += char;
            }
        }
    }
    
    if (currentCell || currentRow.length > 0) {
        currentRow.push(currentCell);
        result.push(currentRow);
    }
    
    return result;
};

const fetchSheetCSV = async (sheetName: string, range: string, customSheetId?: string) => {
    try {
        const targetSheetId = customSheetId || GOOGLE_SHEET_ID;
        const url = `https://docs.google.com/spreadsheets/d/${targetSheetId}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(sheetName)}&range=${encodeURIComponent(range)}`;
        const response = await fetch(url);
        if (!response.ok) throw new Error(`Failed to fetch ${sheetName}`);
        const text = await response.text();
        return parseCSV(text);
    } catch (error) {
        console.error(`Error fetching CSV for ${sheetName}:`, error);
        return [];
    }
};

export interface SubmittalItem {
    name: string;
    approved: number;
    unapproved: number;
    total: number;
    delayedDocuments: string[];
}

export interface SubmittalData {
    ds: SubmittalItem;
    sd: SubmittalItem;
    ma: SubmittalItem;
    mos: SubmittalItem;
    ots: SubmittalItem;
    dsMep: SubmittalItem;
    sdMep: SubmittalItem;
    matMep: SubmittalItem;
    mosMep: SubmittalItem;
    rfi: SubmittalItem;
}

const parseDate = (dateStr: string) => {
    if (!dateStr) return null;
    const parts = dateStr.split('/');
    if (parts.length === 3) {
        // Assuming DD/MM/YY or DD/MM/YYYY
        const year = parts[2].length === 2 ? `20${parts[2]}` : parts[2];
        return new Date(`${year}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`);
    } else if (parts.length === 2) {
        // Assuming DD/MM
        const year = new Date().getFullYear();
        return new Date(`${year}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`);
    }
    return null;
};

const isDelayed = (row: string[]) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const valA = row.length > 0 ? cleanStr(row[0]) : '';
    const valF = row.length > 5 ? cleanStr(row[5]) : '';
    const valG = row.length > 6 ? cleanStr(row[6]) : '';
    const valH = row.length > 7 ? cleanStr(row[7]) : '';
    const valI = row.length > 8 ? cleanStr(row[8]) : '';
    
    // Check if G is red or yellow
    // Conditions: A is not blank, G is blank, today - A > 3
    if (valA !== '' && valG === '') {
        const dateA = parseDate(valA);
        if (dateA) {
            const diffTime = today.getTime() - dateA.getTime();
            const diffDays = diffTime / (1000 * 3600 * 24);
            if (diffDays > 3) {
                return true;
            }
        }
    }
    
    // Check if I is red or yellow
    // Conditions: G is not blank, F is blank, I is blank, today - H > 3
    if (valG !== '' && valF === '' && valI === '') {
        if (valH === '') {
            // In Google Sheets, today() - empty cell > 3 evaluates to true
            return true;
        } else {
            const dateH = parseDate(valH);
            if (dateH) {
                const diffTime = today.getTime() - dateH.getTime();
                const diffDays = diffTime / (1000 * 3600 * 24);
                if (diffDays > 3) {
                    return true;
                }
            }
        }
    }
    
    return false;
};

const processSubmittalTab = (raw: string[][]): SubmittalItem => {
    let total = 0;
    let unapproved = 0;
    let approved = 0;
    const delayedDocuments: string[] = [];
    
    if (raw.length > 0) {
        // Row 1 in raw is B2:I2 (if we fetch B2:I1000)
        // Wait, if we fetch A2:I1000, row 0 is A2:I2
        const summaryRow = raw[0];
        total = parseNum(summaryRow[1]) || 0; // B2
        unapproved = parseNum(summaryRow[2]) || 0; // C2
        approved = total - unapproved;
        
        // Rows 2 onwards are data (A4:I...)
        for (let i = 2; i < raw.length; i++) {
            const row = raw[i];
            if (row.length > 2 && cleanStr(row[2])) {
                if (isDelayed(row)) {
                    delayedDocuments.push(cleanStr(row[2]));
                }
            }
        }
    }
    
    return {
        name: '', // Will be set later
        approved,
        unapproved,
        total,
        delayedDocuments
    };
};

export interface InspectionItem {
    name: string;
    url: string;
}

export interface InspectionData {
    testReports: InspectionItem[];
    constructionInspections: InspectionItem[];
}

export const fetchInspectionData = async (): Promise<InspectionData | null> => {
    try {
        const url = `https://docs.google.com/spreadsheets/d/${GOOGLE_SHEET_ID}/export?format=xlsx`;
        const response = await fetch(url);
        if (!response.ok) throw new Error("Failed to fetch XLSX");
        
        const arrayBuffer = await response.arrayBuffer();
        const workbook = XLSX.read(arrayBuffer, { type: 'array' });
        const sheet = workbook.Sheets['Inspection'];
        
        if (!sheet) throw new Error("Sheet 'Inspection' not found");

        const testReports: InspectionItem[] = [];
        const constructionInspections: InspectionItem[] = [];

        const range = XLSX.utils.decode_range(sheet['!ref'] || 'A1:B1000');
        
        // Start from row 1 (0-indexed, so row 2 in Excel)
        for (let R = 1; R <= range.e.r; ++R) {
            const cellA = sheet[XLSX.utils.encode_cell({c: 0, r: R})];
            const cellB = sheet[XLSX.utils.encode_cell({c: 1, r: R})];

            if (cellA && cellA.v) {
                const name = String(cellA.v).trim();
                const url = cellA.l?.Target || `https://drive.google.com/drive/search?q=${encodeURIComponent(name)}`;
                testReports.push({ name, url });
            }

            if (cellB && cellB.v) {
                const name = String(cellB.v).trim();
                const url = cellB.l?.Target || `https://drive.google.com/drive/search?q=${encodeURIComponent(name)}`;
                constructionInspections.push({ name, url });
            }
        }

        return { testReports, constructionInspections };
    } catch (error) {
        console.error("Failed to fetch Inspection data:", error);
        return null;
    }
};

export const fetchSubmittalData = async (): Promise<SubmittalData | null> => {
    try {
        const sheetId = '1POEaqpDjZu4pL7PNXWpgMuHyhKq_-IoBPdQ8EAWR3_s';
        const range = 'A2:I1000';
        const [
            dsRaw, sdRaw, maRaw, mosRaw, otsRaw, 
            mosMepRaw, sdMepRaw, dsMepRaw, matMepRaw,
            rfiRaw
        ] = await Promise.all([
            fetchSheetCSV('DS', range, sheetId),
            fetchSheetCSV('SD', range, sheetId),
            fetchSheetCSV('MA', range, sheetId),
            fetchSheetCSV('MOS', range, sheetId),
            fetchSheetCSV('OTS- QUAN TRẮC', range, sheetId),
            fetchSheetCSV('MOS-MEP', range, sheetId),
            fetchSheetCSV('SDW-MEP', range, sheetId),
            fetchSheetCSV('DS-MEP', range, sheetId),
            fetchSheetCSV('MAT-MEP', range, sheetId),
            fetchSheetCSV('RFI', range, sheetId)
        ]);

        const ds = processSubmittalTab(dsRaw);
        ds.name = 'document_submit';
        
        const sd = processSubmittalTab(sdRaw);
        sd.name = 'shopdrawing';
        
        const ma = processSubmittalTab(maRaw);
        ma.name = 'material';
        
        const mos = processSubmittalTab(mosRaw);
        mos.name = 'method_of_statement';

        const ots = processSubmittalTab(otsRaw);
        ots.name = 'survey';

        const dsMep = processSubmittalTab(dsMepRaw);
        dsMep.name = 'document_submit_mep';

        const sdMep = processSubmittalTab(sdMepRaw);
        sdMep.name = 'shopdrawing_mep';

        const matMep = processSubmittalTab(matMepRaw);
        matMep.name = 'material_mep';

        const mosMep = processSubmittalTab(mosMepRaw);
        mosMep.name = 'method_of_statement_mep';

        const rfi = processSubmittalTab(rfiRaw);
        rfi.name = 'rfi';

        return { ds, sd, ma, mos, ots, dsMep, sdMep, matMep, mosMep, rfi };
    } catch (error) {
        console.error("Failed to fetch Submittal data:", error);
        return null;
    }
};

export interface MonitoringSumItem {
    id: string;
    title: string;
    shortTitle: string;
    content: string;
}

export interface MonitoringData {
    iclTitle: string;
    iclAxisName: string;
    iclData: any[];
    iclHeaders: string[];
    tcTitle: string;
    tcAxisName: string;
    tcData: any[];
    tcHeaders: string[];
    ssTitle: string;
    ssAxisName: string;
    ssData: any[];
    ssHeaders: string[];
    smTitle: string;
    smAxisName: string;
    smData: any[];
    smHeaders: string[];
    tmTitle: string;
    tmAxisName: string;
    tmData: any[];
    tmHeaders: string[];
    rsmTitle: string;
    rsmAxisName: string;
    rsmData: any[];
    rsmHeaders: string[];
    tdwTitle: string;
    tdwAxisName: string;
    tdwData: any[];
    tdwHeaders: string[];
    sumData?: MonitoringSumItem[];
}

export const fetchMonitoringData = async (): Promise<MonitoringData | null> => {
    try {
        const SHEET_ID = '1nuFGYOsGbLMFM9G0EqyrkvKwgCAXgMiOZhC_8jMw0Tw';
        const [iclRaw, tcRaw, ssRaw, smRaw, tmRaw, rsmRaw, tdwRaw, sumRaw] = await Promise.all([
            fetchSheetCSV('ICL', 'A2:J300', SHEET_ID),
            fetchSheetCSV('TC', 'A2:D300', SHEET_ID),
            fetchSheetCSV('SS', 'A2:J300', SHEET_ID),
            fetchSheetCSV('SM', 'A2:J300', SHEET_ID),
            fetchSheetCSV('TM', 'A2:J300', SHEET_ID),
            fetchSheetCSV('RSM', 'A2:T300', SHEET_ID),
            fetchSheetCSV('TDW', 'A2:J300', SHEET_ID),
            fetchSheetCSV('Sum', 'A1:G10', SHEET_ID)
        ]);

        const iclTitle = "Quan trắc chuyển vị tường vây";
        const tcTitle = "Quan trắc chuyển vị móng cẩu tháp";
        const ssTitle = "Quan trắc ứng suất thanh giằng";
        const smTitle = "Biểu đồ quan trắc lún lân cận";
        const tmTitle = "Biểu đồ quan trắc nghiêng lân cận";
        const rsmTitle = "Biểu đồ quan trắc lún nền đường";
        const tdwTitle = "Biểu đồ quan trắc đỉnh tường vây";

        const parseChartData = (raw: any[], colCount: number) => {
            if (!raw || raw.length < 2) return { axisName: '', data: [] };
            const axisName = String(raw[0][0] || '');
            let data = [];
            // headers in row 0
            const headers = raw[0];
            
            for (let i = 1; i < raw.length; i++) {
                const row = raw[i];
                if (!row || !row[0]) continue;
                let dataPoint: any = { name: String(row[0]) };
                let hasData = false;
                for (let c = 1; c < colCount; c++) {
                    const h = String(headers[c] || '');
                    if (h) {
                        const val = parseFloat(String(row[c]));
                        if (!isNaN(val)) {
                            dataPoint[h] = val;
                            hasData = true;
                        }
                    }
                }
                data.push(dataPoint);
            }
            return { axisName, data, headers };
        };

        const iclParsed = parseChartData(iclRaw, 10);
        const tcParsed = parseChartData(tcRaw, 4);
        const ssParsed = parseChartData(ssRaw, 10);

        const smParsed = parseChartData(smRaw, 10);
        const tmParsed = parseChartData(tmRaw, 10);
        const rsmParsed = parseChartData(rsmRaw, 20);
        const tdwParsed = parseChartData(tdwRaw, 10);

        const processWarning = (parsed: any, maxCols: number, includeNegativeWarning: boolean = false) => {
            let headersList = parsed.headers.slice(1, maxCols).map(String).filter(Boolean);
            const warningHeader = headersList.find((h: string) => h.toLowerCase().includes('cảnh báo') || h.toLowerCase().includes('warning'));
            if (warningHeader && includeNegativeWarning) {
                const negWarningHeader = '-' + warningHeader;
                headersList.push(negWarningHeader);
                parsed.data.forEach((d: any) => {
                    if (d[warningHeader] !== undefined && d[warningHeader] !== null) {
                        d[negWarningHeader] = -d[warningHeader];
                    }
                });
            }
            return headersList;
        };

        const iclHeaders = processWarning(iclParsed, 10);
        const tcHeaders = processWarning(tcParsed, 4);
        const ssHeaders = processWarning(ssParsed, 10);
        const smHeaders = processWarning(smParsed, 10);
        const tmHeaders = processWarning(tmParsed, 10, true);
        const rsmHeaders = processWarning(rsmParsed, 20);
        
        const rsmWarningHeader = rsmHeaders.find(h => h.toLowerCase().includes('cảnh báo') || h.toLowerCase().includes('warning'));
        if (rsmWarningHeader) {
            rsmParsed.data.forEach((d: any) => {
                if (d[rsmWarningHeader] !== undefined && d[rsmWarningHeader] !== null) {
                    d[rsmWarningHeader] = -Math.abs(d[rsmWarningHeader]);
                }
            });
        }

        const tdwHeaders = processWarning(tdwParsed, 10);

        const categories = [
            { id: 'icl', title: 'Quan trắc chuyển vị tường vây', shortTitle: 'Chuyển vị tường vây (ICL)' },
            { id: 'tc', title: 'Quan trắc chuyển vị móng cẩu tháp', shortTitle: 'Móng cẩu tháp (TC)' },
            { id: 'ss', title: 'Quan trắc ứng suất thanh giằng', shortTitle: 'Ứng suất thanh giằng (SS)' },
            { id: 'sm', title: 'Biểu đồ quan trắc lún lân cận', shortTitle: 'Lún nhà lân cận (SM)' },
            { id: 'tm', title: 'Biểu đồ quan trắc nghiêng lân cận', shortTitle: 'Nghiêng nhà lân cận (TM)' },
            { id: 'rsm', title: 'Biểu đồ quan trắc lún nền đường', shortTitle: 'Lún nền đường (RSM)' },
            { id: 'tdw', title: 'Biểu đồ quan trắc đỉnh tường vây', shortTitle: 'Đỉnh tường vây (TDW)' }
        ];

        const sumData: MonitoringSumItem[] = categories.map((cat, colIdx) => {
            let content = '';
            if (sumRaw && sumRaw.length > 0) {
                // Check row 2 (sumRaw[1]) first, then row 1 (sumRaw[0])
                if (sumRaw.length > 1 && sumRaw[1] && sumRaw[1][colIdx] !== undefined) {
                    content = cleanStr(String(sumRaw[1][colIdx]));
                } else if (sumRaw[0] && sumRaw[0][colIdx] !== undefined) {
                    content = cleanStr(String(sumRaw[0][colIdx]));
                }
            }
            return {
                id: cat.id,
                title: cat.title,
                shortTitle: cat.shortTitle,
                content: content || 'Chưa có ghi nhận tổng hợp'
            };
        });

        return {
            iclTitle,
            iclAxisName: iclParsed.axisName,
            iclData: iclParsed.data,
            iclHeaders,
            tcTitle,
            tcAxisName: tcParsed.axisName,
            tcData: tcParsed.data,
            tcHeaders,
            ssTitle,
            ssAxisName: ssParsed.axisName,
            ssData: ssParsed.data,
            ssHeaders,
            smTitle,
            smAxisName: smParsed.axisName,
            smData: smParsed.data,
            smHeaders,
            tmTitle,
            tmAxisName: tmParsed.axisName,
            tmData: tmParsed.data,
            tmHeaders,
            rsmTitle,
            rsmAxisName: rsmParsed.axisName,
            rsmData: rsmParsed.data,
            rsmHeaders,
            tdwTitle,
            tdwAxisName: tdwParsed.axisName,
            tdwData: tdwParsed.data,
            tdwHeaders,
            sumData
        };
    } catch (e) {
        console.error("Error fetching monitoring data", e);
        return null;
    }
}

export const fetchDashboardData = async (): Promise<SheetData | null> => {
    if (!GOOGLE_SHEET_ID) return null;

    try {
        const [d800Raw, paymentRaw, manpowerRaw, modelHouseRaw, constructionProgressRaw, paymentTrackingRaw, areaProgressRaw, healthSubmittalRaw, healthManpowerRaw, healthPaymentRaw, healthScheduleRaw, issuesRaw, equipmentRaw, scheduleRaw, mepScheduleRaw, weeklyProgressRaw, areaTasksRaw, meetingMinutesRaw, upcomingMilestoneRaw, dailyTabRaw, planRaw] = await Promise.all([
            fetchSheetCSV('D800', 'A2:E49'),
            fetchSheetCSV('Tiến độ Thanh toán', 'A2:C48'),
            fetchSheetCSV('D800', 'A67:D114'),
            fetchSheetCSV('Nhà mẫu', 'A2:C7'),
            fetchSheetCSV('Construction', 'A2:D31', '1HzYBGQnZbSka2p-yZDPpOH4tEBSZ8voI-CwX6RCFbBE'),
            fetchSheetCSV('Payment', 'A2:O37', '1HzYBGQnZbSka2p-yZDPpOH4tEBSZ8voI-CwX6RCFbBE'),
            fetchSheetCSV('Area', 'A2:B7', '1HzYBGQnZbSka2p-yZDPpOH4tEBSZ8voI-CwX6RCFbBE'),
            fetchSheetCSV('DS', 'E2:E2', '1POEaqpDjZu4pL7PNXWpgMuHyhKq_-IoBPdQ8EAWR3_s'),
            fetchSheetCSV('Manpower', 'A3:C32', '1HzYBGQnZbSka2p-yZDPpOH4tEBSZ8voI-CwX6RCFbBE'),
            fetchSheetCSV('Payment', 'B2:C31', '1HzYBGQnZbSka2p-yZDPpOH4tEBSZ8voI-CwX6RCFbBE'),
            fetchSheetCSV('Construction', 'B2:C31', '1HzYBGQnZbSka2p-yZDPpOH4tEBSZ8voI-CwX6RCFbBE'),
            fetchSheetCSV('Issues', 'B1:L1000', '1HzYBGQnZbSka2p-yZDPpOH4tEBSZ8voI-CwX6RCFbBE'),
            fetchSheetCSV('Equipment', 'A2:M1000', '1HzYBGQnZbSka2p-yZDPpOH4tEBSZ8voI-CwX6RCFbBE'),
            fetchSheetCSV('Construction', 'F1:J1000', '1HzYBGQnZbSka2p-yZDPpOH4tEBSZ8voI-CwX6RCFbBE'),
            fetchSheetCSV('Construction', 'L1:O1000', '1HzYBGQnZbSka2p-yZDPpOH4tEBSZ8voI-CwX6RCFbBE'),
            fetchSheetCSV('Area', 'E2:I140', '1HzYBGQnZbSka2p-yZDPpOH4tEBSZ8voI-CwX6RCFbBE'),
            fetchSheetCSV('Area', 'J1:O1000', '1HzYBGQnZbSka2p-yZDPpOH4tEBSZ8voI-CwX6RCFbBE'),
            fetchSheetCSV('Area', 'A10:D1000', '1HzYBGQnZbSka2p-yZDPpOH4tEBSZ8voI-CwX6RCFbBE'),
            fetchSheetCSV('Construction', 'B35:B36', '1HzYBGQnZbSka2p-yZDPpOH4tEBSZ8voI-CwX6RCFbBE'),
            fetchSheetCSV('Daily', 'A1:J100', '1HzYBGQnZbSka2p-yZDPpOH4tEBSZ8voI-CwX6RCFbBE'),
            fetchSheetCSV('Plan', 'A2:B1000', '1HzYBGQnZbSka2p-yZDPpOH4tEBSZ8voI-CwX6RCFbBE')
        ]);

        const d800 = d800Raw
            .filter(row => row.length > 0 && cleanStr(row[0]) && !cleanStr(row[0]).toLowerCase().includes('ngày')) 
            .map(row => ({
                date: cleanStr(row[0]),
                plan: parseNum(row[1]),
                actual: parseNum(row[2]),
                diff: parseNum(row[3]),
                forecast: row.length > 4 ? parseNum(row[4]) : null
            }));

        const payment = paymentRaw
            .filter(row => row.length > 0 && cleanStr(row[0]) && !cleanStr(row[0]).toLowerCase().includes('ngày'))
            .map(row => ({
                date: cleanStr(row[0]),
                progress: parseNum(row[1]),
                payment: parseNum(row[2])
            }));

        const manpower = healthManpowerRaw
            .filter(row => {
                const dateVal = cleanStr(row[0]);
                // Lọc bỏ dòng tiêu đề và dòng trống
                return dateVal && !dateVal.toLowerCase().includes('ngày') && row.length >= 3;
            })
            .map(row => ({
                date: cleanStr(row[0]),
                plan: parseNum(row[1]),
                actual: parseNum(row[2])
            }))
            .filter(item => (item.plan !== null && item.plan > 0) || (item.actual !== null && item.actual > 0));

        const modelHouse = modelHouseRaw
            .filter(row => row.length >= 2 && cleanStr(row[0]))
            .map(row => ({
                month: cleanStr(row[0]),
                plan: parseNum(row[1]),
                actual: parseNum(row[2])
            }));

        const startYear = 2026;
        const startMonth = 3; // March
        const filteredConstructionRaw = constructionProgressRaw.filter(row => row.length >= 2 && cleanStr(row[0]));
        const constructionProgress = Array.from({ length: 30 }).map((_, index) => {
            const calculatedMonth = ((startMonth - 1 + index) % 12) + 1;
            const calculatedYear = startYear + Math.floor((startMonth - 1 + index) / 12);
            const row = filteredConstructionRaw[index] || [];
            
            return {
                id: `cp_${index}`,
                month: calculatedMonth.toString(),
                year: calculatedYear,
                originalMonthStr: row.length > 0 ? cleanStr(row[0]) : '',
                plan: row.length > 1 ? parseNum(row[1]) : null,
                actual: row.length > 2 ? parseNum(row[2]) : null
            };
        });

        const filteredPaymentRaw = paymentTrackingRaw.filter(row => row.length >= 2 && cleanStr(row[0]) && cleanStr(row[0]).toLowerCase() !== 'tháng');
        const paymentTracking = Array.from({ length: 36 }).map((_, index) => {
            const calculatedMonth = ((startMonth - 1 + index) % 12) + 1;
            const calculatedYear = startYear + Math.floor((startMonth - 1 + index) / 12);
            const row = filteredPaymentRaw[index] || [];
            
            return {
                id: `pt_${index}`,
                month: calculatedMonth.toString(),
                year: calculatedYear,
                originalMonthStr: row.length > 0 ? cleanStr(row[0]) : '',
                actual: row.length > 1 ? parseNum(row[1]) : null,
                payment: row.length > 2 ? parseNum(row[2]) : null,
                cumulativePayment: row.length > 14 ? parseNum(row[14]) : null
            };
        });

        const areaProgress = areaProgressRaw
            .filter(row => row.length >= 2 && cleanStr(row[0]))
            .map(row => ({
                name: cleanStr(row[0]),
                progress: parseNum(row[1]) || 0
            }));

        let submittalVal: number | null = null;
        if (healthSubmittalRaw.length > 0 && healthSubmittalRaw[0].length > 0) {
            submittalVal = parseNum(healthSubmittalRaw[0][0]);
        }

        let manpowerVal: number | null = null;
        const validManpowerRows = healthManpowerRaw.filter(row => row.length >= 3 && cleanStr(row[1]) && cleanStr(row[2]));
        if (validManpowerRows.length > 0) {
            const lastRow = validManpowerRows[validManpowerRows.length - 1];
            const plan = parseNum(lastRow[1]);
            const actual = parseNum(lastRow[2]);
            if (plan !== null && actual !== null && plan > 0) {
                if (actual > plan) {
                    manpowerVal = 100;
                } else {
                    manpowerVal = (actual / plan) * 100;
                }
            }
        }

        let paymentVal: number | null = null;
        const validPaymentRows = healthPaymentRaw.filter(row => row.length >= 2 && cleanStr(row[0]) && cleanStr(row[1]));
        if (validPaymentRows.length > 0) {
            const lastRow = validPaymentRows[validPaymentRows.length - 1];
            const bVal = parseNum(lastRow[0]);
            const cVal = parseNum(lastRow[1]);
            
            if (bVal !== null && cVal !== null) {
                if (cVal === 0) {
                    paymentVal = 100;
                } else {
                    const cpi = bVal / cVal;
                    paymentVal = cpi > 1 ? 100 : cpi * 100;
                }
            }
        }

        let scheduleVal: number | null = null;
        let overallProgressVal: { actual: number | null, plan: number | null } = { actual: null, plan: null };
        
        // Find the latest valid week from weeklyProgressRaw (Area sheet E2:H140)
        // Column G is Plan (index 2), Column H is Actual (index 3)
        const validWeeklyRows = weeklyProgressRaw.filter(row => row.length >= 4 && cleanStr(row[0]) && cleanStr(row[2]) && cleanStr(row[3]));
        if (validWeeklyRows.length > 0) {
            const lastRow = validWeeklyRows[validWeeklyRows.length - 1];
            const planVal = parseNum(lastRow[2]); // G
            const actualVal = parseNum(lastRow[3]); // H
            
            overallProgressVal.plan = planVal;
            overallProgressVal.actual = actualVal;

            if (planVal !== null && actualVal !== null) {
                if (actualVal >= planVal) {
                    scheduleVal = 100;
                } else {
                    scheduleVal = planVal > 0 ? (actualVal / planVal) * 100 : 100;
                }
            }
        }

        let paymentProgressVal: { actual: number | null } = { actual: null };
        const validPaymentProgressRows = healthPaymentRaw.filter(row => row.length >= 2 && cleanStr(row[0]) && cleanStr(row[1]));
        if (validPaymentProgressRows.length > 0) {
            const lastRow = validPaymentProgressRows[validPaymentProgressRows.length - 1];
            paymentProgressVal.actual = parseNum(lastRow[1]);
        }

        let issuesVal: { total: number | null, highPriority: number | null, pending: number | null } = { total: null, highPriority: null, pending: null };
        let issuesList: any[] = [];
        let issuesHealthScore: number | null = null;
        
        if (issuesRaw.length > 0) {
            let totalCount = 0;
            let highPriorityCount = 0;
            let pendingCount = 0;
            let healthScore = 100;
            
            for (let i = 2; i < issuesRaw.length; i++) {
                const row = issuesRaw[i];
                if (row.length > 0 && cleanStr(row[0])) {
                    totalCount++;
                    const isHighPriority = row.length > 3 ? cleanStr(row[3]).toLowerCase() === 'yes' : false;
                    const status = row.length > 10 ? cleanStr(row[10]).toLowerCase() : '';
                    
                    if (isHighPriority) {
                        highPriorityCount++;
                    }
                    
                    if (status === 'đang xử lý' || status === 'mới' || status === 'chờ') {
                        pendingCount++;
                        if (isHighPriority) {
                            healthScore -= 5;
                        } else {
                            healthScore -= 2;
                        }
                    }
                    
                    issuesList.push({
                        priority: row.length > 3 ? cleanStr(row[3]) : '',
                        description: cleanStr(row[0]),
                        location: row.length > 1 ? cleanStr(row[1]) : '',
                        owner: row.length > 6 ? cleanStr(row[6]) : '',
                        deadline: row.length > 9 ? cleanStr(row[9]) : '',
                        status: row.length > 10 ? cleanStr(row[10]) : '',
                    });
                }
            }
            issuesVal.total = totalCount;
            issuesVal.highPriority = highPriorityCount;
            issuesVal.pending = pendingCount;
            issuesHealthScore = Math.max(0, healthScore); // Đảm bảo không bị âm
        }

        let equipmentVal: EquipmentData | null = null;
        if (equipmentRaw.length > 0) {
            // Find the last row that has values in columns C to M (index 2 to 12)
            let lastValidRow = null;
            for (let i = 0; i < equipmentRaw.length; i++) {
                const row = equipmentRaw[i];
                if (row.length > 0 && cleanStr(row[0])) {
                    // Check if any of columns C to M has a value
                    let hasValue = false;
                    for (let j = 2; j <= 12; j++) {
                        if (row.length > j && cleanStr(row[j]) !== '') {
                            hasValue = true;
                            break;
                        }
                    }
                    if (hasValue) {
                        lastValidRow = row;
                    }
                }
            }
            
            if (lastValidRow) {
                equipmentVal = {
                    date: cleanStr(lastValidRow[0]),
                    total: parseNum(lastValidRow[1]),
                    crane: parseNum(lastValidRow[2]),
                    drill: parseNum(lastValidRow[3]),
                    excavator: parseNum(lastValidRow[4]),
                    towerCrane: parseNum(lastValidRow[5]),
                    hoist: parseNum(lastValidRow[6]),
                    welder: parseNum(lastValidRow[7]),
                    pump: parseNum(lastValidRow[8]),
                    cutter: parseNum(lastValidRow[9]),
                    concreteDrill: parseNum(lastValidRow[10]),
                    truck: parseNum(lastValidRow[11]),
                    other: parseNum(lastValidRow[12])
                };
            }
        }

        let scheduleDataVal: ScheduleData | null = null;
        let weeklyProgress: WeeklyProgressItem[] = [];
        
        if (weeklyProgressRaw.length > 0) {
            const allWeeks: WeeklyProgressItem[] = [];
            for (let i = 0; i < weeklyProgressRaw.length; i++) {
                const row = weeklyProgressRaw[i];
                if (row.length >= 2 && cleanStr(row[0])) {
                    let delayedDaysVal: number | null = null;
                    if (row.length > 4 && row[4]) {
                        const rawI = cleanStr(row[4]);
                        if (rawI) {
                            const parsed = parseNum(rawI);
                            if (parsed !== null) {
                                delayedDaysVal = parsed;
                            } else {
                                const match = rawI.match(/(-?\d+)\s*ngày/i) || rawI.match(/(-?\d+)/);
                                if (match) {
                                    delayedDaysVal = parseInt(match[1], 10);
                                }
                            }
                        }
                    }
                    allWeeks.push({
                        week: cleanStr(row[0]),
                        date: cleanStr(row[1]),
                        plan: parseNum(row[2]),
                        actual: parseNum(row[3]),
                        delayedDays: delayedDaysVal !== null ? Math.round(delayedDaysVal) : null
                    });
                }
            }

            // Find current week based on today's date
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            
            let currentIndex = -1;
            let minDiff = Infinity;

            for (let i = 0; i < allWeeks.length; i++) {
                const dateVal = parseDate(allWeeks[i].date);
                if (dateVal) {
                    const diff = Math.abs(today.getTime() - dateVal.getTime());
                    if (diff < minDiff) {
                        minDiff = diff;
                        currentIndex = i;
                    }
                }
            }

            weeklyProgress = allWeeks;
        }

        let weeklyTasks: TaskItem[] = [];
        let testingWorks: TaskItem[] = [];
        let submittals: TaskItem[] = [];
        let delayedTasks: DelayedTaskItem[] = [];
        let submittals3Plus: string[] = [];
        let manpowerAvg: ManpowerAvgItem[] = [];
        let weeklyTasksTitle: string | undefined;
        let testingWorksTitle: string | undefined;
        let submittalsTitle: string | undefined;
        let meetingMinutes: MeetingMinutes = { pmh: [], tvgs: [], others: [] };

        if (meetingMinutesRaw && meetingMinutesRaw.length > 0) {
            for (let i = 0; i < meetingMinutesRaw.length; i++) {
                const row = meetingMinutesRaw[i];
                const pmhDesc = cleanStr(row[0]);
                const tvgsDesc = row.length > 1 ? cleanStr(row[1]) : '';
                const pmhStatusVal = row.length > 2 ? cleanStr(row[2]).toUpperCase() : '';
                const tvgsStatusVal = row.length > 3 ? cleanStr(row[3]).toUpperCase() : '';
                const otherDesc = row.length > 2 ? cleanStr(row[2]) : '';

                if (pmhDesc) {
                    meetingMinutes.pmh.push({ 
                        description: pmhDesc, 
                        status: pmhStatusVal === 'TRUE' ? true : (pmhStatusVal === 'FALSE' ? false : null) 
                    });
                }
                if (tvgsDesc) {
                    meetingMinutes.tvgs.push({ 
                        description: tvgsDesc, 
                        status: tvgsStatusVal === 'TRUE' ? true : (tvgsStatusVal === 'FALSE' ? false : null) 
                    });
                }
                if (otherDesc && otherDesc.toUpperCase() !== 'TRUE' && otherDesc.toUpperCase() !== 'FALSE') {
                    meetingMinutes.others.push(otherDesc);
                }
            }
        }

        if (areaTasksRaw && areaTasksRaw.length > 0) {
            // Extract titles from J1, L1, N1
            const headerRow = areaTasksRaw[0];
            weeklyTasksTitle = cleanStr(headerRow[0]);
            submittalsTitle = headerRow.length > 1 ? cleanStr(headerRow[1]) : undefined;
            testingWorksTitle = headerRow.length > 2 ? cleanStr(headerRow[2]) : undefined;

            for (let i = 1; i < areaTasksRaw.length; i++) {
                const row = areaTasksRaw[i];
                if (!row || row.length === 0) continue;

                // Column J (index 0): Công tác thi công không đúng so với kế hoạch
                const taskDesc = cleanStr(row[0]);
                if (taskDesc) {
                    const lower = taskDesc.toLowerCase();
                    const isHeader = lower.startsWith('các công tác sai') || lower.startsWith('công tác thi công không') || lower === 'mô tả' || lower.includes('chưa có thông tin');
                    if (!isHeader) {
                        // Extract Kế hoạch & Thực tế to calculate variance
                        const match = taskDesc.match(/Kế\s*hoạch:\s*([\d\.,]+)%?.*Thực\s*tế:\s*([\d\.,]+)%?/i);
                        let diffPercent: string | null = null;
                        if (match) {
                            const planNum = parseFloat(match[1].replace(',', '.'));
                            const actualNum = parseFloat(match[2].replace(',', '.'));
                            if (!isNaN(planNum) && !isNaN(actualNum)) {
                                const diffVal = actualNum - planNum;
                                diffPercent = `${diffVal > 0 ? '+' : ''}${Math.round(diffVal * 10) / 10}%`;
                            }
                        } else {
                            const simpleMatch = taskDesc.match(/(-?\d+(?:[\.,]\d+)?\s*%)/);
                            if (simpleMatch) {
                                diffPercent = simpleMatch[1].replace(',', '.').replace(/\s+/g, '');
                            }
                        }

                        delayedTasks.push({
                            description: taskDesc,
                            diffPercent
                        });
                    }
                }

                // Column K (index 1): Hồ sơ trình lần 3 trở lên / lần 2+
                if (row.length > 1) {
                    const subDesc = cleanStr(row[1]);
                    if (subDesc) {
                        const lower = subDesc.toLowerCase();
                        const isHeader = lower.startsWith('các hồ sơ trình') || lower.startsWith('hồ sơ trình') || lower === 'mô tả' || lower.includes('chưa có thông tin');
                        if (!isHeader) {
                            submittals3Plus.push(subDesc);
                        }
                    }
                }

                // Column L (index 2) & Column M (index 3): Thành phần nhân sự & Số người trung bình
                if (row.length > 2) {
                    const roleStr = cleanStr(row[2]);
                    const countStr = row.length > 3 ? cleanStr(row[3]) : '';
                    if (roleStr) {
                        const lower = roleStr.toLowerCase();
                        const isHeader = lower.includes('thành phần') || lower === 'tên nhân sự' || lower.includes('vị trí') || lower.includes('chức danh') || lower.includes('chưa có thông tin');
                        if (!isHeader) {
                            const parsedCount = parseNum(countStr);
                            if (parsedCount !== null && !isNaN(parsedCount)) {
                                manpowerAvg.push({
                                    role: roleStr,
                                    count: Math.round(parsedCount) // làm tròn số, không để số thập phân
                                });
                            }
                        }
                    }
                }
            }
        }

        if (scheduleRaw.length > 0) {
            const dateStr = cleanStr(scheduleRaw[0][0]); // F1
            const items: ScheduleItem[] = [];
            const mepItems: ScheduleItem[] = [];
            const dailyNotes: string[] = [];
            const mepNotes: string[] = [];
            
            for (let i = 1; i < scheduleRaw.length; i++) {
                const row = scheduleRaw[i];
                const description = cleanStr(row[0]); // F
                const completedToday = row.length > 1 ? cleanStr(row[1]) : ''; // G
                const plannedTomorrow = row.length > 2 ? cleanStr(row[2]) : ''; // H
                const okr = row.length > 3 ? cleanStr(row[3]) : ''; // I
                const note = row.length > 4 ? cleanStr(row[4]) : ''; // J
                
                if (description || completedToday || plannedTomorrow || okr) {
                    items.push({
                        description,
                        completedToday,
                        okr,
                        plannedTomorrow
                    });
                } else {
                    // Stop at first completely empty row after data starts
                    if (items.length > 0 && !note) {
                        break;
                    }
                }

                if (note) {
                    dailyNotes.push(note);
                }
            }

            if (mepScheduleRaw && mepScheduleRaw.length > 0) {
                for (let i = 1; i < mepScheduleRaw.length; i++) {
                    const row = mepScheduleRaw[i];
                    const description = row.length > 0 ? cleanStr(row[0]) : ''; // L
                    const completedToday = row.length > 1 ? cleanStr(row[1]) : ''; // M
                    const plannedTomorrow = row.length > 2 ? cleanStr(row[2]) : ''; // N
                    const note = row.length > 3 ? cleanStr(row[3]) : ''; // O
                    
                    if (description || completedToday || plannedTomorrow) {
                        mepItems.push({
                            description,
                            completedToday,
                            okr: '', // MEP doesn't have OKR column
                            plannedTomorrow
                        });
                    } else if (mepItems.length > 0 && !note) {
                        // break; // Optionally break on empty line
                    }
                    
                    if (note) {
                        mepNotes.push(note);
                    }
                }
            }
            
            if (dateStr || items.length > 0 || mepItems.length > 0 || weeklyProgress.length > 0 || weeklyTasks.length > 0 || testingWorks.length > 0 || submittals.length > 0 || dailyNotes.length > 0 || mepNotes.length > 0 || meetingMinutes.pmh.length > 0 || meetingMinutes.tvgs.length > 0 || delayedTasks.length > 0 || submittals3Plus.length > 0 || manpowerAvg.length > 0) {
                scheduleDataVal = {
                    date: dateStr,
                    items,
                    mepItems,
                    dailyNotes,
                    mepNotes,
                    weeklyProgress,
                    weeklyTasks,
                    testingWorks,
                    submittals,
                    weeklyTasksTitle,
                    testingWorksTitle,
                    submittalsTitle,
                    meetingMinutes,
                    delayedTasks,
                    submittals3Plus,
                    manpowerAvg
                };
            }
        }

        let upcomingMilestoneVal: { title: string, content: string } | undefined = undefined;
        if (upcomingMilestoneRaw && upcomingMilestoneRaw.length >= 2) {
            upcomingMilestoneVal = {
                title: cleanStr(upcomingMilestoneRaw[0][0]) || "N/A",
                content: cleanStr(upcomingMilestoneRaw[1][0]) || "N/A"
            };
        } else if (upcomingMilestoneRaw && upcomingMilestoneRaw.length === 1) {
            upcomingMilestoneVal = {
                title: cleanStr(upcomingMilestoneRaw[0][0]) || "N/A",
                content: "N/A"
            };
        }

        let dailyTabVal: DailyTabData | null = null;
        if (dailyTabRaw && dailyTabRaw.length > 0) {
            let weather = '';
            const personnel: PersonnelItem[] = [];
            const equipment: EquipmentItem[] = [];
            const todayTasks: TodayTaskItem[] = [];
            const tomorrowTasks: TomorrowTaskItem[] = [];

            // Cell A2 (row index 1, col index 0)
            if (dailyTabRaw.length > 1 && cleanStr(dailyTabRaw[1][0])) {
                weather = cleanStr(dailyTabRaw[1][0]);
            } else if (dailyTabRaw.length > 0 && cleanStr(dailyTabRaw[0][0])) {
                const textA1 = cleanStr(dailyTabRaw[0][0]);
                if (!textA1.toLowerCase().includes('thời tiết') && !textA1.toLowerCase().includes('a2')) {
                    weather = textA1;
                }
            }

            for (let i = 1; i < dailyTabRaw.length; i++) {
                const row = dailyTabRaw[i];
                if (!row) continue;

                // Personnel B & C
                const role = row.length > 1 ? cleanStr(row[1]) : '';
                const pCountStr = row.length > 2 ? cleanStr(row[2]) : '';
                if (role) {
                    const lower = role.toLowerCase();
                    const isHeader = lower.includes('thành phần') || lower.includes('nhân sự') || lower.includes('chức danh') || lower === 'b2';
                    if (!isHeader) {
                        const parsed = parseNum(pCountStr);
                        personnel.push({
                            role,
                            count: parsed !== null ? parsed : pCountStr
                        });
                    }
                }

                // Equipment D & E
                const eqName = row.length > 3 ? cleanStr(row[3]) : '';
                const eqCountStr = row.length > 4 ? cleanStr(row[4]) : '';
                if (eqName) {
                    const lower = eqName.toLowerCase();
                    const isHeader = lower.includes('thành phần') || lower.includes('máy móc') || lower.includes('thiết bị') || lower === 'd2';
                    if (!isHeader) {
                        const parsed = parseNum(eqCountStr);
                        equipment.push({
                            name: eqName,
                            count: parsed !== null ? parsed : eqCountStr
                        });
                    }
                }

                // Today Tasks F, G, H
                const taskToday = row.length > 5 ? cleanStr(row[5]) : '';
                const volToday = row.length > 6 ? cleanStr(row[6]) : '';
                const evalToday = row.length > 7 ? cleanStr(row[7]) : '';
                if (taskToday) {
                    const lower = taskToday.toLowerCase();
                    const isHeader = lower.includes('các công việc') || lower.includes('công việc trong ngày') || lower === 'cột f' || lower === 'f2';
                    if (!isHeader) {
                        todayTasks.push({
                            task: taskToday,
                            volume: volToday,
                            evaluation: evalToday
                        });
                    }
                }

                // Tomorrow Tasks I, J
                const taskTomorrow = row.length > 8 ? cleanStr(row[8]) : '';
                const volTomorrow = row.length > 9 ? cleanStr(row[9]) : '';
                if (taskTomorrow) {
                    const lower = taskTomorrow.toLowerCase();
                    const isHeader = lower.includes('công tác ngày mai') || lower.includes('ngày mai') || lower === 'cột i' || lower === 'i2';
                    if (!isHeader) {
                        tomorrowTasks.push({
                            task: taskTomorrow,
                            volume: volTomorrow
                        });
                    }
                }
            }

            if (!weather) {
                for (let i = 1; i < dailyTabRaw.length; i++) {
                    const wCandidate = cleanStr(dailyTabRaw[i][0]);
                    if (wCandidate && !wCandidate.toLowerCase().includes('thời tiết') && !wCandidate.toLowerCase().includes('a2')) {
                        weather = wCandidate;
                        break;
                    }
                }
            }

            dailyTabVal = {
                weather,
                personnel,
                equipment,
                todayTasks,
                tomorrowTasks
            };
        }

        // Plan Tab parsing (Col A: Inspection Plans from A2 down, Col B: Concrete Plans from B2 down)
        let todayPlansVal: TodayPlans | null = null;
        if (planRaw && planRaw.length > 0) {
            const inspectionPlans: string[] = [];
            const concretePlans: string[] = [];
            for (let i = 0; i < planRaw.length; i++) {
                const row = planRaw[i];
                if (!row) continue;
                const colA = row.length > 0 ? cleanStr(row[0]) : '';
                const colB = row.length > 1 ? cleanStr(row[1]) : '';

                if (colA) {
                    const lowerA = colA.toLowerCase();
                    const isExactHeader = lowerA === 'kế hoạch nghiệm thu' || lowerA === 'cột a' || lowerA === 'stt';
                    if (!isExactHeader) {
                        inspectionPlans.push(colA);
                    }
                }

                if (colB) {
                    const lowerB = colB.toLowerCase();
                    const isExactHeader = lowerB === 'kế hoạch đổ bê tông' || lowerB === 'cột b';
                    if (!isExactHeader) {
                        concretePlans.push(colB);
                    }
                }
            }
            todayPlansVal = { inspectionPlans, concretePlans };
        }

        return { 
            d800, 
            payment, 
            manpower, 
            equipment: equipmentVal,
            schedule: scheduleDataVal,
            modelHouse, 
            constructionProgress, 
            paymentTracking, 
            areaProgress,
            health: {
                submittal: submittalVal,
                manpower: manpowerVal,
                payment: paymentVal,
                schedule: scheduleVal,
                issues: issuesHealthScore
            },
            summary: {
                overallProgress: overallProgressVal,
                paymentProgress: paymentProgressVal,
                issues: issuesVal,
                upcomingMilestone: upcomingMilestoneVal
            },
            issuesList,
            dailyTab: dailyTabVal,
            todayPlans: todayPlansVal
        };
    } catch (error) {
        console.error("Failed to fetch Google Sheets data:", error);
        return null;
    }
};
