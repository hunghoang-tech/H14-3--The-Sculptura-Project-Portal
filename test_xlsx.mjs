import https from 'https';
import fs from 'fs';

const url = "https://docs.google.com/spreadsheets/d/1POEaqpDjZu4pL7PNXWpgMuHyhKq_-IoBPdQ8EAWR3_s/export?format=xlsx";

https.get(url, (res) => {
  const file = fs.createWriteStream("sheet.xlsx");
  res.pipe(file);
  file.on('finish', () => {
    file.close();
    console.log("Saved to sheet.xlsx");
  });
});
