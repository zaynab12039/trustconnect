import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { DatePipe } from '@angular/common';

import { CyberGuardApiService } from '../../services/cyberguard-api.service';
import {
  RfidCard,
  AccessLog,
  SecurityAlert,
  Device
} from '../../models/cyberguard.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [DatePipe],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class DashboardComponent implements OnInit {
  @Output() errorOccurred = new EventEmitter<string>();

  cards: RfidCard[] = [];
  accessLogs: AccessLog[] = [];
  alerts: SecurityAlert[] = [];
  devices: Device[] = [];

  loading = false;

  constructor(private api: CyberGuardApiService) {}

  ngOnInit(): void {
    this.loadDashboardData();
  }

  loadDashboardData(): void {
    this.loading = true;

    let completedRequests = 0;

    const finishRequest = (): void => {
      completedRequests++;

      if (completedRequests === 4) {
        this.loading = false;
      }
    };

    this.api.getCards().subscribe({
      next: response => {
        this.cards = response.data || [];
        finishRequest();
      },
      error: error => {
        
        this.handleError(error);
        finishRequest();
      }
    });

    this.api.getAccessLogs().subscribe({
      next: response => {
        this.accessLogs = response.data || [];
        finishRequest();
      },
      error: error => {
      
        this.handleError(error);
        finishRequest();
      }
    });

    this.api.getAlerts().subscribe({
      next: response => {
        this.alerts = response.data || [];
        finishRequest();
      },
      error: error => {
        
        this.handleError(error);
        finishRequest();
      }
    });

    this.api.getDevices().subscribe({
      next: response => {
        this.devices = response.data || [];
        finishRequest();
      },
      error: error => {
        this.handleError(error);
        finishRequest();
      }
    });
  }

  private handleError(error: any): void {
    if (error?.status === 0) {
      this.errorOccurred.emit(
        'Unable to connect to the backend. Make sure the TrustConnect server is running on port 3000.'
      );
    } else if (error?.status === 401) {
      this.errorOccurred.emit(
        'Your session has expired. Please sign in again.'
      );
    } else if (error?.status === 403) {
      this.errorOccurred.emit(
        'You do not have permission to access some dashboard information.'
      );
    } else {
      this.errorOccurred.emit(
        error?.error?.message || 'Unable to load dashboard information.'
      );
    }
  }

  get totalCards(): number {
    return this.cards.length;
  }

  get activeCards(): number {
    return this.cards.filter(card => card.status === 'ACTIVE').length;
  }

  get blockedCards(): number {
    return this.cards.filter(card => card.status === 'BLOCKED').length;
  }

  get totalAccessLogs(): number {
    return this.accessLogs.length;
  }

  get grantedAccess(): number {
    return this.accessLogs.filter(log => log.access === 'GRANTED').length;
  }

  get deniedAccess(): number {
    return this.accessLogs.filter(log => log.access === 'DENIED').length;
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

  get totalDevices(): number {
    return this.devices.length;
  }

  get onlineDevices(): number {
    return this.devices.filter(
      device => device.status === 'ONLINE'
    ).length;
  }

  get offlineDevices(): number {
    return this.devices.filter(
      device => device.status === 'OFFLINE'
    ).length;
  }

  get recentLogs(): AccessLog[] {
    return [...this.accessLogs]
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() -
          new Date(a.createdAt).getTime()
      )
      .slice(0, 5);
  }

  get recentAlerts(): SecurityAlert[] {
    return [...this.alerts]
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() -
          new Date(a.createdAt).getTime()
      )
      .slice(0, 5);
  }
}
