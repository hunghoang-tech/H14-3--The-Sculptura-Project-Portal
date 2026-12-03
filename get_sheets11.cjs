fetch('https://docs.google.com/spreadsheets/d/1HzYBGQnZbSka2p-yZDPpOH4tEBSZ8voI-CwX6RCFbBE/htmlview').then(res => res.text()).then(text => {
    // Look for _docs_macid or something containing the sheet names
    const m = text.match(/\["([^"]+)",\[\d+,"([^"]+)"]/g);
    if(m) {
        m.forEach(i => console.log(i));
    }
});
