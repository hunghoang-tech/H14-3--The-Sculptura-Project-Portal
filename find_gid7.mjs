import fs from 'fs';
const html = fs.readFileSync('sheet_sd.html', 'utf8');
const match = html.match(/<table.*?<\/table>/s);
if (match) {
    console.log("Found table, length:", match[0].length);
    const rows = match[0].match(/<tr.*?<\/tr>/gs);
    if (rows) {
        console.log("Found rows:", rows.length);
        for (let i = 0; i <= 2; i++) {
            if (rows[i]) {
                console.log(`Row ${i}:`, rows[i].substring(0, 500));
            }
        }
    }
} else {
    console.log("No table found");
}
