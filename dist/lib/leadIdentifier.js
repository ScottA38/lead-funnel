import config from 'config';
const { lcp: lcpThreshold, fcp: fcpThreshold } = config.get('leadCriteria');
function isLead(lighthouseResult) {
    return (lighthouseResult.lcp > lcpThreshold ||
        lighthouseResult.fcp > fcpThreshold);
}
export { isLead };
//# sourceMappingURL=leadIdentifier.js.map