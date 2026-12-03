fetch('https://docs.google.com/spreadsheets/d/1HzYBGQnZbSka2p-yZDPpOH4tEBSZ8voI-CwX6RCFbBE/htmlview').then(res => res.text()).then(text => {
    const matches = [...text.matchAll(/"name":"([^"]+)"/g)];
    const unique = [...new Set(matches.map(m => m[1]))];
    console.log(unique);
});
