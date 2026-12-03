import fs from 'fs';
import zlib from 'zlib';
import { execSync } from 'child_process';

execSync('npx extract-zip sheet.xlsx sheet_unzipped');
