export default class freeBizDataService {
    serviceName = 'FreeBizData Locator';
    apiHost = "https://bizdata-web.vercel.app/api/businesses";
    async findBusinesses(location, query) {
        const searchUrl = new URL('/api/businesses', this.apiHost);
        searchUrl.searchParams.append('location', location);
        if (query) {
            searchUrl.searchParams.append('category', query);
        }
        const response = await fetch(searchUrl);
        const responseJson = await response.json();
        if (!responseJson.businesses) {
            return [];
        }
        return responseJson.businesses;
    }
}
//# sourceMappingURL=freeBizDataService.js.map