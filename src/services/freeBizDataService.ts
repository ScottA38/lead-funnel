import { LocationService } from './LocationService.js';

export type freeBizDataResult = {
  name: string;
  category: string;
  address: string;
  phone: string;
  website: string;
  lat: Number;
  lon: Number;
  openingHours: string;
}
export type FreeBizDataSearchParameters = {
  location: string;
  category: string;
  query?: string;
};

export default class freeBizDataService extends LocationService<FreeBizDataSearchParameters> {
  public serviceName: string = 'FreeBizData Locator';
  private apiHost: string = "https://bizdata-web.vercel.app/api/businesses";

  public async findBusinesses({ location, category }: FreeBizDataSearchParameters): Promise<any | null> {
    const searchUrl = new URL('/api/businesses', this.apiHost);
    searchUrl.searchParams.append('location', location);
    if (category) {
      searchUrl.searchParams.append('category', category);
    }

    const response = await fetch(searchUrl);
    const responseJson: any = await response.json();
    if (!response.ok) {
      this.errors.push(responseJson.error);
      return;
    }

    if (!responseJson.businesses) {
      return [];
    }

    return responseJson.businesses;
  }
}