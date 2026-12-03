import https from 'https';

const url = "https://docs.google.com/spreadsheets/d/1POEaqpDjZu4pL7PNXWpgMuHyhKq_-IoBPdQ8EAWR3_s/edit?gid=336890647";

https.get(url, (res) => {
  let data = '';
  res.on('data', (chunk) => {
    data += chunk;
  });
  res.on('end', () => {
    const tableMatch = data.match(/<table.*?<\/table>/s);
    if (tableMatch) {
        console.log("SD edit table found, length:", tableMatch[0].length);
    } else {
        console.log("SD edit table not found");
        console.log("Size:", data.length);
    }
  });
});
