import fs from 'fs';
const html = fs.readFileSync('sheet_edit.html', 'utf8');
const match = html.match(/\["DS",(\d+)\]/i) || html.match(/\["DS",.*?(\d+)\]/i) || html.match(/DS.*?(\d{5,})/i);
console.log("Match:", match);
