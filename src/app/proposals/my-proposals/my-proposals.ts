import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api';
import { AuthService } from '../../core/services/auth';
import { Proposal } from '../../core/models/proposal.model';

@Component({
  selector: 'app-my-proposals',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './my-proposals.html',
  styleUrls: ['./my-proposals.css']
})
export class MyProposalsComponent implements OnInit {
  proposals: Proposal[] = [];
  isLoading = true;
  errorMessage = '';
  successMessage = '';
  timeoutReached = false;

  constructor(
    private apiService: ApiService,
    public authService: AuthService, // Make it public so template can access
    private cdr: ChangeDetectorRef
  ) {}


  ngOnInit(): void {
    this.loadProposals();
    
    // Set a timeout to prevent infinite loading
    setTimeout(() => {
      if (this.isLoading) {
        this.timeoutReached = true;
        this.isLoading = false;
        this.errorMessage = 'Request timed out. Please check your connection and try again.';
        this.cdr.detectChanges();
      }
    }, 10000); // 10 second timeout
  }

  loadProposals(): void {
    this.isLoading = true;
    this.errorMessage = '';
    this.timeoutReached = false;
    this.cdr.detectChanges();

    this.apiService.getMyProposals().subscribe({
      next: (proposals) => {
        console.log('Proposals loaded:', proposals); // Debug log
        this.proposals = proposals;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error loading proposals:', error); // Debug log
        this.isLoading = false;
        
        // Handle different error types
        if (error.status === 0) {
          this.errorMessage = 'Network error. Please check your connection.';
        } else if (error.status === 401) {
          this.errorMessage = 'Your session has expired. Please login again.';
        } else if (error.status === 404) {
          this.errorMessage = 'No proposals found.';
        } else {
          this.errorMessage = error.error?.error || 'Failed to load proposals';
        }
        
        this.cdr.detectChanges();
      }
    });
  }

  withdrawProposal(proposalId: number): void {
    if (!confirm('Are you sure you want to withdraw this proposal?')) {
      return;
    }

    this.apiService.withdrawProposal(proposalId.toString()).subscribe({
      next: () => {
        this.successMessage = 'Proposal withdrawn successfully';
        this.cdr.detectChanges();
        
        // Reload after successful withdrawal
        this.loadProposals();
        
        // Clear success message after 3 seconds
        setTimeout(() => {
          this.successMessage = '';
          this.cdr.detectChanges();
        }, 3000);
      },
      error: (error) => {
        console.error('Error withdrawing proposal:', error); // Debug log
        this.errorMessage = error.error?.error || 'Failed to withdraw proposal';
        this.cdr.detectChanges();
        
        setTimeout(() => {
          this.errorMessage = '';
          this.cdr.detectChanges();
        }, 3000);
      }
    });
  }

  getStatusClass(status: string): string {
    switch(status) {
      case 'pending': return 'status-pending';
      case 'accepted': return 'status-accepted';
      case 'rejected': return 'status-rejected';
      case 'withdrawn': return 'status-withdrawn';
      default: return '';
    }
  }
}