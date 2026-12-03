const https = require('https');
https.get('https://docs.google.com/spreadsheets/d/1HzYBGQnZbSka2p-yZDPpOH4tEBSZ8voI-CwX6RCFbBE/gviz/tq?tqx=out:csv&sheet=Payment%20progress&range=A2:C10', (res) => {
  let data = '';
  res.on('data', (chunk) => data += chunk);
  res.on('end', () => console.log("Payment progress:", data));
});
