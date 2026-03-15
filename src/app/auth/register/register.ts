import { Component, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormArray } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { AuthService } from '../../core/services/auth';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrls: ['./register.css']
})
export class RegisterComponent {
  registerForm: FormGroup;
  errorMessage: string = '';
  suggestedUsername: string | null = null;
  isLoading: boolean = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {
    this.registerForm = this.fb.group({
      name: ['', Validators.required],
      username: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      bio: ['', Validators.required],
      skills: this.fb.array([this.fb.control('')])
    });
  }

  get skills(): FormArray {
    return this.registerForm.get('skills') as FormArray;
  }

  addSkill(): void {
    this.skills.push(this.fb.control(''));
    this.cdr.detectChanges();
  }

  removeSkill(index: number): void {
    this.skills.removeAt(index);
    this.cdr.detectChanges();
  }

  useSuggestedUsername(): void {
    if (this.suggestedUsername) {
      this.registerForm.patchValue({ username: this.suggestedUsername });
      this.suggestedUsername = null;
      this.cdr.detectChanges();
    }
  }

  onSubmit(): void {
    if (this.registerForm.invalid) {
      this.markFormGroupTouched(this.registerForm);
      this.cdr.detectChanges();
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.suggestedUsername = null;
    this.cdr.detectChanges();

    const formValue = this.registerForm.value;
    formValue.skills = formValue.skills.filter((skill: string) => skill.trim() !== '');

    this.authService.register(formValue).subscribe({
      next: (response) => {
        this.authService.login({
          email: formValue.email,
          password: formValue.password
        }).subscribe({
          next: () => {
            this.router.navigate(['/jobs']);
          }
        });
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = error.error?.error || 'Registration failed';
        if (error.error?.suggested_username) {
          this.suggestedUsername = error.error.suggested_username;
        }
        this.cdr.detectChanges();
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
}