
import { Component, EventEmitter, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { CyberGuardApiService } from '../../services/cyberguard-api.service';

@Component({
  selector: 'app-user-management',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './user-management.html',
  styleUrl: './user-management.css'
})
export class UserManagementComponent {

  @Output() errorOccurred = new EventEmitter<string>();
  @Output() successOccurred = new EventEmitter<string>();

  fullName = '';
  email = '';
  password = '';

  actionLoading = false;

  constructor(private api: CyberGuardApiService) {}

  createStaff(): void {
    if (this.actionLoading) {
      return;
    }

    const fullName = this.fullName.trim();
    const email = this.email.trim().toLowerCase();
    const password = this.password;

    if (!fullName || !email || !password) {
      this.errorOccurred.emit(
        'Please complete all fields before creating the account.'
      );
      return;
    }

    if (password.length < 6 || password.length > 128) {
      this.errorOccurred.emit(
        'The password must contain between 6 and 128 characters.'
      );
      return;
    }

    this.actionLoading = true;

    this.api.createStaff({
      fullName,
      email,
      password
    }).subscribe({
      next: response => {
        this.actionLoading = false;

        this.fullName = '';
        this.email = '';
        this.password = '';

        this.successOccurred.emit(
          response.message || 'Staff account created successfully.'
        );
      },
      error: error => {
        this.actionLoading = false;
        this.errorOccurred.emit(this.getErrorMessage(error));
      }
    });
  }

  private getErrorMessage(error: any): string {
    if (error?.status === 0) {
      return 'Unable to connect to the backend. Make sure the TrustConnect server is running on port 3000.';
    }

    if (error?.status === 401) {
      return 'Your session has expired. Please sign in again.';
    }

    if (error?.status === 403) {
      return 'Only administrators can create staff accounts.';
    }

    return error?.error?.message ||
      'Unable to create the staff account.';
  }
}
