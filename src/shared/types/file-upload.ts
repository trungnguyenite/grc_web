import { Profile } from "@shared-types";

export type FileUpload = {
  id: string;
  name: string;
  alt_name?: string | null;
  description?: string | null;
  tags?: string | null;
  is_public: boolean;
  filename: string;
  file_path?: string | null;
  file_url?: string | null;
  file_size?: string | null;
  mime_type?: string | null;
  extension: string;
  uploaded_by: Profile;
  created_at: string;
  updated_at: string;
};
