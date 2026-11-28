declare global {
  interface LocationService {
    public async findBusinesses(query: string)
  }
}

export default global;