export type SiderMenuItem = {
  label: React.ReactNode;
  key: React.Key;
  icon?: React.ReactNode;
  children?: SiderMenuItem[];
};
