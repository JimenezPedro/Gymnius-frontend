import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { AuthResponse } from '../models/gymnius.models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private platformId = inject(PLATFORM_ID);
  private readonly API_URL = 'http://localhost:8082/api/v1/auth';

  currentUser = signal<AuthResponse | null>(this.loadStoredUser());

  private get isBrowser(): boolean {
    return isPlatformBrowser(this.platformId);
  }

  private loadStoredUser(): AuthResponse | null {
    if (!this.isBrowser) return null;
    const raw = localStorage.getItem('gymnius_user');
    return raw ? JSON.parse(raw) : null;
  }

  register(data: { username: string; email: string; password: string; role: string }) {
    return this.http
      .post<AuthResponse>(`${this.API_URL}/register`, data)
      .pipe(tap((res) => this.saveSession(res)));
  }

  login(data: { email: string; password: string }) {
    return this.http
      .post<AuthResponse>(`${this.API_URL}/login`, data)
      .pipe(tap((res) => this.saveSession(res)));
  }

  private saveSession(res: AuthResponse) {
    if (this.isBrowser) {
      localStorage.setItem('gymnius_token', res.token);
      localStorage.setItem('gymnius_user', JSON.stringify(res));
    }
    this.currentUser.set(res);
  }

  getToken(): string | null {
    if (!this.isBrowser) return null;
    return localStorage.getItem('gymnius_token');
  }

  logout() {
    if (this.isBrowser) {
      localStorage.removeItem('gymnius_token');
      localStorage.removeItem('gymnius_user');
    }
    this.currentUser.set(null);
    this.router.navigate(['/login']);
  }
}
