import { runLighthouseAudit } from './services/lighthouse.js';
import { saveData, loadData } from './lib/storage.js';
import { isLead } from './lib/leadIdentifier.js';
import { generateEmail } from './services/emailGenerator.js';
import { program } from 'commander';
import puppeteer, { Browser } from "puppeteer";

import GooglePlaces from './services/googlePlaces.js';
import FreeBizDataService from './services/freeBizDataService.js';
import YelpLocatorService from './services/yelpLocatorService.js';

const serviceMapping = {
  places: new GooglePlaces(),
  freebiz: new FreeBizDataService(),
  yelp: new YelpLocatorService()
};

type LocatorServiceName = keyof typeof serviceMapping;

function isLocatorServiceName(name: string): name is LocatorServiceName {
  return Object.hasOwn(serviceMapping, name);
}

program
  .option(
    '-L, --locatorService <string>', 
    'select an API Service with which to locate  & select businesses',
    'freebiz')
  .argument('<string>', 'place to find businesses in');

async function processArguments(): Promise<{ query: string, locatorServiceName: LocatorServiceName }> {
  program.parse();
  const placeQuery = program.args[0];
  if (!placeQuery) {
    throw new Error('Please provide a search query.');
  }
  
  const options: { locatorService: string } = program.opts();
  if (!isLocatorServiceName(options.locatorService)) {
    throw new Error(`Unable to find selected service '${options.locatorService} from availble options`);
  }

  return {
    query: placeQuery,
    locatorServiceName: options.locatorService
  }
}

async function main(): Promise<void> {
  const { query, locatorServiceName } = await processArguments();
  let browser: Browser | undefined;

  try {
    browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    let businesses;
    switch (locatorServiceName) {
      case 'places':
        businesses = await serviceMapping.places.findBusinesses({ location: query });
        break;
      case 'freebiz':
        businesses = await serviceMapping.freebiz.findBusinesses({ location: query });
        break;
      case 'yelp':
        businesses = await serviceMapping.yelp.findBusinesses({ location: query });
        break;
    }
    const locatorService = serviceMapping[locatorServiceName];
    if (locatorService.errors.length > 0) {
      throw new Error(locatorService.errors[0]);
    }

    const storedLeads = await loadData();

    const storedWebsites: Set<URL> = new Set(storedLeads.map((lead: StoredLead) => lead.website));
    if (storedWebsites.size <= 0) {
      console.error(`Unable to find any results for query ${query}`);
    }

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
            const newLead: StoredLead = {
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
      } catch (error) {
        console.error(`Error analyzing website ${business.website}:`, error);
      }
    }
    console.log('Lead research complete.');
  } finally {
    await browser?.close();
  }
}

main();
