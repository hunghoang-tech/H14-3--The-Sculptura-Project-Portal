import https from 'https';
import fs from 'fs';

const url = "https://docs.google.com/spreadsheets/d/1POEaqpDjZu4pL7PNXWpgMuHyhKq_-IoBPdQ8EAWR3_s/export?format=html&sheet=DS";

https.get(url, (res) => {
  let data = '';
  res.on('data', (chunk) => {
    data += chunk;
  });
  res.on('end', () => {
    fs.writeFileSync('sheet_export_html.html', data);
    console.log("Saved to sheet_export_html.html");
  });
});
