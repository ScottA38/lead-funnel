import { runLighthouseAudit } from './services/lighthouse.js';
import { saveData, loadData } from './lib/storage.js';
import { isLead } from './lib/leadIdentifier.js';
import { generateEmail } from './services/emailGenerator.js';
import { program } from 'commander';
import puppeteer from "puppeteer";
// services import
import GooglePlaces from './services/googlePlaces.js';
import FreeBizDataService from './services/freeBizDataService.js';
import YelpLocatorService from './services/yelpLocatorService.js';
program
    .option('-L, --locatorService <string>', 'select an API Service with which to locate  & select businesses', 'freebiz')
    .argument('<string>', 'place to find businesses in');
async function processArguments() {
    const serviceMapping = {
        'places': new GooglePlaces(),
        'freebiz': new FreeBizDataService(),
        'yelp': new YelpLocatorService()
    };
    program.parse();
    const placeQuery = program.args[0];
    if (!placeQuery) {
        throw new Error('Please provide a search query.');
    }
    const options = program.opts();
    if (!Object.hasOwn(serviceMapping, options.locatorService)) {
        throw new Error(`Unable to find selected service '${options.locatorService} from availble options`);
    }
    return {
        query: placeQuery,
        locatorService: serviceMapping[options.locatorService]
    };
}
async function main() {
    const { query, locatorService: locatorService } = await processArguments();
    let browser;
    try {
        browser = await puppeteer.launch({
            headless: true,
            args: ['--no-sandbox', '--disable-setuid-sandbox']
        });
        const businesses = await locatorService.findBusinesses(query);
        const storedLeads = await loadData();
        const storedWebsites = new Set(storedLeads.map((lead) => lead.website));
        for (const business of businesses) {
            if (!business.website) {
                continue;
            }
            if (storedWebsites.has(business.website)) {
                console.log(`Skipping already processed website: ${business.website}`);
            }
            console.log(`Analyzing website: ${business.website}`);
            try {
                const lighthouseResult = await runLighthouseAudit(browser, business.website);
                if (isLead(lighthouseResult)) {
                    console.log(`Potential lead found: ${business.name}`);
                    const email = await generateEmail({ ...business, lighthouse: lighthouseResult });
                    if (email) {
                        const newLead = {
                            name: business.name,
                            website: business.website,
                            lighthouse: lighthouseResult,
                            email,
                        };
                        storedLeads.push(newLead);
                        await saveData(storedLeads);
                        console.log(`Lead saved: ${business.name}`);
                    }
                }
            }
            catch (error) {
                console.error(`Error analyzing website ${business.website}:`, error);
            }
        }
        console.log('Lead research complete.');
    }
    finally {
        await browser?.close();
    }
}
main();
//# sourceMappingURL=index.js.map