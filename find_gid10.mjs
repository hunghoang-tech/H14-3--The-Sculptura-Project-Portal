import fs from 'fs';
const html = fs.readFileSync('sheet_sd.html', 'utf8');
const regex = /name:\s*"([^"]+)",\s*pageUrl:\s*"([^"]+gid=(\d+))"/g;
let match;
while ((match = regex.exec(html)) !== null) {
    console.log("Found:", match[1], "GID:", match[3]);
}
