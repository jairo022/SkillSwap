import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api';
import { Job } from '../../core/models/job.model';

@Component({
  selector: 'app-proposal-form',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './proposal-form.html',
  styleUrls: ['./proposal-form.css']
})
export class ProposalFormComponent implements OnInit {
  job: Job | null = null;
  jobId: string | null = null;
  price: number | null = null;
  coverLetter = '';
  isLoading = true;
  isSubmitting = false;
  errorMessage = '';
  successMessage = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private apiService: ApiService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.jobId = this.route.snapshot.paramMap.get('jobId');
    if (this.jobId) {
      this.loadJobDetails();
    }
  }

  loadJobDetails(): void {
    this.isLoading = true;
    this.cdr.detectChanges();
    
    this.apiService.getJobById(this.jobId!).subscribe({
      next: (job) => {
        this.job = job;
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

  submitProposal(): void {
    if (!this.jobId || !this.price || !this.coverLetter) {
      this.errorMessage = 'Please fill in all fields';
      this.cdr.detectChanges();
      return;
    }

    if (this.price < 1) {
      this.errorMessage = 'Price must be greater than 0';
      this.cdr.detectChanges();
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = '';
    this.cdr.detectChanges();

    this.apiService.submitProposal(this.jobId, {
      price: this.price,
      cover_letter: this.coverLetter
    }).subscribe({
      next: () => {
        this.successMessage = 'Proposal submitted successfully!';
        this.cdr.detectChanges();
        setTimeout(() => {
          this.router.navigate(['/proposals']);
        }, 2000);
      },
      error: (error) => {
        this.isSubmitting = false;
        this.errorMessage = error.error?.error || 'Failed to submit proposal';
        this.cdr.detectChanges();
      }
    });
  }
}