import { ReactNode } from "react";

type ProviderComponent = React.ComponentType<{ children: ReactNode }>;
type ProviderComponentProps = Record<string, unknown>;

type ProviderComponentConfig = {
  Component: ProviderComponent;
  props?: ProviderComponentProps;
};

export class ProviderComponentBuilder {
  private providerComponents: ProviderComponentConfig[] = [];

  add(
    Component: ProviderComponent,
    props?: ProviderComponentProps
  ): ProviderComponentBuilder {
    this.providerComponents.push({ Component: Component, props });
    return this;
  }

  build(children: ReactNode): ReactNode {
    return this.providerComponents.reduceRight(
      (acc, { Component: ProviderComponent, props = {} }) => (
        <ProviderComponent {...props}>{acc}</ProviderComponent>
      ),
      children
    );
  }
}
