export type ResourceEndpointConfig = {
  baseEndpoint: string;
  getSubResourceEndpoint?: (
    resourceName: string,
    id: string | number
  ) => string;
};