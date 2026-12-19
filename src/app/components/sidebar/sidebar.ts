
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { AuthUser } from '../../models/auth.model';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css'
})
export class SidebarComponent {
  @Input() currentUser: AuthUser | null = null;
  @Input() activeSection = 'Dashboard';
  @Input() unresolvedAlerts = 0;
  @Input() actionLoading = false;

  @Output() sectionSelected = new EventEmitter<string>();
  @Output() logoutRequested = new EventEmitter<void>();

  get isAdmin(): boolean {
    return this.currentUser?.role === 'ADMIN';
  }

  get userInitial(): string {
    return this.currentUser?.fullName?.charAt(0).toUpperCase() || 'U';
  }

  selectSection(section: string): void {
    this.sectionSelected.emit(section);
  }

  logout(): void {
    this.logoutRequested.emit();
  }
}
