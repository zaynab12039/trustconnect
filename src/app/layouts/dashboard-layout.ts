
import {
  Component,
  OnInit,
  OnDestroy,
  ViewChild
} from '@angular/core';

import { RouterOutlet, Router } from '@angular/router';
import { Subscription } from 'rxjs';

import { AuthService } from '../services/auth.service';
import { CyberGuardApiService } from '../services/cyberguard-api.service';
import { AuthUser } from '../models/auth.model';

import { SidebarComponent } from '../components/sidebar/sidebar';
import { TopbarComponent } from '../components/topbar/topbar';
import { DashboardComponent } from '../components/dashboard/dashboard';
import { RfidCardsComponent } from '../components/rfid-cards/rfid-cards';
import { AccessLogsComponent } from '../components/access-logs/access-logs';
import { SecurityAlertsComponent } from '../components/security-alerts/security-alerts';
import { DeviceMonitoringComponent } from '../components/device-monitoring/device-monitoring';

@Component({
  selector: 'app-dashboard-layout',
  standalone: true,
  imports: [
    RouterOutlet,
    SidebarComponent,
    TopbarComponent
  ],
  templateUrl: './dashboard-layout.html',
  styleUrl: './dashboard-layout.css'
})
export class DashboardLayoutComponent implements OnInit, OnDestroy {

  projectName = 'TrustConnect';
  activeSection = 'Dashboard';
  currentUser: AuthUser | null = null;
  loading = false;
  actionLoading = false;
  errorMessage = '';
  successMessage = '';
  unresolvedAlerts = 0;

  private authSubscription?: Subscription;

  @ViewChild(DashboardComponent) dashboardComponent?: DashboardComponent;
  @ViewChild(RfidCardsComponent) rfidCardsComponent?: RfidCardsComponent;
  @ViewChild(AccessLogsComponent) accessLogsComponent?: AccessLogsComponent;
  @ViewChild(SecurityAlertsComponent) securityAlertsComponent?: SecurityAlertsComponent;
  @ViewChild(DeviceMonitoringComponent) deviceMonitoringComponent?: DeviceMonitoringComponent;

  constructor(
    private authService: AuthService,
    private api: CyberGuardApiService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.authSubscription = this.authService.currentUser$.subscribe(user => {
      this.currentUser = user && this.authService.getToken() ? user : null;

      if (this.currentUser) {
        this.updateAlertCount();
      } else {
        this.unresolvedAlerts = 0;
      }

      this.updateActiveSection();
    });

    this.router.events.subscribe(() => this.updateActiveSection());
  }

  ngOnDestroy(): void {
    this.authSubscription?.unsubscribe();
  }

  get isAdmin(): boolean {
    return this.currentUser?.role === 'ADMIN';
  }

  private updateActiveSection(): void {
    const path = this.router.url.split('?')[0];

    const sections: Record<string, string> = {
      '/dashboard': 'Dashboard',
      '/rfid-cards': 'RFID Cards',
      '/access-logs': 'Access Logs',
      '/security-alerts': 'Security Alerts',
      '/devices': 'Devices',
      '/user-management': 'User Management'
    };

    this.activeSection = sections[path] || 'Dashboard';
  }

  setSection(section: string): void {
    const routes: Record<string, string> = {
      'Dashboard': '/dashboard',
      'RFID Cards': '/rfid-cards',
      'Access Logs': '/access-logs',
      'Security Alerts': '/security-alerts',
      'Devices': '/devices',
      'User Management': '/user-management'
    };

    const path = routes[section];

    if (!path || (section === 'User Management' && !this.isAdmin)) {
      return;
    }

    this.errorMessage = '';
    this.successMessage = '';
    this.router.navigateByUrl(path);
  }

  logout(): void {
    if (this.actionLoading) return;

    this.actionLoading = true;
    this.authService.logout().subscribe({
      next: () => {
        this.actionLoading = false;
        this.router.navigateByUrl('/login');
      },
      error: () => {
        this.authService.clearSession();
        this.actionLoading = false;
        this.router.navigateByUrl('/login');
      }
    });
  }

  refreshData(): void {
    this.errorMessage = '';
    this.successMessage = '';
    this.loading = true;

    switch (this.activeSection) {
      case 'Dashboard': this.dashboardComponent?.loadDashboardData(); break;
      case 'RFID Cards': this.rfidCardsComponent?.loadCards(); break;
      case 'Access Logs': this.accessLogsComponent?.loadAccessLogs(); break;
      case 'Security Alerts': this.securityAlertsComponent?.loadAlerts(); break;
      case 'Devices': this.deviceMonitoringComponent?.loadDevices(); break;
    }

    setTimeout(() => this.loading = false, 700);
  }

  handleError(message: string): void {
    this.errorMessage = message;
    this.successMessage = '';

    if (message.toLowerCase().includes('session has expired')) {
      this.authService.clearSession();
      this.router.navigateByUrl('/login');
    }
  }

  handleSuccess(message: string): void {
    this.successMessage = message;
    this.errorMessage = '';
    this.updateAlertCount();
  }

  dismissMessages(): void {
    this.errorMessage = '';
    this.successMessage = '';
  }

  private updateAlertCount(): void {
    if (!this.currentUser) {
      this.unresolvedAlerts = 0;
      return;
    }

    this.api.getAlerts().subscribe({
      next: response => {
        const alerts = response.data || [];
        this.unresolvedAlerts = alerts.filter(
          alert => alert.status === 'UNRESOLVED'
        ).length;
      },
      error: error => {
        if (error?.status === 401) {
          this.authService.clearSession();
        }
      }
    });
  }
}
