import fs from 'fs';
const html = fs.readFileSync('sheet_edit.html', 'utf8');
const styleMatch = html.match(/<style[^>]*>([\s\S]*?)<\/style>/g);
if (styleMatch) {
    const styles = styleMatch.join('\n');
    const classes = ['s22', 's23', 's24', 's25', 's29', 's30'];
    classes.forEach(c => {
        const regex = new RegExp(`\\.${c}\\{([^}]*)\\}`, 'g');
        const match = regex.exec(styles);
        if (match) {
            console.log(`Class ${c}:`, match[1]);
        } else {
            console.log(`Class ${c} not found`);
        }
    });
}
