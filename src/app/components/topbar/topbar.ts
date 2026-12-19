
import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-topbar',
  standalone: true,
  imports: [],
  templateUrl: './topbar.html',
  styleUrl: './topbar.css'
})
export class TopbarComponent {
  @Input() activeSection = 'Dashboard';
  @Input() loading = false;

  @Output() refreshRequested = new EventEmitter<void>();

  refresh(): void {
    this.refreshRequested.emit();
  }
}
