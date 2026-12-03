fetch('https://docs.google.com/spreadsheets/d/1HzYBGQnZbSka2p-yZDPpOH4tEBSZ8voI-CwX6RCFbBE/htmlview').then(res => res.text()).then(text => {
    const matches = text.match(/<li [^>]*>.*?<\/li>/g);
    if(matches) {
       matches.forEach(m => console.log(m.replace(/<[^>]+>/g, '').trim()));
    }
});
