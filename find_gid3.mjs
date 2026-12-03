import fs from 'fs';
const html = fs.readFileSync('sheet_edit.html', 'utf8');
const index = html.indexOf('"DS"');
if (index !== -1) {
    console.log("Found 'DS' at", index);
    console.log(html.substring(index - 50, index + 100));
}
const index2 = html.indexOf('DS', index + 1);
if (index2 !== -1) {
    console.log("Found 'DS' at", index2);
    console.log(html.substring(index2 - 50, index2 + 100));
}
