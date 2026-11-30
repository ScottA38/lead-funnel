import config from 'config';
import { type LighthouseResult } from '../services/lighthouse.js';

const { lcp: lcpThreshold, fcp: fcpThreshold } = config.get<{ lcp: number, fcp: number}>('leadCriteria');

function isLead(lighthouseResult: LighthouseResult) {
  return (
    lighthouseResult.lcp > lcpThreshold ||
    lighthouseResult.fcp > fcpThreshold
  );
}

export { isLead };
