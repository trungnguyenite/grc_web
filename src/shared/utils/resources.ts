import { MetaQuery } from "@refinedev/core";

const ORGANIZER_SLUG = import.meta.env["VITE_ORGANIZER_SLUG"];
const BASE_API_URL = `v1/organizers/${ORGANIZER_SLUG}`;

export const getResourceEnpoint = (resource: string, meta?: MetaQuery) => {
  let baseUrl = BASE_API_URL;

  if (meta && meta.noOrg) {
    baseUrl = "v1";
  }

  if (meta && meta.id && meta.subResource) {
    return `${baseUrl}/${resource}/${meta.id}/${meta.subResource}`;
  }

  return `${baseUrl}/${resource}`;
};

export const getCustomResourceEndpoint = (url: string, noOrg = false) => {
  if (noOrg) {
    return `v1/${url}`;
  }

  return `${BASE_API_URL}/${url}`;
};
