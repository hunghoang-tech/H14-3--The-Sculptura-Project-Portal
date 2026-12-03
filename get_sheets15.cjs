fetch('https://docs.google.com/spreadsheets/d/1HzYBGQnZbSka2p-yZDPpOH4tEBSZ8voI-CwX6RCFbBE/gviz/tq?tqx=out:csv&sheet=Điểm%20cần%20tập%20trung').then(res => res.text()).then(text => {
    console.log(text.substring(0, 500));
});
