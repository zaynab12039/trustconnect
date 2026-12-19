import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { CyberGuardApiService } from '../../services/cyberguard-api.service';
import { AccessLog } from '../../models/cyberguard.model';

@Component({
  selector: 'app-access-logs',
  standalone: true,
  imports: [FormsModule, DatePipe],
  templateUrl: './access-logs.html',
  styleUrl: './access-logs.css'
})
export class AccessLogsComponent implements OnInit {

  @Output() errorOccurred = new EventEmitter<string>();

  accessLogs: AccessLog[] = [];

  logSearchText = '';
  logAccessFilter = 'All';

  constructor(private api: CyberGuardApiService) {}

  ngOnInit(): void {
    this.loadAccessLogs();
  }

  loadAccessLogs(): void {
    this.api.getAccessLogs().subscribe({
      next: response => {
        this.accessLogs = response.data || [];
      },
      error: error => {
        this.errorOccurred.emit(this.getErrorMessage(error));
      }
    });
  }

  get totalLogs(): number {
    return this.accessLogs.length;
  }

  get grantedAccess(): number {
    return this.accessLogs.filter(
      log => log.access === 'GRANTED'
    ).length;
  }

  get deniedAccess(): number {
    return this.accessLogs.filter(
      log => log.access === 'DENIED'
    ).length;
  }

  get filteredAccessLogs(): AccessLog[] {
    const search = this.logSearchText.trim().toLowerCase();

    return [...this.accessLogs]
      .filter(log => {
        const matchesSearch =
          log.uid.toLowerCase().includes(search) ||
          log.ownerName.toLowerCase().includes(search) ||
          log.deviceId.toLowerCase().includes(search) ||
          log.location.toLowerCase().includes(search) ||
          log.reason.toLowerCase().includes(search);

        const matchesAccess =
          this.logAccessFilter === 'All' ||
          log.access === this.logAccessFilter;

        return matchesSearch && matchesAccess;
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
      return 'You do not have permission to view access logs.';
    }

    return error?.error?.message ||
      'Unable to load access logs.';
  }
}
