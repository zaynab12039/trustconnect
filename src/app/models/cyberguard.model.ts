
export interface RfidCard {
  _id: string;
  uid: string;
  ownerName: string;
  status: 'ACTIVE' | 'BLOCKED';
  createdAt: string;
}

export interface PendingRfidScan {
  _id: string;
  uid: string;
  deviceId: string;
  location: string;
  scanCount: number;
  firstSeen: string;
  lastSeen: string;
  createdAt: string;
  updatedAt: string;
}

export interface AccessLog {
  _id: string;
  uid: string;
  ownerName: string;
  deviceId: string;
  location: string;
  access: 'GRANTED' | 'DENIED';
  reason: string;
  createdAt: string;
}

export interface SecurityAlert {
  _id: string;
  uid: string;
  ownerName: string;
  deviceId: string;
  location: string;
  reason: string;
  priority: 'HIGH';
  status: 'UNRESOLVED' | 'RESOLVED';
  createdAt: string;
}

export interface Device {
  _id: string;
  deviceId: string;
  location: string;
  wifiStatus: 'CONNECTED' | 'DISCONNECTED';
  readerStatus: 'CONNECTED' | 'DISCONNECTED';
  lastSeen: string | null;
  status: 'ONLINE' | 'OFFLINE';
}

export interface ApiResult<T> {
  success: boolean;
  message?: string;
  count?: number;
  data: T;
}

export interface ApiMessage {
  success: boolean;
  message: string;
}

export interface RegisterCardRequest {
  uid: string;
  ownerName: string;
}

export interface RegisterDeviceRequest {
  deviceId: string;
  location: string;
}

export interface CreateStaffRequest {
  fullName: string;
  email: string;
  password: string;
}
