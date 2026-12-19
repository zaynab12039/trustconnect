import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import {
  BehaviorSubject,
  Observable,
  from,
  map,
  switchMap,
  tap,
  catchError,
  throwError,
  finalize
} from 'rxjs';

import {
  signInWithEmailAndPassword,
  signOut
} from 'firebase/auth';

import { firebaseAuth } from './firebase';

import {
  AuthUser,
  LoginRequest,
  LoginResponse,
  ApiResponse
} from '../models/auth.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private readonly apiUrl = 'http://localhost:3000/api/auth';

  private readonly tokenKey = 'cyberguard_token';
  private readonly userKey = 'cyberguard_user';

  private currentUserSubject = new BehaviorSubject<AuthUser | null>(
    this.loadUser()
  );

  currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient) {}

  login(credentials: LoginRequest): Observable<LoginResponse> {
    return from(
      signInWithEmailAndPassword(
        firebaseAuth,
        credentials.email,
        credentials.password
      )
    ).pipe(
      switchMap(userCredential =>
        from(userCredential.user.getIdToken())
      ),
      switchMap(token => {
        sessionStorage.setItem(this.tokenKey, token);

        return this.http.get<ApiResponse<{ user: AuthUser }>>(
          `${this.apiUrl}/me`
        ).pipe(
          map(response => {
            const user = response.data?.user;

            if (!response.success || !user) {
              throw new Error('Unable to retrieve your user profile.');
            }

            sessionStorage.setItem(
              this.userKey,
              JSON.stringify(user)
            );

            this.currentUserSubject.next(user);

            return {
              success: true,
              message: response.message || 'Login successful.',
              data: {
                token,
                user
              }
            };
          }),
          catchError(error => {
            this.clearSession();
            void signOut(firebaseAuth);
            return throwError(() => error);
          })
        );
      })
    );
  }

  logout(): Observable<void> {
    return from(signOut(firebaseAuth)).pipe(
      finalize(() => this.clearSession())
    );
  }

  getToken(): string | null {
    return sessionStorage.getItem(this.tokenKey);
  }

  getCurrentUser(): AuthUser | null {
    return this.currentUserSubject.value;
  }

  isLoggedIn(): boolean {
    return !!this.getToken() && !!this.getCurrentUser();
  }

  isAdmin(): boolean {
    return this.getCurrentUser()?.role === 'ADMIN';
  }

  isStaff(): boolean {
    return this.getCurrentUser()?.role === 'STAFF';
  }

  clearSession(): void {
    sessionStorage.removeItem(this.tokenKey);
    sessionStorage.removeItem(this.userKey);
    this.currentUserSubject.next(null);
  }

  private loadUser(): AuthUser | null {
    const storedUser = sessionStorage.getItem(this.userKey);

    if (!storedUser) {
      return null;
    }

    try {
      return JSON.parse(storedUser) as AuthUser;
    } catch {
      sessionStorage.removeItem(this.userKey);
      sessionStorage.removeItem(this.tokenKey);
      return null;
    }
  }
}
