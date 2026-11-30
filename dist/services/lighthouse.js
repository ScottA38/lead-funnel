import lighthouse from 'lighthouse';
async function runLighthouseAudit(browser, url) {
    const result = await lighthouse(url, {
        port: Number((new URL(browser.wsEndpoint())).port),
        output: 'json',
        logLevel: 'info',
    });
    if (result == undefined) {
        throw new Error('Unable to retreive result from lighthouse service, aborting!');
    }
    const lhr = result.lhr;
    const performanceScore = lhr?.categories?.performance?.score;
    const accessibility = lhr?.categories?.accessibility?.score;
    const bestPractises = lhr.categories['best-practices'].score;
    const seo = lhr.categories.seo.score;
    const lcp = lhr.audits['largest-contentful-paint'].numericValue;
    const fcp = lhr.audits['first-contentful-paint'].numericValue;
    return {
        performance: typeof performanceScore == 'number' ? performanceScore * 100 : NaN,
        accessibility: typeof accessibility == 'number' ? accessibility * 100 : NaN,
        bestPractices: typeof bestPractises == 'number' ? bestPractises * 100 : NaN,
        seo: typeof seo == 'number' ? seo * 100 : NaN,
        lcp: typeof lcp == 'number' ? lcp * 100 : NaN,
        fcp: typeof fcp == 'number' ? fcp * 100 : NaN,
    };
}
export { runLighthouseAudit };
//# sourceMappingURL=lighthouse.js.map