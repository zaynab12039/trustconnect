
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
  RfidCard,
  PendingRfidScan,
  AccessLog,
  SecurityAlert,
  Device,
  ApiResult,
  ApiMessage,
  RegisterCardRequest,
  RegisterDeviceRequest,
  CreateStaffRequest
} from '../models/cyberguard.model';

import { AuthUser } from '../models/auth.model';

@Injectable({
  providedIn: 'root'
})
export class CyberGuardApiService {

  private readonly apiUrl = 'http://localhost:3000/api';

  constructor(private http: HttpClient) {}

  // RFID CARDS

  getCards(): Observable<ApiResult<RfidCard[]>> {
    return this.http.get<ApiResult<RfidCard[]>>(
      `${this.apiUrl}/cards`
    );
  }

  registerCard(card: RegisterCardRequest): Observable<ApiResult<RfidCard>> {
    return this.http.post<ApiResult<RfidCard>>(
      `${this.apiUrl}/cards`,
      card
    );
  }

  updateCardStatus(
    id: string,
    status: 'ACTIVE' | 'BLOCKED'
  ): Observable<ApiResult<RfidCard>> {
    return this.http.patch<ApiResult<RfidCard>>(
      `${this.apiUrl}/cards/${id}/status`,
      { status }
    );
  }

  deleteCard(id: string): Observable<ApiMessage> {
    return this.http.delete<ApiMessage>(
      `${this.apiUrl}/cards/${id}`
    );
  }

  // PENDING RFID SCANS

  getPendingRfidScans(): Observable<ApiResult<PendingRfidScan[]>> {
    return this.http.get<ApiResult<PendingRfidScan[]>>(
      `${this.apiUrl}/access/pending-scans`
    );
  }

  // ACCESS LOGS

  getAccessLogs(): Observable<ApiResult<AccessLog[]>> {
    return this.http.get<ApiResult<AccessLog[]>>(
      `${this.apiUrl}/access/logs`
    );
  }

  // SECURITY ALERTS

  getAlerts(): Observable<ApiResult<SecurityAlert[]>> {
    return this.http.get<ApiResult<SecurityAlert[]>>(
      `${this.apiUrl}/alerts`
    );
  }

  resolveAlert(id: string): Observable<ApiResult<SecurityAlert>> {
    return this.http.patch<ApiResult<SecurityAlert>>(
      `${this.apiUrl}/alerts/${id}/resolve`,
      {}
    );
  }

  // DEVICES

  getDevices(): Observable<ApiResult<Device[]>> {
    return this.http.get<ApiResult<Device[]>>(
      `${this.apiUrl}/devices`
    );
  }

  registerDevice(device: RegisterDeviceRequest): Observable<ApiResult<Device>> {
    return this.http.post<ApiResult<Device>>(
      `${this.apiUrl}/devices`,
      device
    );
  }

  // STAFF MANAGEMENT

  createStaff(staff: CreateStaffRequest): Observable<ApiResult<AuthUser>> {
    return this.http.post<ApiResult<AuthUser>>(
      `${this.apiUrl}/auth/staff`,
      staff
    );
  }
}
