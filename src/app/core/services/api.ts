import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { 
  AuthResponse, 
  LoginRequest, 
  RegisterRequest, 
  User 
} from '../models/user.model';
import { 
  Job, 
  CreateJobRequest, 
  JobSearchFilters,
  UpdateJobRequest 
} from '../models/job.model';
import { 
  Proposal, 
  CreateProposalRequest 
} from '../models/proposal.model';
import { 
  Review, 
  CreateReviewRequest 
} from '../models/review.model';
import { PlatformStats } from '../models/platform.model';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private baseUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  // Auth endpoints
  login(data: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.baseUrl}/auth/login`, data);
  }

  register(data: RegisterRequest): Observable<{ message: string; user: User }> {
    return this.http.post<{ message: string; user: User }>(`${this.baseUrl}/auth/register`, data);
  }

  // Users endpoints
  getCurrentUser(): Observable<User> {
    return this.http.get<User>(`${this.baseUrl}/users/me`);
  }

  getUserByUsername(username: string): Observable<User> {
    return this.http.get<User>(`${this.baseUrl}/users/${username}`);
  }

  // Jobs endpoints
  searchJobs(filters: JobSearchFilters): Observable<Job[]> {
    return this.http.post<Job[]>(`${this.baseUrl}/jobs/search`, filters);
  }

  createJob(data: CreateJobRequest): Observable<Job> {
    return this.http.post<Job>(`${this.baseUrl}/jobs`, data);
  }

  getJobById(jobId: string | number): Observable<Job> {
    return this.http.get<Job>(`${this.baseUrl}/jobs/${jobId}`);
  }

  updateJob(jobId: string | number, data: UpdateJobRequest): Observable<Job> {
    return this.http.patch<Job>(`${this.baseUrl}/jobs/${jobId}`, data);
  }

  getMyPostings(): Observable<Job[]> {
    return this.http.get<Job[]>(`${this.baseUrl}/jobs/my-postings`);
  }

  completeJob(jobId: string | number): Observable<Job> {
    return this.http.patch<Job>(`${this.baseUrl}/jobs/${jobId}/complete`, {});
  }

  // Proposals endpoints
  submitProposal(jobId: string | number, data: CreateProposalRequest): Observable<Proposal> {
    return this.http.post<Proposal>(`${this.baseUrl}/jobs/${jobId}/proposals`, data);
  }

  getJobProposals(jobId: string | number): Observable<Proposal[]> {
    return this.http.get<Proposal[]>(`${this.baseUrl}/jobs/${jobId}/proposals`);
  }

  acceptProposal(proposalId: string | number): Observable<Proposal> {
    return this.http.patch<Proposal>(`${this.baseUrl}/proposals/${proposalId}/accept`, {});
  }

  getMyProposals(): Observable<Proposal[]> {
    return this.http.get<Proposal[]>(`${this.baseUrl}/proposals/my-bids`);
  }

  withdrawProposal(proposalId: string | number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/proposals/${proposalId}`);
  }

  // Reviews endpoints
 submitReview(jobId: string, data: CreateReviewRequest): Observable<Review> {
  return this.http.post<Review>(`${this.baseUrl}/jobs/${jobId}/reviews`, data);
}

  getUserReviews(userId: string | number): Observable<Review[]> {
    return this.http.get<Review[]>(`${this.baseUrl}/reviews/user/${userId}`);
  }

  // Platform endpoints
  getPlatformStats(): Observable<PlatformStats> {
    return this.http.get<PlatformStats>(`${this.baseUrl}/platform/stats`);
  }
}