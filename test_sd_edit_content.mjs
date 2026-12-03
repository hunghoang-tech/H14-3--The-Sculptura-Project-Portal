import fs from 'fs';
import https from 'https';

const url = "https://docs.google.com/spreadsheets/d/1POEaqpDjZu4pL7PNXWpgMuHyhKq_-IoBPdQ8EAWR3_s/edit?gid=336890647";

https.get(url, (res) => {
  let data = '';
  res.on('data', (chunk) => {
    data += chunk;
  });
  res.on('end', () => {
    console.log("Contains 'Shopdrawing':", data.includes('Shopdrawing'));
    console.log("Contains 'CN8-2/VC/Civil/SD/':", data.includes('CN8-2/VC/Civil/SD/'));
  });
});
