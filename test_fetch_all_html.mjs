import https from 'https';

const fetchHtml = (sheetName) => {
    return new Promise((resolve, reject) => {
        const url = `https://docs.google.com/spreadsheets/d/1POEaqpDjZu4pL7PNXWpgMuHyhKq_-IoBPdQ8EAWR3_s/htmlview?sheet=${sheetName}`;
        https.get(url, (res) => {
            let data = '';
            res.on('data', (chunk) => data += chunk);
            res.on('end', () => resolve(data));
            res.on('error', reject);
        }).on('error', reject);
    });
};

async function test() {
    const ds = await fetchHtml('DS');
    console.log("DS size:", ds.length);
    const sd = await fetchHtml('SD');
    console.log("SD size:", sd.length);
    const ma = await fetchHtml('MA');
    console.log("MA size:", ma.length);
    const mos = await fetchHtml('MOS');
    console.log("MOS size:", mos.length);
}

test();
