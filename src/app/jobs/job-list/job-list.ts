import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api';
import { Job, JobSearchFilters } from '../../core/models/job.model';

@Component({
  selector: 'app-job-list',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './job-list.html',
  styleUrls: ['./job-list.css']
})
export class JobListComponent implements OnInit {
  jobs: Job[] = [];
  filteredJobs: Job[] = [];
  isLoading = true;
  errorMessage = '';

  // Filters
  filters: JobSearchFilters = {
    status: 'open'
  };
  
  categories: string[] = [];
  selectedCategory = '';
  selectedStatus = 'open';
  minBudget: number | null = null;

  constructor(
    private apiService: ApiService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadJobs();
  }

  loadJobs(): void {
    this.isLoading = true;
    this.errorMessage = '';
    this.cdr.detectChanges();

    const searchFilters: JobSearchFilters = {};
    
    // Only add status if selected
    if (this.selectedStatus) {
      searchFilters.status = this.selectedStatus as 'open' | 'in_progress' | 'completed';
    }

    if (this.selectedCategory) {
      searchFilters.category = this.selectedCategory;
    }

    if (this.minBudget && this.minBudget > 0) {
      searchFilters.min_budget = this.minBudget;
    }

    console.log('Search filters:', searchFilters);

    this.apiService.searchJobs(searchFilters).subscribe({
      next: (jobs) => {
        console.log('Jobs loaded:', jobs);
        
        // Log rating info for debugging
        jobs.forEach(job => {
          console.log(`Job ${job.id} - Owner: ${job.owner?.name}, Rating: ${job.owner?.rating_avg}`);
        });
        
        this.jobs = jobs;
        this.filteredJobs = jobs;
        this.extractCategories(jobs);
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error loading jobs:', error);
        this.isLoading = false;
        this.errorMessage = error.error?.error || 'Failed to load jobs';
        this.cdr.detectChanges();
      }
    });
  }

  extractCategories(jobs: Job[]): void {
    const uniqueCategories = new Set(jobs.map(job => job.category));
    this.categories = Array.from(uniqueCategories).sort();
    this.cdr.detectChanges();
  }

  applyFilters(): void {
    this.loadJobs();
  }

  clearFilters(): void {
    this.selectedCategory = '';
    this.selectedStatus = 'open';
    this.minBudget = null;
    this.loadJobs();
  }

  getStatusClass(status: string): string {
    switch(status) {
      case 'open': return 'status-open';
      case 'in_progress': return 'status-in-progress';
      case 'completed': return 'status-completed';
      default: return '';
    }
  }
}