const sheetId = '1FbTT_F03Od1R85TjyaB6qLWyqEm6SOoqLRZATjO26EM';
const url = `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv&sheet=${encodeURIComponent("Điểm cần tập trung")}`;
fetch(url).then(res => res.text()).then(text => console.log(text.substring(0, 100)));
