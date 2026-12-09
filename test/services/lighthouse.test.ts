import { beforeEach, expect, vi, describe, test } from 'vitest';
vi.mock('puppeteer', () => {
  return {
    default: {
      launch: vi.fn().mockResolvedValue({
        wsEndpoint: () => 'ws://localhost:9222/devtools/browser/mock',
      }),
    },
  }
});

describe('filter service - LightHouse', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  test('it will reject an undefined result from library', async () => {
    vi.doMock('lighthouse', () => {
      return {
        default: async () => {
          return undefined;
        }
      }
    });

    const { default: puppeteer } = await import('puppeteer');
    const { runLighthouseAudit } = await import('../../src/services/lighthouse');
    const browser = await puppeteer.launch();
    await expect(
      runLighthouseAudit(browser, 'http://com.example.net')
    ).rejects.toThrow('Unable to retreive result from lighthouse service, aborting!');
  });

  test('it will return invalid numerical value when the lighthouse result doesn\'t return appropriate data (missing property)', async () => {
    vi.doMock('lighthouse', async () => {
      return {
        default: async () => {
          return {
            categories: {
              performance: {
                score: 0.11,
              },
              bestPractises: {
                score: 0.11,
              },
            }
          };
        }
      }
    });

    const { runLighthouseAudit } = await import('../../src/services/lighthouse');
    const { default: puppeteer } = await import('puppeteer');
    const browser = await puppeteer.launch();
    const lighthouseAuditResult = await runLighthouseAudit(browser, 'http://localhost:4321');

    expect(lighthouseAuditResult.accessibility).toEqual(NaN);
    expect(lighthouseAuditResult.seo).toEqual(NaN);
    expect(lighthouseAuditResult.lcp).toEqual(NaN);
    expect(lighthouseAuditResult.fcp).toEqual(NaN);
  })
});