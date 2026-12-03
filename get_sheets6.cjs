const sheetName = encodeURIComponent("Điểm cần tập trung");
fetch(`https://docs.google.com/spreadsheets/d/1HzYBGQnZbSka2p-yZDPpOH4tEBSZ8voI-CwX6RCFbBE/gviz/tq?tqx=out:csv&sheet=${sheetName}`).then(res => res.text()).then(text => {
    console.log(text.substring(0, 500));
});
