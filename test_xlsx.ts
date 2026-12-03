import * as XLSX from 'xlsx';

async function test() {
  const url = 'https://docs.google.com/spreadsheets/d/1HzYBGQnZbSka2p-yZDPpOH4tEBSZ8voI-CwX6RCFbBE/export?format=xlsx';
  const response = await fetch(url);
  const arrayBuffer = await response.arrayBuffer();
  
  const workbook = XLSX.read(arrayBuffer, { type: 'array', cellDates: true });
  const sheet = workbook.Sheets['Inspection'];
  
  if (!sheet) {
    console.log("Sheet not found");
    return;
  }
  
  // Let's check cell A2
  const cellA2 = sheet['A2'];
  console.log("A2 value:", cellA2?.v);
  console.log("A2 hyperlink:", cellA2?.l?.Target);
  
  // Let's check cell B2
  const cellB2 = sheet['B2'];
  console.log("B2 value:", cellB2?.v);
  console.log("B2 hyperlink:", cellB2?.l?.Target);
}

test();
