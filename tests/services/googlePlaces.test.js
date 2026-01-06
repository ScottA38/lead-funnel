describe('Google Places Service', () => {
  beforeEach(() => {
    // Clear the module cache and reset mocks so each test can define its own jest.doMock
    jest.resetModules();
    jest.resetAllMocks();
  });

  it('should return businesses with websites for a valid query', async () => {
    const query = 'Live music in Witham';

    const mockGet = jest.fn()
      .mockResolvedValueOnce({
        data: {
          results: [
            { place_id: 'place1', name: 'Crazy Ed\'s Pub' },
            { place_id: 'place2', name: 'Wild Mike\'s Surf Shack' },
          ],
        },
      })
      .mockResolvedValueOnce({ data: { result: { website: 'https://crazy.example' } } })
      .mockResolvedValueOnce({ data: { result: { website: 'https://wild.example' } } });

    // Define mocks for this test before importing the module
    jest.doMock('axios', () => ({ create: () => ({ get: mockGet }) }));
    jest.doMock('config', () => ({ get: () => 'AN_API_KEY' }));

    // Import after mocking so the module uses our mocked axios.create()
    const { findBusinesses } = await import('../../src/services/googlePlaces.js');

    const businesses = await findBusinesses(query);

    // 1 textsearch + 2 details = 3 calls
    expect(mockGet).toHaveBeenCalledTimes(3);
    expect(businesses).toHaveLength(2);
    expect(businesses[0].website).toBe('https://crazy.example');
    expect(businesses[1].website).toBe('https://wild.example');
  });

  it('should throw an error if error message is returned from Google Places API', async () => {
    const query = 'Live music in Witham';

    const mockGet = jest.fn().mockResolvedValue({
      data: {
        error_message: 'Authentication failure',
        results: [],
      },
    });

    jest.doMock('axios', () => ({ create: () => ({ get: mockGet }) }));
    jest.doMock('config', () => ({ get: () => 'AN_API_KEY' }));

    const { findBusinesses } = await import('../../src/services/googlePlaces.js');

    await expect(findBusinesses(query)).rejects.toThrow(/Authentication failure/);
  });

  it('should throw an error if API key is not configured', async () => {
    const query = 'Live music in Witham';
    jest.doMock('config', () => ({ get: () => null }));

    const { findBusinesses } = await import('../../src/services/googlePlaces.js');

    await expect(findBusinesses(query)).rejects.toThrow(/Google API key is not configured/);
  });

  it('should return an empty array if no businesses are found', async () => {
    const query = 'Live music in Witham';

    const mockGet = jest.fn().mockResolvedValue({
      data: {
        results: [],
      },
    });

    jest.doMock('axios', () => ({ create: () => ({ get: mockGet }) }));
    jest.doMock('config', () => ({ get: () => 'AN_API_KEY' }));

    const { findBusinesses } = await import('../../src/services/googlePlaces.js');

    const businesses = await findBusinesses(query);

    expect(businesses).toHaveLength(0);
  });
});
