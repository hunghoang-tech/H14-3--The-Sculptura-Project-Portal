fetch('https://docs.google.com/spreadsheets/d/1POEaqpDjZu4pL7PNXWpgMuHyhKq_-IoBPdQ8EAWR3_s/htmlview').then(res => res.text()).then(text => {
    const parts = text.split('name:');
    parts.slice(1).forEach(p => {
        console.log(p.substring(0, 30));
    });
});
