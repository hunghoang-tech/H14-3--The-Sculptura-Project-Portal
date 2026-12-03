fetch('https://docs.google.com/spreadsheets/d/1HzYBGQnZbSka2p-yZDPpOH4tEBSZ8voI-CwX6RCFbBE/htmlview').then(res => res.text()).then(text => {
    // Try matching anything resembling a list of objects with name/title
    const parts = text.split('name:');
    parts.slice(1).forEach(p => {
        console.log(p.substring(0, 30));
    });
    const parts2 = text.split('sheet=');
    parts2.slice(1).forEach(p => {
        console.log(p.substring(0, 30));
    });
});
