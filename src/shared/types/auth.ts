export type TokenOptainPair = {
  access: string;
  refresh: string;
};

export type TeamMembership = {
  id: number;
  name: string;
  organizer_id: number;
};

export type Profile = {
  id: number;
  email: string;
  fullname?: string;
  is_active: boolean;
  date_joined: string;
  last_login?: string;
  is_superuser: boolean;
  teams?: TeamMembership[];
};

export type ProfileEdit = Pick<
  Profile,
  "fullname" | "email" | "is_active" | "is_superuser"
>;
