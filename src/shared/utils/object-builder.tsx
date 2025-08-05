type ObjectBuilderInterface<T> = {
  [K in keyof T]-?: (value: T[K]) => ObjectBuilderInterface<T>;
} & {
  build: () => T;
};

export function ObjectBuilder<T>(): ObjectBuilderInterface<T> {
  const builtObject: Partial<T> = {};

  const builderProxy = new Proxy(
    {},
    {
      get(_target, prop) {
        if (prop === "build") {
          return () => {
            return builtObject as T;
          };
        }

        return (value: T[keyof T]): ObjectBuilderInterface<T> => {
          builtObject[prop as keyof T] = value;
          return builderProxy as ObjectBuilderInterface<T>;
        };
      },
    }
  );

  return builderProxy as ObjectBuilderInterface<T>;
}
