
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { CyberGuardApiService } from '../../services/cyberguard-api.service';
import { SecurityAlert } from '../../models/cyberguard.model';

@Component({
  selector: 'app-security-alerts',
  standalone: true,
  imports: [FormsModule, DatePipe],
  templateUrl: './security-alerts.html',
  styleUrl: './security-alerts.css'
})
export class SecurityAlertsComponent implements OnInit {

  @Input() isAdmin = false;

  @Output() errorOccurred = new EventEmitter<string>();
  @Output() successOccurred = new EventEmitter<string>();

  alerts: SecurityAlert[] = [];

  alertSearchText = '';
  alertStatusFilter = 'All';

  actionLoading = false;

  constructor(private api: CyberGuardApiService) {}

  ngOnInit(): void {
    this.loadAlerts();
  }

  loadAlerts(): void {
    this.api.getAlerts().subscribe({
      next: response => {
        this.alerts = response.data || [];
      },
      error: error => {
        this.errorOccurred.emit(this.getErrorMessage(error));
      }
    });
  }

  resolveAlert(alert: SecurityAlert): void {
    if (!this.isAdmin || this.actionLoading) {
      return;
    }

    if (alert.status === 'RESOLVED') {
      return;
    }

    this.actionLoading = true;

    this.api.resolveAlert(alert._id).subscribe({
      next: response => {
        this.actionLoading = false;

        this.successOccurred.emit(
          response.message || 'Security alert resolved successfully.'
        );

        this.loadAlerts();
      },
      error: error => {
        this.actionLoading = false;
        this.errorOccurred.emit(this.getErrorMessage(error));
      }
    });
  }

  get totalAlerts(): number {
    return this.alerts.length;
  }

  get unresolvedAlerts(): number {
    return this.alerts.filter(
      alert => alert.status === 'UNRESOLVED'
    ).length;
  }

  get resolvedAlerts(): number {
    return this.alerts.filter(
      alert => alert.status === 'RESOLVED'
    ).length;
  }

  get filteredAlerts(): SecurityAlert[] {
    const search = this.alertSearchText.trim().toLowerCase();

    return [...this.alerts]
      .filter(alert => {
        const matchesSearch =
          alert.uid.toLowerCase().includes(search) ||
          alert.ownerName.toLowerCase().includes(search) ||
          alert.deviceId.toLowerCase().includes(search) ||
          alert.location.toLowerCase().includes(search) ||
          alert.reason.toLowerCase().includes(search);

        const matchesStatus =
          this.alertStatusFilter === 'All' ||
          alert.status === this.alertStatusFilter;

        return matchesSearch && matchesStatus;
      })
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() -
          new Date(a.createdAt).getTime()
      );
  }

  private getErrorMessage(error: any): string {
    if (error?.status === 0) {
      return 'Unable to connect to the backend. Make sure the TrustConnect server is running on port 3000.';
    }

    if (error?.status === 401) {
      return 'Your session has expired. Please sign in again.';
    }

    if (error?.status === 403) {
      return 'You do not have permission to manage security alerts.';
    }

    return error?.error?.message ||
      'Unable to load or update security alerts.';
  }
}
