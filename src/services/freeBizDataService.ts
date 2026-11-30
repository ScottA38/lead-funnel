export default class freeBizDataService implements LocationService {
  public serviceName: string = 'FreeBizData Locator';
  private apiHost: string = "https://bizdata-web.vercel.app/api/businesses";

  public async findBusinesses(location: string, query?: string) {
    const searchUrl = new URL('/api/businesses', this.apiHost);
    searchUrl.searchParams.append('location', location);
    if (query) {
      searchUrl.searchParams.append('category', query);
    }

    const response = await fetch(searchUrl);
    const responseJson: any = await response.json();

    if (!responseJson.businesses) {
      return [];
    }

    return responseJson.businesses;
  }
}