import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api';
import { AuthService } from '../../core/services/auth';

@Component({
  selector: 'app-review-form',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './review-form.html',
  styleUrls: ['./review-form.css']
})
export class ReviewFormComponent implements OnInit {
  jobId: string | null = null;
  targetId: string | null = null;
  targetName = '';
  rating = 5;
  comment = '';
  isLoading = false;
  isSubmitting = false;
  errorMessage = '';
  successMessage = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private apiService: ApiService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.jobId = this.route.snapshot.paramMap.get('jobId');
    this.targetId = this.route.snapshot.paramMap.get('targetId');
    
    console.log('=== REVIEW FORM INIT ===');
    console.log('Job ID from route:', this.jobId);
    console.log('Target ID from route:', this.targetId);
    
    const currentUser = this.authService.getCurrentUser();
    console.log('Current user:', currentUser);
    
    if (this.targetId) {
      console.log('Target ID type:', typeof this.targetId);
      console.log('Target ID value:', this.targetId);
    }
    
    if (currentUser && this.targetId) {
      console.log('Is self-review?', this.targetId === currentUser.id.toString());
    }
    
    if (this.jobId && this.targetId) {
      this.loadTargetUser();
    } else {
      this.errorMessage = 'Invalid review parameters';
      this.cdr.detectChanges();
    }
  }

  loadTargetUser(): void {
    this.isLoading = true;
    this.cdr.detectChanges();
    
    // Try to get user info - you might need to add a getUserById endpoint
    // For now, just show a generic name
    this.targetName = `User ${this.targetId?.substring(0, 8)}...`;
    this.isLoading = false;
    this.cdr.detectChanges();
  }

  setRating(value: number): void {
    this.rating = value;
    this.cdr.detectChanges();
  }

  submitReview(): void {
    console.log('=== SUBMIT REVIEW CALLED ===');
    
    if (!this.jobId || !this.targetId) {
      this.errorMessage = 'Missing review information';
      this.cdr.detectChanges();
      return;
    }

    const currentUser = this.authService.getCurrentUser();
    console.log('Current user ID:', currentUser?.id);
    console.log('Target ID from route:', this.targetId);
    console.log('Job ID:', this.jobId);

    // Check if trying to review yourself
    if (currentUser && this.targetId === currentUser.id.toString()) {
      this.errorMessage = 'You cannot review yourself. Please review the other participant.';
      this.cdr.detectChanges();
      console.error('Attempted to self-review');
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = '';
    this.cdr.detectChanges();

    const reviewData = {
      target_id: this.targetId, // Send as string, not number
      rating: this.rating,
      comment: this.comment || ''
    };

    console.log('Submitting review with data:', reviewData);

    this.apiService.submitReview(this.jobId, reviewData).subscribe({
      next: (response) => {
        console.log('Review submitted successfully:', response);
        this.successMessage = 'Review submitted successfully!';
        this.cdr.detectChanges();
        setTimeout(() => {
          this.router.navigate(['/jobs', this.jobId]);
        }, 2000);
      },
      error: (error) => {
        console.error('Review error:', error);
        this.isSubmitting = false;
        
        // Extract error message
        if (error.error && error.error.error) {
          this.errorMessage = error.error.error;
        } else if (error.message) {
          this.errorMessage = error.message;
        } else {
          this.errorMessage = 'Failed to submit review';
        }
        
        this.cdr.detectChanges();
      }
    });
  }
}