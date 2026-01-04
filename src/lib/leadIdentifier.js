const config = require('config');

const { lcp: lcpThreshold, fcp: fcpThreshold } = config.get('leadCriteria');

function isLead(lighthouseResult) {
  return (
    lighthouseResult.lcp > lcpThreshold || lighthouseResult.fcp > fcpThreshold
  );
}

module.exports = { isLead };
