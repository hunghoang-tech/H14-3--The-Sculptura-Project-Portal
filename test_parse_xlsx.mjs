import * as XLSX from 'xlsx';

const workbook = XLSX.readFile('sheet.xlsx', { cellStyles: true });
console.log("Sheet names:", workbook.SheetNames);

const dsSheet = workbook.Sheets['DS'];
// Let's check cell G23
const g23 = dsSheet['G23'];
console.log("G23:", g23);
if (g23 && g23.s) {
    console.log("G23 style:", g23.s);
}

const g24 = dsSheet['G24'];
console.log("G24:", g24);
if (g24 && g24.s) {
    console.log("G24 style:", g24.s);
}
