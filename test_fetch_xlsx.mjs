import fs from 'fs';

async function download() {
    const url = "https://docs.google.com/spreadsheets/d/1POEaqpDjZu4pL7PNXWpgMuHyhKq_-IoBPdQ8EAWR3_s/export?format=xlsx";
    const res = await fetch(url);
    const buffer = await res.arrayBuffer();
    fs.writeFileSync('sheet.xlsx', Buffer.from(buffer));
    console.log("Saved to sheet.xlsx");
}

download();
