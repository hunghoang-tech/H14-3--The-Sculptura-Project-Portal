import { JSDOM } from 'jsdom';
import fs from 'fs';

const html = fs.readFileSync('sheet_edit.html', 'utf8');
const dom = new JSDOM(html);
const document = dom.window.document;

const styles = document.querySelectorAll('style');
let styleContent = '';
styles.forEach(s => styleContent += s.textContent);

const redOrYellowClasses = new Set();
const classRegex = /\.s\d+\{[^}]*\}/g;
let match;
while ((match = classRegex.exec(styleContent)) !== null) {
    const rule = match[0];
    if (rule.includes('background-color:#ff0000') || rule.includes('background-color:#ffff00') || rule.includes('background-color:#ff9900') || rule.includes('color:#ff0000')) {
        const className = rule.match(/\.(s\d+)/)[1];
        redOrYellowClasses.add(className);
    }
}

console.log("Red/Yellow classes:", redOrYellowClasses);

const rows = document.querySelectorAll('table tbody tr');
console.log("Total rows:", rows.length);

for (let i = 20; i <= 25; i++) {
    const row = rows[i];
    if (row) {
        const cells = row.querySelectorAll('td');
        const gCell = cells[6]; // Index 6 is G
        const iCell = cells[8]; // Index 8 is I
        
        let isDelayed = false;
        if (gCell && redOrYellowClasses.has(gCell.className)) isDelayed = true;
        if (iCell && redOrYellowClasses.has(iCell.className)) isDelayed = true;
        
        console.log(`Row ${i} delayed:`, isDelayed, "G class:", gCell?.className, "I class:", iCell?.className);
    }
}
