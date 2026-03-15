import { UserSummary } from './user.model';

export type JobStatus = 'open' | 'in_progress' | 'completed';

export interface Job {
  id?: number;           // Make id optional since API might use _id
  _id?: string;          // Add _id for MongoDB-style IDs
  title: string;
  description: string;
  budget: number;
  category: string;
  status: JobStatus;
  owner_id: number;
  freelancer_id?: number;
  created_at: string;
  owner?: UserSummary;
  freelancer?: UserSummary;
}

export interface CreateJobRequest {
  title: string;
  description: string;
  budget: number;
  category: string;
}

export interface UpdateJobRequest {
  title?: string;
  description?: string;
  budget?: number;
  category?: string;
  status?: JobStatus;
}

export interface JobSearchFilters {
  category?: string;
  status?: JobStatus;
  min_budget?: number;
}