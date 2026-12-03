import { fetchSubmittalData } from './services/sheetsService';

async function test() {
    const data = await fetchSubmittalData();
    // We need to modify sheetsService to export the raw data or we can just fetch it here
}

test();
