
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LoginRequest } from '../../models/auth.model';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class LoginComponent {
  @Input() loginLoading = false;
  @Input() errorMessage = '';

  @Output() loginRequested = new EventEmitter<LoginRequest>();

  loginEmail = '';
  loginPassword = '';

  submitLogin(): void {
    this.loginRequested.emit({
      email: this.loginEmail.trim(),
      password: this.loginPassword
    });
  }
}
