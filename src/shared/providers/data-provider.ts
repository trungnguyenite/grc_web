import {
  CreateParams,
  DataProvider,
  GetListParams,
  GetOneParams,
  UpdateParams,
} from "@refinedev/core";
import { UNSUPPORTED_PAGINATED_RESOURCES } from "@shared-constants/resources";
import {
  authApiDelete,
  authApiGet,
  authApiPost,
  authApiPut,
  getCustomResourceEndpoint,
  getResourceEnpoint,
} from "@shared-utils";

export const dataProvider = (): DataProvider => {
  return {
    getList: async (params: GetListParams) => {
      console.log(`[${params.resource}] getList called with params:`, params);

      let url = getResourceEnpoint(params.resource, params.meta);

      // Use UNSUPPORTED_PAGINATED_RESOURCES for non-paginated resources
      if (!UNSUPPORTED_PAGINATED_RESOURCES.includes(params.resource)) {
        if (params.pagination && params.pagination.current !== undefined) {
          url = url.concat(`?page=${params.pagination.current}`);
        }
      }

      const response = await authApiGet<any>({
        url,
        params: params.filters
          ? Object.fromEntries(
              params.filters.map((value: any) => [value.field, value.value])
            )
          : undefined,
      });

      if (UNSUPPORTED_PAGINATED_RESOURCES.includes(params.resource)) {
        // Response is a plain array, not paginated
        return {
          data: Array.isArray(response.data) ? response.data : [],
          total: Array.isArray(response.data) ? response.data.length : 0,
        };
      }

      // Default: paginated response
      return {
        data: response.data?.results || [],
        total: response.data?.count || 0,
      };
    },

    getOne: async (params: GetOneParams) => {
      console.log(`[${params.resource}] getOne called with params:`, params);
      if (params.id === undefined) {
        console.warn(`[${params.resource}] getOne called with undefined id`);
        return {
          data: null,
        };
      }

      const response = await authApiGet({
        url: `${getResourceEnpoint(params.resource, params.meta)}/${
          params.id
        }/`,
      });

      return {
        data: response.data,
      };
    },

    create: async (params: CreateParams) => {
      console.log(`[${params.resource}] create called with params:`, params);

      const response = await authApiPost({
        url: `${getResourceEnpoint(params.resource, params.meta)}/`,
        data: params.variables,
      });

      return response;
    },

    update: async (params: UpdateParams) => {
      console.log(`[${params.resource}] update called with params:`, params);

      const response = await authApiPut({
        url: `${getResourceEnpoint(params.resource, params.meta)}/${
          params.id
        }/`,
        data: params.variables,
      });

      return response;
    },

    deleteOne: async (params) => {
      console.log(`[${params.resource}] deleteOne called with params:`, params);

      const response = await authApiDelete({
        url: `${getResourceEnpoint(params.resource, params.meta)}/${
          params.id
        }/`,
      });

      return response;
    },

    getApiUrl: () => {
      return getResourceEnpoint("");
    },

    // Optional methods with dummy implementations
    getMany: async (params) => {
      console.log(`[${params.resource}] getMany called with params:`, params);

      throw new Error(
        `[${params.resource}] getMany not implemented for resource ${params.resource}`
      );
    },

    createMany: async (params) => {
      console.log(
        `[${params.resource}] createMany called with params:`,
        params
      );

      throw new Error(
        `[${params.resource}] createMany not implemented for resource ${params.resource}`
      );
    },

    updateMany: async (params) => {
      console.log(
        `[${params.resource}] updateMany called with params:`,
        params
      );

      throw new Error(
        `[${params.resource}] updateMany not implemented for resource ${params.resource}`
      );
    },

    deleteMany: async (params) => {
      console.log(
        `[${params.resource}] deleteMany called with params:`,
        params
      );

      throw new Error(
        `[${params.resource}] deleteMany not implemented for resource ${params.resource}`
      );
    },

    custom: async (params) => {
      console.log(`Custom API called with params:`, params);
      const url = getCustomResourceEndpoint(params.url, params.meta?.noOrg);

      switch (params.method) {
        case "get":
          return await authApiGet({
            url,
          });
        case "post":
          return await authApiPost({
            url,
            data: params.payload as Record<string, unknown>,
          });
        case "put":
          return await authApiPut({
            url,
            data: params.payload as Record<string, unknown>,
          });
        case "delete":
          return await authApiDelete({
            url,
          });
        default:
          throw new Error(`Unsupported method: ${params.method}`);
      }
    },
  } as DataProvider;
};
