import fs from 'fs';

const html = fs.readFileSync('sheet_edit.html', 'utf8');

const styleMatch = html.match(/<style[^>]*>([\s\S]*?)<\/style>/g);
let styleContent = '';
if (styleMatch) {
    styleContent = styleMatch.join('\n');
}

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

const tableMatch = html.match(/<table.*?<\/table>/s);
if (tableMatch) {
    const rows = tableMatch[0].match(/<tr.*?<\/tr>/gs);
    if (rows) {
        console.log("Total rows:", rows.length);
        for (let i = 20; i <= 25; i++) {
            const row = rows[i];
            if (row) {
                const cells = row.match(/<td.*?<\/td>/gs);
                if (cells) {
                    const gCell = cells[6]; // Index 6 is G
                    const iCell = cells[8]; // Index 8 is I
                    
                    let isDelayed = false;
                    
                    const gClassMatch = gCell ? gCell.match(/class="([^"]+)"/) : null;
                    const gClass = gClassMatch ? gClassMatch[1] : null;
                    
                    const iClassMatch = iCell ? iCell.match(/class="([^"]+)"/) : null;
                    const iClass = iClassMatch ? iClassMatch[1] : null;
                    
                    if (gClass && redOrYellowClasses.has(gClass)) isDelayed = true;
                    if (iClass && redOrYellowClasses.has(iClass)) isDelayed = true;
                    
                    console.log(`Row ${i} delayed:`, isDelayed, "G class:", gClass, "I class:", iClass);
                }
            }
        }
    }
}
