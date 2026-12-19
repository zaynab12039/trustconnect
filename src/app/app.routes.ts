
import { Routes } from '@angular/router';

import { authGuard } from './guards/auth.guard';
import { adminGuard } from './guards/admin.guard';

import { LoginPageComponent } from './layouts/login-page';
import { DashboardLayoutComponent } from './layouts/dashboard-layout';

import { DashboardComponent } from './components/dashboard/dashboard';
import { RfidCardsComponent } from './components/rfid-cards/rfid-cards';
import { AccessLogsComponent } from './components/access-logs/access-logs';
import { SecurityAlertsComponent } from './components/security-alerts/security-alerts';
import { DeviceMonitoringComponent } from './components/device-monitoring/device-monitoring';
import { UserManagementComponent } from './components/user-management/user-management';

export const routes: Routes = [
  {
    path: 'login',
    component: LoginPageComponent
  },
  {
    path: '',
    component: DashboardLayoutComponent,
    canActivate: [authGuard],
    children: [
      {
        path: 'dashboard',
        component: DashboardComponent
      },
      {
        path: 'rfid-cards',
        component: RfidCardsComponent
      },
      {
        path: 'access-logs',
        component: AccessLogsComponent
      },
      {
        path: 'security-alerts',
        component: SecurityAlertsComponent
      },
      {
        path: 'devices',
        component: DeviceMonitoringComponent
      },
      {
        path: 'user-management',
        component: UserManagementComponent,
        canActivate: [adminGuard]
      },
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      }
    ]
  },
  {
    path: '**',
    redirectTo: ''
  }
];
