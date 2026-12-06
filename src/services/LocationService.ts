

export abstract class LocationService<TParameters extends object = object> {
  public abstract serviceName: string;
  protected errorList: string[] = [];

  public get errors(): string[] {
    return this.errorList;
  }

  public abstract findBusinesses(parameters: TParameters): Promise<any>;
}