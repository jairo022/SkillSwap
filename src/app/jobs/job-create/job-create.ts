import { Component, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService } from '../../core/services/api';

@Component({
  selector: 'app-job-create',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './job-create.html',
  styleUrls: ['./job-create.css']
})
export class JobCreateComponent {
  jobForm: FormGroup;
  isLoading = false;
  errorMessage = '';
  successMessage = '';

  categories = [
    'Web Development',
    'Mobile Development',
    'Design',
    'Writing',
    'Marketing',
    'Data Entry',
    'Customer Service',
    'Other'
  ];

  constructor(
    private fb: FormBuilder,
    private apiService: ApiService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {
    this.jobForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(5)]],
      description: ['', [Validators.required, Validators.minLength(20)]],
      budget: ['', [Validators.required, Validators.min(1), Validators.pattern('^[0-9]*$')]],
      category: ['', Validators.required]
    });
  }

  onSubmit(): void {
    if (this.jobForm.invalid) {
      this.markFormGroupTouched(this.jobForm);
      this.cdr.detectChanges();
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';
    this.cdr.detectChanges();

    this.apiService.createJob(this.jobForm.value).subscribe({
      next: (job: any) => {
        console.log('API Response:', job);
        
        const jobId = job.id || job._id;
        
        if (jobId) {
          this.successMessage = 'Job posted successfully!';
          this.cdr.detectChanges();
          
          setTimeout(() => {
            this.router.navigate(['/jobs', jobId]);
          }, 1500);
        } else {
          this.successMessage = 'Job posted successfully!';
          this.cdr.detectChanges();
          setTimeout(() => {
            this.router.navigate(['/jobs']);
          }, 1500);
        }
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = error.error?.error || 'Failed to create job. Please try again.';
        this.cdr.detectChanges();
        console.error('Create job error:', error);
      }
    });
  }

  private markFormGroupTouched(formGroup: FormGroup) {
    Object.values(formGroup.controls).forEach(control => {
      control.markAsTouched();
      if (control instanceof FormGroup) {
        this.markFormGroupTouched(control);
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/jobs']);
  }
}