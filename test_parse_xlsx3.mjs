import XLSX from 'xlsx';

const workbook = XLSX.readFile('sheet.xlsx', { cellStyles: true });
const dsSheet = workbook.Sheets['DS'];

for (let i = 20; i <= 26; i++) {
    const g = dsSheet['G' + i];
    const iCell = dsSheet['I' + i];
    console.log(`Row ${i}:`);
    if (g && g.s && g.s.fgColor) console.log("  G color:", g.s.fgColor.rgb);
    if (iCell && iCell.s && iCell.s.fgColor) console.log("  I color:", iCell.s.fgColor.rgb);
}
