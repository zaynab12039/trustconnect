
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { CyberGuardApiService } from '../../services/cyberguard-api.service';
import { Device } from '../../models/cyberguard.model';

@Component({
  selector: 'app-device-monitoring',
  standalone: true,
  imports: [FormsModule, DatePipe],
  templateUrl: './device-monitoring.html',
  styleUrl: './device-monitoring.css'
})
export class DeviceMonitoringComponent implements OnInit {

  @Input() isAdmin = false;

  @Output() errorOccurred = new EventEmitter<string>();
  @Output() successOccurred = new EventEmitter<string>();

  devices: Device[] = [];

  newDeviceId = '';
  newDeviceLocation = '';

  deviceSearchText = '';
  deviceStatusFilter = 'All';

  actionLoading = false;

  constructor(private api: CyberGuardApiService) {}

  ngOnInit(): void {
    this.loadDevices();
  }

  loadDevices(): void {
    this.api.getDevices().subscribe({
      next: response => {
        this.devices = response.data || [];
      },
      error: error => {
        this.errorOccurred.emit(this.getErrorMessage(error));
      }
    });
  }

  registerDevice(): void {
    if (!this.isAdmin || this.actionLoading) {
      return;
    }

    const deviceId = this.newDeviceId.trim();
    const location = this.newDeviceLocation.trim();

    if (!deviceId || !location) {
      this.errorOccurred.emit(
        'Please enter both the device ID and its location.'
      );
      return;
    }

    this.actionLoading = true;

    this.api.registerDevice({ deviceId, location }).subscribe({
      next: response => {
        this.actionLoading = false;

        this.newDeviceId = '';
        this.newDeviceLocation = '';

        this.successOccurred.emit(
          response.message || 'Device registered successfully.'
        );

        this.loadDevices();
      },
      error: error => {
        this.actionLoading = false;
        this.errorOccurred.emit(this.getErrorMessage(error));
      }
    });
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

  get filteredDevices(): Device[] {
    const search = this.deviceSearchText.trim().toLowerCase();

    return this.devices.filter(device => {
      const matchesSearch =
        device.deviceId.toLowerCase().includes(search) ||
        device.location.toLowerCase().includes(search);

      const matchesStatus =
        this.deviceStatusFilter === 'All' ||
        device.status === this.deviceStatusFilter;

      return matchesSearch && matchesStatus;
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
      return 'You do not have permission to manage devices.';
    }

    return error?.error?.message ||
      'Unable to load or register devices.';
  }
}
