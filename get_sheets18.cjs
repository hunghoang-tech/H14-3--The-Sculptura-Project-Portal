fetch('https://docs.google.com/spreadsheets/d/1FbTT_F03Od1R85TjyaB6qLWyqEm6SOoqLRZATjO26EM/gviz/tq?tqx=out:csv&sheet=Dashboard').then(res => res.text()).then(text => {
    console.log(text.substring(0, 1000));
});
