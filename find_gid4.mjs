import fs from 'fs';
const html = fs.readFileSync('sheet_edit.html', 'utf8');
console.log("Size:", html.length);
