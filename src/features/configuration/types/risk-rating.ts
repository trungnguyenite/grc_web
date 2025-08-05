// TSDoc: RiskRating represents a risk rating entity
import { RiskRatingProperty, RiskRatingPropertyRequest } from "./risk-rating-property";

export type RiskRating = {
  id: number;
  name: string;
  slug: string;
  formula?: string | null;
  order: number;
  created_at: string;
  updated_at: string;
  properties: RiskRatingProperty[];
  organizer: number;
};

export type RiskRatingRequest = {
  name: string;
  slug: string;
  formula?: string | null;
  order?: number;
  properties?: RiskRatingPropertyRequest[];
}; 