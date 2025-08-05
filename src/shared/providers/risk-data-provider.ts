import { DataProvider } from "@refinedev/core";
import { axiosInstance } from "@refinedev/simple-rest";

export const riskDataProvider = (
  apiUrl: string,
  httpClient = axiosInstance
): DataProvider => ({
  getList: async (params) => {
    console.log("getList called with params:", params);
    const riskStatuses = ["High", "Medium", "Low"];
    const riskCategories = [
      "Operational",
      "Financial",
      "Strategic",
      "Compliance",
      "Reputational",
    ];
    const response: any = {
      data: Array(params.pagination?.pageSize || 10)
        .fill(null)
        .map((_, index) => ({
          id: index + 1,
          title: `Risk ${index + 1}`,
          description: `Detailed description for Risk ${
            index + 1
          } and its potential impact on business operations`,
          status: riskStatuses[Math.floor(Math.random() * riskStatuses.length)],
          category:
            riskCategories[Math.floor(Math.random() * riskCategories.length)],
          likelihood: Math.floor(Math.random() * 5) + 1,
          impact: Math.floor(Math.random() * 5) + 1,
          identifiedDate: new Date(
            2025,
            Math.floor(Math.random() * 12),
            Math.floor(Math.random() * 28)
          ).toISOString(),
          owner: `Risk Owner ${index + 1}`,
          mitigationPlan: `Detailed mitigation strategy for Risk ${index + 1}`,
          nextReviewDate: new Date(
            2025,
            Math.floor(Math.random() * 12),
            Math.floor(Math.random() * 28)
          ).toISOString(),
          residualRisk: Math.floor(Math.random() * 5) + 1,
        })),
      total: 100,
    };
    return response;
  },

  getOne: async (params) => {
    console.log("getOne called with params:", params);
    const response: any = {
      data: {
        id: params.id,
        title: `Record ${params.id}`,
      },
    };
    return response;
  },

  create: async (params) => {
    console.log("create called with params:", params);
    const response: any = {
      data: {
        id: Math.floor(Math.random() * 1000),
        ...params.variables,
      },
    };
    return response;
  },

  update: async (params) => {
    console.log("update called with params:", params);
    const response: any = {
      data: {
        id: params.id,
        ...params.variables,
      },
    };
    return response;
  },

  deleteOne: async (params) => {
    console.log("deleteOne called with params:", params);
    const response: any = {
      data: {
        id: params.id,
      },
    };
    return response;
  },

  getApiUrl: () => {
    return "https://api.dummy-domain.com";
  },

  // Optional methods with dummy implementations
  getMany: async (params) => {
    console.log("getMany called with params:", params);
    return {
      data: params.ids.map((id) => ({
        id,
        title: `Record ${id}`,
      })) as any,
    };
  },

  createMany: async (params) => {
    console.log("createMany called with params:", params);
    return {
      data: params.variables.map((variables, index) => ({
        id: Math.floor(Math.random() * 1000) + index,
        ...variables,
      })) as any,
    };
  },

  updateMany: async (params) => {
    console.log("updateMany called with params:", params);
    return {
      data: params.ids.map((id) => ({
        id,
        ...params.variables,
      })) as any,
    };
  },

  deleteMany: async (params) => {
    console.log("deleteMany called with params:", params);
    return {
      data: params.ids.map((id) => ({
        id,
      })) as any,
    };
  },

  custom: async (params) => {
    console.log("custom called with params:", params);
    return {
      data: {
        id: 1,
        message: "Custom endpoint response",
      } as any,
    };
  },
});
