import fs from 'fs';
const html = fs.readFileSync('sheet_sd.html', 'utf8');
const index = html.indexOf('"SD"');
if (index !== -1) {
    console.log("Found 'SD' at", index);
    console.log(html.substring(index - 50, index + 100));
}
