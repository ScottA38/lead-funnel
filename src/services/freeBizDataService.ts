import { LocationService } from "./LocationService.js";



export type freeBizDataResult = {
  name: string;
  category: string;
  address: string;
  phone: string;
  website: string;
  lat: Number;
  lon: Number;
  openingHours: string;
};
export type FreeBizDataSearchParameters = {
  location: string;
  category: string;
  query?: string;
};

export default class freeBizDataService extends LocationService<FreeBizDataSearchParameters> {
  private availableCategories = [
    "accountant",
    "bakery",
    "bank",
    "bar",
    "beauty",
    "bookstore",
    "cafe",
    "car_dealer",
    "car_repair",
    "cinema",
    "clothing",
    "coworking",
    "dentist",
    "doctor",
    "electronics",
    "florist",
    "furniture",
    "gallery",
    "gas_station",
    "guest_house",
    "gym",
    "hairdresser",
    "hospital",
    "hostel",
    "hotel",
    "insurance",
    "lawyer",
    "museum",
    "parking",
    "pet_shop",
    "pharmacy",
    "real_estate",
    "restaurant",
    "school",
    "supermarket",
    "theatre",
    "university"
  ];
  public serviceName: string = "FreeBizData Locator";
  private apiHost: string = "https://bizdata-web.vercel.app/api/businesses";

  public async findBusinesses({
    location,
    category,
  }: FreeBizDataSearchParameters): Promise<any | null> {
    const searchUrl = new URL("/api/businesses", this.apiHost);
    searchUrl.searchParams.append("location", location);
    if (this.availableCategories.indexOf(category) == -1) {
      throw new Error(`Category of ${category} not found!`);
    }

    searchUrl.searchParams.append("category", category);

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
