import { UserSummary } from './user.model';

export interface Review {
  id: number;
  job_id: string |number;
  reviewer_id: number;
  target_id: string;
  rating: number;
  comment?: string;
  created_at: string;
  reviewer?: UserSummary;
}

export interface CreateReviewRequest {
  target_id: string | number;
  rating: number;
  comment?: string;
}