import { LocationService } from './LocationService.js';
import axios, { AxiosInstance } from 'axios';
import config from 'config';

export type GooglePlacesSearchParameters = {
  location: string;
};

const apiKey = config.get('google.apiKey');
export default class GooglePlacesService extends LocationService<GooglePlacesSearchParameters> {
  public serviceName: string = 'Google Places';
  private configKey?: string;
  private client: AxiosInstance = axios.create({
    baseURL: 'https://maps.googleapis.com/maps/api/place'
  });
  
  constructor() {
    super();
    const apiKey = config.get<string>('google.apiKey');
    if (!apiKey) {
      throw new Error('Unable to source Google Places API key');
    }

    this.configKey = apiKey;
  }

  private async getPlaceDetails(placeId: string) {
    try {
      const response = await this.client.get('/details/json', {
        params: {
          place_id: placeId,
          key: this.configKey,
          fields: 'website',
        },
      });

      return response.data.result;
    } catch (error) {
      console.error(`Error fetching details for place ID ${placeId}:`, error);

      return null;
    }
  }

  async findBusinesses({ location }: GooglePlacesSearchParameters) {
    if (!apiKey) {
      throw new Error('Google API key is not configured.');
    }

    const textSearchResponse = await this.client.get('/textsearch/json', {
      params: {
        location,
        key: apiKey,
        fields: 'place_id,name',
      },
    });

    const places = textSearchResponse.data.results;
    if (!places.length) {
      if (textSearchResponse.data.error_message) {
        throw new Error(textSearchResponse.data.error_message);
      }

      return [];
    }

    const businessesWithWebsites = [];
    for (const place of places) {
      if (place.place_id) {
        const details = await this.getPlaceDetails(place.place_id);
        if (details && details.website) {
          businessesWithWebsites.push({
            name: place.name,
            website: details.website,
          });
        }
      }
    }
    return businessesWithWebsites;
  };
}