import { expect, describe, beforeEach, test, vi } from 'vitest';

describe('Google Places Service', () => {
  beforeEach(() => {
    // Clear the module cache and reset mocks so each test can define its own vi.doMock
    vi.resetModules();
    vi.resetAllMocks();
  });

  test('should return businesses with websites for a valid query', async () => {
    const query = 'live music';
    const mockGet = vi.fn()
      .mockResolvedValueOnce({
        data: {
          results: [
            { place_id: 'dbbwj14331', name: 'Cool Ed\'s Surf Shack', },
            { place_id: 'dfsfhfsb221', name: 'Mad Mike\'s Coffee Shop' },
          ],
        },
      })
      .mockResolvedValueOnce({ data: { result: { website: 'https://crazy.example' } } })
      .mockResolvedValueOnce({ data: { result: { website: 'https://wild.example' } } });

    // Define mocks for this test before importing the module
    vi.doMock('axios', () => ({ default: { create: () => ({ get: mockGet }) } }));
    vi.doMock('config', () => ({ default: { get: () => 'AN_API_KEY' } }));

    // Import after mocking so the module uses our mocked axios.create()
    const { findBusinesses } = await import('../../src/services/googlePlaces.js');
    const businesses = await findBusinesses(query);

    // 1 textsearch + 2 details = 3 calls
    expect(mockGet).toHaveBeenCalledTimes(3);
    expect(businesses).toHaveLength(2);
    expect(businesses[0].website).toBe('https://crazy.example');
    expect(businesses[1].website).toBe('https://wild.example');
  });

  test('should throw an error if error message is returned from Google Places API', async () => {
    const query = 'local live music';
    const mockGet = vi.fn().mockResolvedValue({
      data: {
        error_message: 'Authentication failure',
        results: [],
      },
    });

    vi.doMock('axios', () => ({ default: { create: () => ({ get: mockGet }) } }));
    vi.doMock('config', () => ({ default: { get: () => 'AN_API_KEY' } }));

    const { findBusinesses } = await import('../../src/services/googlePlaces.js');

    await expect(findBusinesses(query)).rejects.toThrow(/Authentication failure/);
  });

  test('should throw an error if API key is not configured', async () => {
    const query = 'Live music in Witham';

    vi.doMock('config', () => ({ default: { get: () => null } }));

    const { findBusinesses } = await import('../../src/services/googlePlaces.js');

    await expect(findBusinesses(query)).rejects.toThrow(/Google API key is not configured/);
  });

  test('should return an empty array if no businesses are found', async () => {
    const query = 'Live music in Witham';

    const mockGet = vi.fn().mockResolvedValue({
      data: {
        results: [],
      },
    });

    vi.doMock('axios', () => ({ default: { create: () => ({ get: mockGet }) } }));
    vi.doMock('config', () => ({ default: { get: () => 'AN_API_KEY' } }));

    const { findBusinesses } = await import('../../src/services/googlePlaces.js');

    const businesses = await findBusinesses(query);

    expect(businesses).toHaveLength(0);
  });
});
