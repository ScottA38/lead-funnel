import dotenv from 'dotenv';
dotenv.config();

export default class YelpLocatorService implements LocationService {
  public serviceName: string = 'Yelp Business Locator';
  private apiKey?: string = process.env.YELP_RAPIDAPI_KEY;
  private apiHost?: string = process.env.YELP_RAPIDAPI_HOST;

  public async findBusinesses(query: string) {
    if (!this.apiKey || !this.apiHost) {
      throw new Error(`Unable to initialise ${this.serviceName}`);
    } else if (!URL.canParse('search', this.apiHost)) {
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