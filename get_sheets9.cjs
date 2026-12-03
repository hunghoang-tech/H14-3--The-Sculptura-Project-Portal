fetch('https://docs.google.com/spreadsheets/d/1HzYBGQnZbSka2p-yZDPpOH4tEBSZ8voI-CwX6RCFbBE/htmlview').then(res => res.text()).then(text => {
    let m = text.match(/<li[^>]*>.*?<\/li>/g);
    if(m) {
        m.forEach(i => console.log(i));
    }
    let m2 = text.match(/docs-sheet-tab[^>]*>([^<]+)</g);
    if(m2) {
        m2.forEach(i => console.log(i));
    }
    
    // Sometimes it's inside a JS array
    let m3 = text.match(/\{"name":"([^"]+)"/g);
    if(m3) {
        m3.forEach(i => console.log(i));
    }
});
