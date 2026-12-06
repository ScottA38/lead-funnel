declare global {
  type StoredLead = {
    name: string;
    website: URL;
    lighthouse: LighthouseResult;
    email: string;
  };
}

export default global;