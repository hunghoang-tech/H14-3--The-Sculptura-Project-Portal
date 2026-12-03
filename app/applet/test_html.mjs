import https from 'https';

const url = "https://docs.google.com/spreadsheets/d/1POEaqpDjZu4pL7PNXWpgMuHyhKq_-IoBPdQ8EAWR3_s/htmlview?sheet=DS";

https.get(url, (res) => {
  let data = '';
  res.on('data', (chunk) => {
    data += chunk;
  });
  res.on('end', () => {
    console.log(data.substring(0, 2000));
    // Try to find some row data
    const match = data.match(/<tr.*?<\/tr>/g);
    if (match) {
        console.log("Found rows:", match.length);
        console.log("Row 20:", match[20]);
    }
  });
});
