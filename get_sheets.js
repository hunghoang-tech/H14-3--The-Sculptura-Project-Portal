const fs = require('fs');
fetch('https://docs.google.com/spreadsheets/d/1HzYBGQnZbSka2p-yZDPpOH4tEBSZ8voI-CwX6RCFbBE/gviz/tq?tqx=out:json').then(res => res.text()).then(text => {
    console.log(text.substring(0, 500));
});
