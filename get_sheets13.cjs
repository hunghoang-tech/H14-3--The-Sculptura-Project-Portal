fetch('https://docs.google.com/spreadsheets/d/1FbTT_F03Od1R85TjyaB6qLWyqEm6SOoqLRZATjO26EM/htmlview').then(res => res.text()).then(text => {
    const parts = text.split('name:');
    parts.slice(1).forEach(p => {
        console.log(p.substring(0, 30));
    });
});
