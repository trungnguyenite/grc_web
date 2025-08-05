type SnakeToCamelCase<S extends string> = S extends `${infer T}_${infer U}`
  ? `${T}${Capitalize<SnakeToCamelCase<U>>}`
  : S;

export type DeepKeysToCamelCase<T> = {
  [K in keyof T as SnakeToCamelCase<string & K>]: T[K] extends object
    ? T[K] extends any[]
      ? T[K] // Don't transform arrays
      : DeepKeysToCamelCase<T[K]>
    : T[K];
};

export type Maybe<T> = T | null | undefined;