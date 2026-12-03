import https from 'https';

const url = "https://docs.google.com/spreadsheets/d/1POEaqpDjZu4pL7PNXWpgMuHyhKq_-IoBPdQ8EAWR3_s/pubhtml?gid=336890647&single=true";

https.get(url, (res) => {
  let data = '';
  res.on('data', (chunk) => {
    data += chunk;
  });
  res.on('end', () => {
    console.log("Size:", data.length);
    console.log("Contains 'CN8-2/VC/Civil/SD/':", data.includes('CN8-2/VC/Civil/SD/'));
    const tableMatch = data.match(/<table.*?<\/table>/s);
    if (tableMatch) {
        console.log("Table found, length:", tableMatch[0].length);
    }
  });
});
