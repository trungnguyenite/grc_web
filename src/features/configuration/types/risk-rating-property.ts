// TSDoc: RiskRatingProperty represents a property of a risk rating
export type RiskRatingProperty = {
  id: number;
  name: string;
  slug: string;
  value?: string | null;
  color: string;
  rating: number;
  created_at: string;
  updated_at: string;
  display_value?: string | null;
};

// TSDoc: RiskRatingPropertyRequest for creating/updating a risk rating property
export type RiskRatingPropertyRequest = {
  name: string;
  slug: string;
  value?: string | null;
  color?: string;
  display_value?: string | null;
}; 