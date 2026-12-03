import fs from 'fs';
console.log(fs.readFileSync('sheet.xlsx', 'utf8').substring(0, 500));
