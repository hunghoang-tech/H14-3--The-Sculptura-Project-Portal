import https from 'https';

const url = 'https://docs.google.com/spreadsheets/d/1HzYBGQnZbSka2p-yZDPpOH4tEBSZ8voI-CwX6RCFbBE/htmlview?sheet=Inspection';

https.get(url, (res) => {
  let data = '';
  res.on('data', (chunk) => { data += chunk; });
  res.on('end', () => {
    // Just print the first 2000 chars to see if it contains links
    console.log(data.substring(0, 2000));
    // Check if it contains any href
    const matches = data.match(/href="([^"]+)"/g);
    if (matches) {
      console.log("Found links:", matches.slice(0, 10));
    }
  });
});
