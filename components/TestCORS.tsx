import React, { useEffect, useState } from 'react';

export default function TestCORS() {
    const [result, setResult] = useState('Loading...');
    
    useEffect(() => {
        fetch('https://docs.google.com/spreadsheets/d/1POEaqpDjZu4pL7PNXWpgMuHyhKq_-IoBPdQ8EAWR3_s/htmlview?gid=1907512125')
            .then(res => res.text())
            .then(text => setResult('Success: ' + text.substring(0, 100)))
            .catch(err => setResult('Error: ' + err.message));
    }, []);
    
    return <div>{result}</div>;
}
