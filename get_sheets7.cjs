const sheetName = encodeURIComponent("Điểm cần tập trung");
fetch(`https://docs.google.com/spreadsheets/d/1FbTT_F03Od1R85TjyaB6qLWyqEm6SOoqLRZATjO26EM/gviz/tq?tqx=out:csv&sheet=${sheetName}`).then(res => res.text()).then(text => {
    console.log(text.substring(0, 500));
});
