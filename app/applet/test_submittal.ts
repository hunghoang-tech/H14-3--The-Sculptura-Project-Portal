import { fetchSubmittalData } from './services/sheetsService.ts';

async function test() {
    const data = await fetchSubmittalData();
    console.log(data.ds.delayedDocuments);
}

test();
