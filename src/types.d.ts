declare global {
  type StoredLead = {
    name: string;
    website: URL;
    lighthouse: LighthouseResult;
    email: string;
  };
  interface LocationService {
    public serviceName: string;
    public async findBusinesses(location: string, query?: string);
  }
}

export default global;