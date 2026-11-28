
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';

import { AuthService } from './services/auth.service';
import { CyberGuardApiService } from './services/cyberguard-api.service';

import { AuthUser, LoginRequest } from './models/auth.model';

import {
  RfidCard,
  AccessLog,
  SecurityAlert,
  Device
} from './models/cyberguard.model';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [FormsModule, DatePipe],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {

  projectName = 'CyberGuard';
  activeSection = 'Dashboard';

  currentUser: AuthUser | null = null;
  isLoggedIn = false;

  loading = false;
  loginLoading = false;
  actionLoading = false;

  errorMessage = '';
  successMessage = '';

  // AUTHENTICATION

  loginEmail = '';
  loginPassword = '';

  // RFID CARDS

  cards: RfidCard[] = [];

  newCardUid = '';
  newCardOwner = '';

  cardSearchText = '';
  cardStatusFilter = 'All';

  // ACCESS LOGS

  accessLogs: AccessLog[] = [];

  logSearchText = '';
  logAccessFilter = 'All';

  // SECURITY ALERTS

  alerts: SecurityAlert[] = [];

  alertSearchText = '';
  alertStatusFilter = 'All';

  // DEVICES

  devices: Device[] = [];

  newDeviceId = '';
  newDeviceLocation = '';

  deviceSearchText = '';

  // STAFF MANAGEMENT

  newStaffFullName = '';
  newStaffEmail = '';
  newStaffPassword = '';

  constructor(
    private authService: AuthService,
    private api: CyberGuardApiService,
    private cdr: ChangeDetectorRef
  ) {}

  // CHANGE DETECTION

  private updateView(): void {
    this.cdr.markForCheck();
  }

  // INITIALIZATION

  ngOnInit(): void {
    this.authService.currentUser$.subscribe(user => {

      this.currentUser = user;
      this.isLoggedIn = !!user;

      if (user) {
        this.activeSection = 'Dashboard';
        this.loadAllData();
      } else {
        this.clearDashboardData();
      }

      this.updateView();
    });
  }

  // USER PERMISSIONS

  get isAdmin(): boolean {
    return this.currentUser?.role === 'ADMIN';
  }

  get isStaff(): boolean {
    return this.currentUser?.role === 'STAFF';
  }

  // NAVIGATION

  setSection(section: string): void {
    this.activeSection = section;
    this.errorMessage = '';
    this.successMessage = '';

    this.updateView();
  }

  // AUTHENTICATION

  login(): void {

    this.errorMessage = '';
    this.successMessage = '';

    const credentials: LoginRequest = {
      email: this.loginEmail.trim(),
      password: this.loginPassword
    };

    if (!credentials.email || !credentials.password) {
      this.errorMessage = 'Please enter your email and password.';
      this.updateView();
      return;
    }

    this.loginLoading = true;
    this.updateView();

    this.authService.login(credentials).subscribe({

      next: response => {

        if (response.success && response.data?.token) {

          this.currentUser = response.data.user;
          this.isLoggedIn = true;
          this.loginPassword = '';
          this.activeSection = 'Dashboard';

          // currentUser$ automatically loads dashboard data.

        } else {

          this.errorMessage =
            response.message || 'Login failed.';

        }

        this.loginLoading = false;
        this.updateView();
      },

      error: error => {

        this.errorMessage =
          error.error?.message ||
          'Unable to log in. Please check your credentials.';

        this.loginLoading = false;
        this.updateView();
      }

    });
  }

  logout(): void {

    this.errorMessage = '';
    this.successMessage = '';
    this.actionLoading = true;

    this.authService.logout().subscribe({

      next: () => {

        this.activeSection = 'Dashboard';
        this.loginEmail = '';
        this.loginPassword = '';
        this.actionLoading = false;

        this.updateView();
      },

      error: error => {

        this.errorMessage = this.getErrorMessage(error);
        this.actionLoading = false;

        this.updateView();
      }

    });
  }

  // LOAD DASHBOARD DATA

  loadAllData(): void {

    this.loadCards();
    this.loadAccessLogs();
    this.loadAlerts();
    this.loadDevices();

  }

  refreshData(): void {

    this.errorMessage = '';
    this.successMessage = '';
    this.loading = true;

    this.loadAllData();

    setTimeout(() => {
      this.loading = false;
      this.updateView();
    }, 1000);

  }

  clearDashboardData(): void {

    this.cards = [];
    this.accessLogs = [];
    this.alerts = [];
    this.devices = [];

    this.updateView();
  }

  // DASHBOARD STATISTICS

  get totalCards(): number {
    return this.cards.length;
  }

  get activeCards(): number {
    return this.cards.filter(
      card => card.status === 'ACTIVE'
    ).length;
  }

  get blockedCards(): number {
    return this.cards.filter(
      card => card.status === 'BLOCKED'
    ).length;
  }

  get totalAccessLogs(): number {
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
    return this.accessLogs.slice(0, 5);
  }

  get recentAlerts(): SecurityAlert[] {
    return this.alerts.slice(0, 5);
  }

  // RFID CARD MANAGEMENT

  loadCards(): void {

    this.api.getCards().subscribe({

      next: response => {

        this.cards = response.data || [];
        this.updateView();

      },

      error: error => {

        this.errorMessage = this.getErrorMessage(error);
        this.updateView();

      }

    });
  }

  registerCard(): void {

    if (!this.isAdmin) return;

    const uid = this.newCardUid.trim().toUpperCase();
    const ownerName = this.newCardOwner.trim();

    if (!uid || !ownerName) {
      this.errorMessage =
        'Please enter the card UID and owner name.';
      this.updateView();
      return;
    }

    this.actionLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.api.registerCard({ uid, ownerName }).subscribe({

      next: response => {

        this.successMessage =
          response.message || 'Card registered successfully.';

        this.newCardUid = '';
        this.newCardOwner = '';

        this.loadCards();

        this.actionLoading = false;
        this.updateView();

      },

      error: error => {

        this.errorMessage = this.getErrorMessage(error);
        this.actionLoading = false;

        this.updateView();

      }

    });
  }

  toggleCardStatus(card: RfidCard): void {

    if (!this.isAdmin) return;

    const newStatus =
      card.status === 'ACTIVE' ? 'BLOCKED' : 'ACTIVE';

    this.api.updateCardStatus(card._id, newStatus).subscribe({

      next: response => {

        this.successMessage =
          response.message || 'Card status updated.';

        this.loadCards();
        this.updateView();

      },

      error: error => {

        this.errorMessage = this.getErrorMessage(error);
        this.updateView();

      }

    });
  }

  deleteCard(card: RfidCard): void {

    if (!this.isAdmin) return;

    const confirmed = confirm(
      `Are you sure you want to delete the RFID card ${card.uid}?`
    );

    if (!confirmed) return;

    this.api.deleteCard(card._id).subscribe({

      next: response => {

        this.successMessage =
          response.message || 'Card deleted successfully.';

        this.loadCards();
        this.updateView();

      },

      error: error => {

        this.errorMessage = this.getErrorMessage(error);
        this.updateView();

      }

    });
  }

  get filteredCards(): RfidCard[] {

    const search = this.cardSearchText.toLowerCase().trim();

    return this.cards.filter(card => {

      const matchesSearch =
        card.uid.toLowerCase().includes(search) ||
        card.ownerName.toLowerCase().includes(search);

      const matchesStatus =
        this.cardStatusFilter === 'All' ||
        card.status === this.cardStatusFilter;

      return matchesSearch && matchesStatus;

    });
  }

  // ACCESS LOGS

  loadAccessLogs(): void {

    this.api.getAccessLogs().subscribe({

      next: response => {

        this.accessLogs = response.data || [];
        this.updateView();

      },

      error: error => {

        this.errorMessage = this.getErrorMessage(error);
        this.updateView();

      }

    });
  }

  get filteredAccessLogs(): AccessLog[] {

    const search = this.logSearchText.toLowerCase().trim();

    return this.accessLogs.filter(log => {

      const matchesSearch =
        log.uid.toLowerCase().includes(search) ||
        log.ownerName.toLowerCase().includes(search) ||
        log.deviceId.toLowerCase().includes(search) ||
        log.location.toLowerCase().includes(search);

      const matchesAccess =
        this.logAccessFilter === 'All' ||
        log.access === this.logAccessFilter;

      return matchesSearch && matchesAccess;

    });
  }

  // SECURITY ALERTS

  loadAlerts(): void {

    this.api.getAlerts().subscribe({

      next: response => {

        this.alerts = response.data || [];
        this.updateView();

      },

      error: error => {

        this.errorMessage = this.getErrorMessage(error);
        this.updateView();

      }

    });
  }

  resolveAlert(alert: SecurityAlert): void {

    if (!this.isAdmin || alert.status === 'RESOLVED') return;

    this.api.resolveAlert(alert._id).subscribe({

      next: response => {

        this.successMessage =
          response.message || 'Alert resolved successfully.';

        this.loadAlerts();
        this.updateView();

      },

      error: error => {

        this.errorMessage = this.getErrorMessage(error);
        this.updateView();

      }

    });
  }

  get filteredAlerts(): SecurityAlert[] {

    const search = this.alertSearchText.toLowerCase().trim();

    return this.alerts.filter(alert => {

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

    });
  }

  // DEVICE MONITORING

  loadDevices(): void {

    this.api.getDevices().subscribe({

      next: response => {

        this.devices = response.data || [];
        this.updateView();

      },

      error: error => {

        this.errorMessage = this.getErrorMessage(error);
        this.updateView();

      }

    });
  }

  registerDevice(): void {

    if (!this.isAdmin) return;

    const deviceId = this.newDeviceId.trim();
    const location = this.newDeviceLocation.trim();

    if (!deviceId) {
      this.errorMessage = 'Please enter a device ID.';
      this.updateView();
      return;
    }

    this.actionLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.api.registerDevice({ deviceId, location }).subscribe({

      next: response => {

        this.successMessage =
          response.message || 'Device registered successfully.';

        this.newDeviceId = '';
        this.newDeviceLocation = '';

        this.loadDevices();

        this.actionLoading = false;
        this.updateView();

      },

      error: error => {

        this.errorMessage = this.getErrorMessage(error);
        this.actionLoading = false;

        this.updateView();

      }

    });
  }

  get filteredDevices(): Device[] {

    const search = this.deviceSearchText.toLowerCase().trim();

    return this.devices.filter(device =>
      device.deviceId.toLowerCase().includes(search) ||
      device.location.toLowerCase().includes(search) ||
      device.status.toLowerCase().includes(search)
    );
  }

  // STAFF MANAGEMENT

  createStaff(): void {

    if (!this.isAdmin) return;

    const fullName = this.newStaffFullName.trim();
    const email = this.newStaffEmail.trim();
    const password = this.newStaffPassword;

    if (!fullName || !email || !password) {
      this.errorMessage =
        'Please complete all staff account fields.';
      this.updateView();
      return;
    }

    if (password.length < 6 || password.length > 128) {
      this.errorMessage =
        'Password must contain between 6 and 128 characters.';
      this.updateView();
      return;
    }

    this.actionLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.api.createStaff({ fullName, email, password }).subscribe({

      next: response => {

        this.successMessage =
          response.message || 'Staff account created successfully.';

        this.newStaffFullName = '';
        this.newStaffEmail = '';
        this.newStaffPassword = '';

        this.actionLoading = false;
        this.updateView();

      },

      error: error => {

        this.errorMessage = this.getErrorMessage(error);
        this.actionLoading = false;

        this.updateView();

      }

    });
  }

  // ERROR HANDLING

  private getErrorMessage(error: unknown): string {

    if (error instanceof HttpErrorResponse) {

      if (error.status === 0) {
        return 'Cannot connect to the backend. Make sure the server is running on port 3000.';
      }

      if (error.status === 401) {
        this.authService.clearSession();
        return 'Your session has expired. Please log in again.';
      }

      if (error.status === 403) {
        return 'You do not have permission to perform this action.';
      }

      return error.error?.message ||
        `Request failed with status ${error.status}.`;
    }

    return 'An unexpected error occurred.';
  }

}
