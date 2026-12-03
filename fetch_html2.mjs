import https from 'https';
import fs from 'fs';

const url = "https://docs.google.com/spreadsheets/d/1POEaqpDjZu4pL7PNXWpgMuHyhKq_-IoBPdQ8EAWR3_s/export?format=html&gid=1907512125";

https.get(url, (res) => {
  let data = '';
  res.on('data', (chunk) => {
    data += chunk;
  });
  res.on('end', () => {
    fs.writeFileSync('sheet_html.html', data);
    console.log("Saved to sheet_html.html");
  });
});
