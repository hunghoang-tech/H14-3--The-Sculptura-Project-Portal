import fs from 'fs';
const html = fs.readFileSync('sheet_sd.html', 'utf8');
const match = html.match(/<table.*?<\/table>/s);
if (match) {
    console.log("Found table, length:", match[0].length);
} else {
    console.log("No table found");
}
