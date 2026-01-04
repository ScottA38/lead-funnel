import { describe, it, mock, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { findBusinesses } from '../../src/services/googlePlaces.js';
import axios from 'axios';

describe('Google Places Service', () => {
  let mockResults;
  const axiosGetMock = mock.fn(() => Promise.resolve(mockResults));
  mock.method(axios, 'get', async () => mockResults)
  // mock.module('axios', {
  //   get: axiosGetMock,
  // });

  beforeEach(() => {
    mockResults = {};
  });

  it('should return businesses with websites for a valid query', async () => {
    const query = 'Live music in Witham';
    mockResults = {
      data: {
        results: [
          { place_id: 'place1', name: 'Crazy Ed\'s Pub' },
          { place_id: 'place2', name: 'Wild Mike\'s Surf Shack' },
        ],
      },
    };

    const businesses = await findBusinesses(query);
    assert.equal(axiosGetMock.mock.calls.length, 1)
    assert.equal(businesses.data.results.length, 2);
  });
});
