
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';

import { LoginComponent } from '../components/login/login';
import { AuthService } from '../services/auth.service';
import { LoginRequest } from '../models/auth.model';

@Component({
  selector: 'app-login-page',
  standalone: true,
  imports: [LoginComponent],
  template: `
    <app-login
      [loginLoading]="loginLoading"
      [errorMessage]="errorMessage"
      (loginRequested)="login($event)">
    </app-login>
  `
})
export class LoginPageComponent {
  loginLoading = false;
  errorMessage = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  login(credentials: LoginRequest): void {
    if (this.loginLoading) return;

    this.loginLoading = true;
    this.errorMessage = '';

    this.authService.login(credentials).subscribe({
      next: response => {
        this.loginLoading = false;

        if (!response.success) {
          this.errorMessage = response.message || 'Unable to sign in.';
          return;
        }

        this.router.navigateByUrl('/dashboard');
      },
      error: error => {
        this.loginLoading = false;

        if (error instanceof HttpErrorResponse) {
          if (error.status === 0) {
            this.errorMessage = 'Unable to connect to the TrustConnect server. Make sure the backend is running on port 3000.';
          } else if (error.status === 401) {
            this.errorMessage = 'Invalid email or password. Please try again.';
          } else if (error.status === 403) {
            this.errorMessage = 'You do not have permission to perform this action.';
          } else {
            this.errorMessage = error.error?.message || 'An unexpected error occurred.';
          }
        } else {
          this.errorMessage = 'An unexpected error occurred. Please try again.';
        }
      }
    });
  }
}
