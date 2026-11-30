import dotenv from 'dotenv';
dotenv.config();
export default class YelpLocatorService {
    serviceName = 'Yelp Business Locator';
    apiKey = process.env.YELP_RAPIDAPI_KEY;
    apiHost = process.env.YELP_RAPIDAPI_HOST;
    async findBusinesses(query) {
        if (!this.apiKey || !this.apiHost) {
            throw new Error(`Unable to initialise ${this.serviceName}`);
        }
        else if (!URL.canParse('search', this.apiHost)) {
            throw new Error(`Unable to construct fetch API url for service ${this.serviceName}`);
        }
        const requestUrl = new URL('search', this.apiHost);
        requestUrl.searchParams.append('location', query);
        requestUrl.searchParams.append('search_term', '');
        const response = await fetch(requestUrl, {
            headers: {
                'x-rapidapi-key': this.apiKey,
                'x-rapidapi-host': this.apiHost
            }
        });
        return await response.json();
    }
}
//# sourceMappingURL=yelpLocatorService.js.map