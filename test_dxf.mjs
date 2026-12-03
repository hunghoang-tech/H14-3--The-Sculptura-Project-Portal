import fs from 'fs';

const styles = fs.readFileSync('/app/applet/sheet_unzipped/xl/styles.xml', 'utf8');
const dxfMatch = styles.match(/<dxfs[\s\S]*?<\/dxfs>/g);
if (dxfMatch) {
    console.log(dxfMatch[0]);
}
