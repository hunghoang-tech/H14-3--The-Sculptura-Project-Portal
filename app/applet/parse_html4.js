const fs = require('fs');
const html = fs.readFileSync('sheet_html.html', 'utf8');
const rows = html.split('<tr');
for (let i = 15; i <= 25; i++) {
  if (rows[i]) {
    console.log(`Row ${i}:`, rows[i].substring(0, 500));
  }
}
