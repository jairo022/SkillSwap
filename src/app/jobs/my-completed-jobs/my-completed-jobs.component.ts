import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api';
import { Job } from '../../core/models/job.model';

@Component({
  selector: 'app-my-completed-jobs',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './my-completed-jobs.component.html',
  styleUrls: ['./my-completed-jobs.component.css']
})
export class MyCompletedJobsComponent implements OnInit {
  jobs: Job[] = [];
  isLoading = true;
  errorMessage = '';

  constructor(private apiService: ApiService) {}

  ngOnInit(): void {
    this.loadCompletedJobs();
  }

  loadCompletedJobs(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.apiService.searchJobs({ status: 'completed' }).subscribe({
      next: (jobs) => {
        this.jobs = jobs;
        this.isLoading = false;
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = error.error?.error || 'Failed to load completed jobs';
      }
    });
  }
}