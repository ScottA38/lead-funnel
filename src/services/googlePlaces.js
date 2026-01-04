const axios = require('axios');
const config = require('config');

const apiKey = config.get('google.apiKey');
const placesApi = axios.create({
  baseURL: 'https://maps.googleapis.com/maps/api/place',
});

async function getPlaceDetails(placeId) {
  try {
    const response = await placesApi.get('/details/json', {
      params: {
        place_id: placeId,
        key: apiKey,
        fields: 'website',
      },
    });
    return response.data.result;
  } catch (error) {
    console.error(`Error fetching details for place ID ${placeId}:`, error);
    return null;
  }
}

async function findBusinesses(query) {
  if (!apiKey) {
    throw new Error('Google API key is not configured.');
  }

  try {
    const textSearchResponse = await placesApi.get('/textsearch/json', {
      params: {
        query,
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
        const details = await getPlaceDetails(place.place_id);
        if (details && details.website) {
          businessesWithWebsites.push({
            name: place.name,
            website: details.website,
          });
        }
      }
    }
    return businessesWithWebsites;
  } catch (error) {
    console.error('Error finding businesses:', error);
    return [];
  }
}

module.exports = { findBusinesses };
