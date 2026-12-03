fetch('https://docs.google.com/spreadsheets/d/1HzYBGQnZbSka2p-yZDPpOH4tEBSZ8voI-CwX6RCFbBE/export?format=csv&sheet=Điểm cần tập trung').then(res => res.text()).then(text => {
    console.log(text.substring(0, 1000));
});
