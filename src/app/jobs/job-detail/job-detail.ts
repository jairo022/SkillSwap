import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api';
import { AuthService } from '../../core/services/auth';
import { Job } from '../../core/models/job.model';
import { Proposal } from '../../core/models/proposal.model';
import { Review } from '../../core/models/review.model';

@Component({
  selector: 'app-job-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './job-detail.html',
  styleUrls: ['./job-detail.css']
})
export class JobDetailComponent implements OnInit {
  job: Job | null = null;
  proposals: Proposal[] = [];
  reviews: Review[] = []; // Add this
  isLoading = true;
  isLoadingProposals = false;
  isLoadingReviews = false; // Add this
  errorMessage = '';
  successMessage = '';
  isOwner = false;
  isFreelancer = false;
  showProposalForm = false;
  
  // Proposal form
  proposalPrice: number | null = null;
  proposalCoverLetter = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private apiService: ApiService,
    public authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const jobId = this.route.snapshot.paramMap.get('id');
    
    if (!jobId) {
      this.errorMessage = 'Invalid job ID';
      this.isLoading = false;
      this.cdr.detectChanges();
      return;
    }
    
    this.loadJob(jobId);
  }

  loadJob(jobId: string): void {
    this.isLoading = true;
    this.errorMessage = '';
    this.cdr.detectChanges();
    
    this.apiService.getJobById(jobId).subscribe({
      next: (job) => {
        this.job = job;
        const currentUser = this.authService.getCurrentUser();
        if (currentUser) {
          this.isOwner = job.owner_id === currentUser.id;
          this.isFreelancer = job.freelancer_id === currentUser.id;
          
          // Load proposals if user is owner and job is open
          if (this.isOwner && job.status === 'open') {
            this.loadProposals(jobId);
          }
          
          // Load reviews for completed jobs
          if (job.status === 'completed') {
            this.loadReviews(jobId);
          }
        }
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = error.error?.error || 'Failed to load job details';
        this.cdr.detectChanges();
      }
    });
  }

  loadProposals(jobId: string): void {
    this.isLoadingProposals = true;
    this.cdr.detectChanges();
    
    this.apiService.getJobProposals(jobId).subscribe({
      next: (proposals) => {
        this.proposals = proposals;
        this.isLoadingProposals = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        this.isLoadingProposals = false;
        this.errorMessage = error.error?.error || 'Failed to load proposals';
        this.cdr.detectChanges();
      }
    });
  }

  // Add this method to load reviews
 loadReviews(jobId: string): void {
  this.isLoadingReviews = true;
  this.cdr.detectChanges();
  
  if (!this.job) {
    this.isLoadingReviews = false;
    this.cdr.detectChanges();
    return;
  }

  // Clear existing reviews
  this.reviews = [];
  
  // Load reviews for the owner
  this.apiService.getUserReviews(this.job.owner_id).subscribe({
    next: (ownerReviews) => {
      // Filter reviews for this job - convert both to string for comparison
      const ownerJobReviews = ownerReviews.filter(r => 
        r.job_id.toString() === jobId.toString()
      );
      this.reviews = [...this.reviews, ...ownerJobReviews];
      
      // Also load freelancer reviews if exists
      if (this.job?.freelancer_id) {
        this.apiService.getUserReviews(this.job.freelancer_id).subscribe({
          next: (freelancerReviews) => {
            const freelancerJobReviews = freelancerReviews.filter(r => 
              r.job_id.toString() === jobId.toString()
            );
            this.reviews = [...this.reviews, ...freelancerJobReviews];
            this.isLoadingReviews = false;
            this.cdr.detectChanges();
          },
          error: () => {
            this.isLoadingReviews = false;
            this.cdr.detectChanges();
          }
        });
      } else {
        this.isLoadingReviews = false;
        this.cdr.detectChanges();
      }
    },
    error: () => {
      this.isLoadingReviews = false;
      this.cdr.detectChanges();
    }
  });
}

  submitProposal(): void {
    if (!this.job || !this.job.id) {
      this.errorMessage = 'Job information is missing';
      this.cdr.detectChanges();
      return;
    }

    if (!this.proposalPrice || !this.proposalCoverLetter) {
      this.errorMessage = 'Please fill in all fields';
      this.cdr.detectChanges();
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.cdr.detectChanges();

    this.apiService.submitProposal(this.job.id.toString(), {
      price: this.proposalPrice,
      cover_letter: this.proposalCoverLetter
    }).subscribe({
      next: () => {
        this.successMessage = 'Proposal submitted successfully!';
        this.showProposalForm = false;
        this.proposalPrice = null;
        this.proposalCoverLetter = '';
        this.cdr.detectChanges();
        
        setTimeout(() => {
          this.router.navigate(['/proposals']);
        }, 2000);
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = error.error?.error || 'Failed to submit proposal';
        this.cdr.detectChanges();
      }
    });
  }

  acceptProposal(proposalId: number): void {
    if (!confirm('Are you sure you want to accept this proposal? This will reject all other proposals.')) {
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.cdr.detectChanges();

    this.apiService.acceptProposal(proposalId.toString()).subscribe({
      next: () => {
        this.successMessage = 'Proposal accepted! Job is now in progress.';
        if (this.job && this.job.id) {
          this.loadJob(this.job.id.toString());
        }
        this.cdr.detectChanges();
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = error.error?.error || 'Failed to accept proposal';
        this.cdr.detectChanges();
      }
    });
  }

  completeJob(): void {
    if (!this.job || !this.job.id) {
      this.errorMessage = 'Job information is missing';
      this.cdr.detectChanges();
      return;
    }

    if (!confirm('Are you sure you want to mark this job as completed?')) {
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.cdr.detectChanges();

    this.apiService.completeJob(this.job.id.toString()).subscribe({
      next: () => {
        this.successMessage = 'Job marked as completed!';
        if (this.job && this.job.id) {
          this.loadJob(this.job.id.toString());
        }
        this.cdr.detectChanges();
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = error.error?.error || 'Failed to complete job';
        this.cdr.detectChanges();
      }
    });
  }

  leaveReview(): void {
    if (!this.job || !this.job.id) {
      this.errorMessage = 'Job information is missing';
      this.cdr.detectChanges();
      return;
    }
    
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) {
      this.errorMessage = 'You must be logged in';
      this.cdr.detectChanges();
      return;
    }

    const targetId = this.isOwner ? this.job.freelancer_id : this.job.owner_id;
    
    if (!targetId) {
      this.errorMessage = 'Cannot leave review: the other participant is not assigned yet';
      this.cdr.detectChanges();
      return;
    }

    if (targetId === currentUser.id) {
      this.errorMessage = 'You cannot review yourself';
      this.cdr.detectChanges();
      return;
    }
    
    this.router.navigate(['/reviews/new', this.job.id.toString(), targetId.toString()]);
  }

  cancel(): void {
    this.showProposalForm = false;
    this.proposalPrice = null;
    this.proposalCoverLetter = '';
    this.cdr.detectChanges();
  }
}