import fs from 'fs';
import unzipper from 'unzipper';

fs.createReadStream('sheet.xlsx')
  .pipe(unzipper.Extract({ path: '/app/applet/sheet_unzipped' }))
  .on('close', () => {
      console.log("Unzipped");
      const sheet1 = fs.readFileSync('/app/applet/sheet_unzipped/xl/worksheets/sheet1.xml', 'utf8');
      console.log("Sheet1 size:", sheet1.length);
      const cfMatch = sheet1.match(/<conditionalFormatting[\s\S]*?<\/conditionalFormatting>/g);
      if (cfMatch) {
          console.log("Found CF:", cfMatch.length);
          console.log(cfMatch[0].substring(0, 500));
      } else {
          console.log("No CF found");
      }
  });
