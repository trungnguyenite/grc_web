export type Organizer = {
  id: number;
  name: string;
  slug: string;
  description?: string;
  created_at: string;
  updated_at: string;
};

export type OrganizerCreate = Omit<Organizer, "id" | "created_at" | "updated_at">;