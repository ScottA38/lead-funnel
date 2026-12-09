import { vi, expect, test, afterEach, describe } from 'vitest';

describe('FreeBizData client Service', () => {
  afterEach(() => {
    vi.resetAllMocks();
    vi.unstubAllEnvs();
  })

  test('it will log an error to the \'errors\' property when api request returns a non-200 status', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: false,
      status: 500,
      json: () => {
        return {
          error: 'A typical error occurred'
        }
      }
    } as any);

    const { default: FreeBizLocatorService } = await import('../../src/services/freeBizDataService');
    let freeBizService = new FreeBizLocatorService();
    await freeBizService.findBusinesses({
      category: 'restaurant',
      location: 'witham',
      query: 'woman-owned'
    });

    expect(freeBizService.errors).not.toHaveLength(0);
  });

  test('it will return company data with a valid query', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => {
        return {
          'businesses': [
            {
              'name': 'Hello',
              'lat-long': [ '2.22893432', '1.2382473423' ],
              'website': 'https://www.creativeclub.com/'
            },
            {
              'name': 'Despair',
              'lat-long': [ '1.2324234', '3.5633' ],
              'website': 'https://www.freebird.net/'
            }
          ]
        }
      }
    } as any);
    const { default: FreeBizLocatorService } = await import('../../src/services/freeBizDataService');
    let freeBizService = new FreeBizLocatorService();
    const findBusinessesResult = await freeBizService.findBusinesses({
      category: 'restaurant',
      location: 'witham',
      query: 'woman-owned'
    });

    expect(fetchSpy).toHaveBeenCalledOnce();
    expect(findBusinessesResult).toHaveLength(2);
    expect(findBusinessesResult[0]).toEqual(
      expect.objectContaining({
        'name': expect.any(String),
        'lat-long': [ expect.any(String), expect.any(String) ],
        'website': expect.any(String)
      })
    );
  });

  test('service will throw an error if the supplied \'category\' parameter is not found', async () => {
    const { default: FreeBizLocatorService } = await import('../../src/services/freeBizDataService');
    const locatorService = new FreeBizLocatorService();

    // expect(await locatorService.findBusinesses).toThrow('Error');

    await expect(() => locatorService.findBusinesses({ location: 'witham', category: 'cattery' }))
    .rejects.toThrow('Category of cattery not found!');
  });
});