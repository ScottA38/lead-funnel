const GooglePlacesService = require('./services/googlePlaces');
const { runLighthouseAudit } = require('./services/lighthouse');
const { saveData, loadData } = require('./lib/storage');
const { isLead } = require('./lib/leadIdentifier');
const { generateEmail } = require('./services/emailGenerator');

async function main(): Promise<void> {
  const query: string = process.argv[2];

  if (!query) {
    console.error('Please provide a search query.');
    process.exit(1);
  }

  const googlePlaces = new GooglePlacesService();
  const businesses = await googlePlaces.findBusinesses(query);
  const storedLeads = await loadData();
  const storedWebsites = new Set(storedLeads.map(lead => lead.website));

  for (const business of businesses) {
    if (!business.website) {
      continue;
    }

    if (storedWebsites.has(business.website)) {
      console.log(`Skipping already processed website: ${business.website}`);
      continue;
    }

    console.log(`Analyzing website: ${business.website}`);

    try {
      const lighthouseResult = await runLighthouseAudit(business.website);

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
    } catch (error) {
      console.error(`Error analyzing website ${business.website}:`, error);
    }
  }

  console.log('Lead research complete.');
}

main();
