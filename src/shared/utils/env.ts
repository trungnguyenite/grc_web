import type { EnvVariables } from "@shared-types";

export const getEnvVar = (key: keyof EnvVariables): string => {
  const value = import.meta.env[key];
  if (value === undefined) {
    throw new Error(`Environment variable ${key} is not defined`);
  }
  return value;
};
