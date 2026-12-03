import fs from 'fs';
import https from 'https';

const url = "https://docs.google.com/spreadsheets/d/1POEaqpDjZu4pL7PNXWpgMuHyhKq_-IoBPdQ8EAWR3_s/edit?gid=336890647";

https.get(url, (res) => {
  let data = '';
  res.on('data', (chunk) => {
    data += chunk;
  });
  res.on('end', () => {
    const tableMatch = data.match(/<table.*?<\/table>/s);
    if (tableMatch) {
        const rows = tableMatch[0].match(/<tr.*?<\/tr>/gs);
        if (rows) {
            console.log("SD rows:", rows.length);
            for (let i = 0; i <= 5; i++) {
                if (rows[i]) {
                    console.log(`Row ${i}:`, rows[i].substring(0, 200));
                }
            }
        }
    }
  });
});
