import { UserSummary } from './user.model';
import { JobStatus } from './job.model';

export type ProposalStatus = 'pending' | 'accepted' | 'rejected' | 'withdrawn';

export interface Proposal {
  id: number;
  job_id: number;
  freelancer_id: number;
  price: number;
  cover_letter: string;
  status: ProposalStatus;
  created_at: string;
  freelancer?: UserSummary;
  job?: JobSummary;
}

export interface JobSummary {
  id: number;
  title: string;
  status: JobStatus;
  category?: string;        
  owner_id?: number;         
  owner?: UserSummary;      
}

export interface CreateProposalRequest {
  price: number;
  cover_letter: string;
}