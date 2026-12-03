import fs from 'fs';
const html = fs.readFileSync('sheet_edit.html', 'utf8');
const regex = /\["([^"]+)",(\d{5,})\]/g;
let match;
while ((match = regex.exec(html)) !== null) {
    if (match[1] === 'DS' || match[1] === 'SD' || match[1] === 'MA' || match[1] === 'MOS') {
        console.log("Found:", match[1], match[2]);
    }
}
