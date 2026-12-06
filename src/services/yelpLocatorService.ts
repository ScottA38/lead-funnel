import dotenv from 'dotenv';
import { LocationService } from './LocationService.js';
dotenv.config();

export type YelpSearchParameters = {
  location: string;
  searchTerm?: string;
};

export default class YelpLocatorService extends LocationService<YelpSearchParameters> {
  public serviceName: string = 'Yelp Business Locator';
  private apiKey?: string = process.env.YELP_RAPIDAPI_KEY;
  private apiHost?: string = process.env.YELP_RAPIDAPI_HOST;

  public async findBusinesses({ location, searchTerm = '' }: YelpSearchParameters) {
    if (!this.apiKey || !this.apiHost) {
      throw new Error(`Unable to initialise ${this.serviceName}`);
    } else if (!URL.canParse('search', this.apiHost)) {
      throw new Error(`Unable to construct fetch API url for service ${this.serviceName}`);
    }

    const requestUrl = new URL('search', this.apiHost);
    requestUrl.searchParams.append('location', location);
    requestUrl.searchParams.append('search_term', searchTerm);

    const response = await fetch(requestUrl, {
      headers: {
        'x-rapidapi-key': this.apiKey,
        'x-rapidapi-host': this.apiHost
      }
    });

    return await response.json();
  }
}