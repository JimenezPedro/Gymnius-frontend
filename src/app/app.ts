import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from './core/services/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <header class="navbar" *ngIf="auth.currentUser() as user">
      <div class="nav-content">
        <div class="nav-left">
          <a routerLink="/workouts" class="logo">
            <span class="logo-icon">G</span>
            <span>GYMNIUS</span>
          </a>

          <nav class="nav-links">
            <a routerLink="/workouts" routerLinkActive="active">Rutinas y Marcas</a>
            <a routerLink="/profile" routerLinkActive="active">Perfil Biométrico</a>
            <a *ngIf="user.role === 'TRAINER'" routerLink="/trainer" routerLinkActive="active">
              Mis Asesorados
            </a>
          </nav>
        </div>

        <div class="nav-user">
          <div class="user-pill">
            <span class="avatar-circle">{{ user.username.charAt(0).toUpperCase() }}</span>
            <div class="user-meta">
              <span class="u-name">{{ user.username }}</span>
              <span class="u-role">{{ user.role === 'TRAINER' ? 'Entrenador' : 'Atleta' }}</span>
            </div>
          </div>
          <button class="btn-logout" (click)="auth.logout()">Cerrar sesión</button>
        </div>
      </div>
    </header>

    <main>
      <router-outlet></router-outlet>
    </main>
  `,
  styles: [
    `
      .navbar {
        background: var(--nav-bg);
        color: #fff;
        border-bottom: 1px solid rgba(255, 255, 255, 0.08);
        position: sticky;
        top: 0;
        z-index: 50;
        backdrop-filter: blur(8px);
      }
      .nav-content {
        max-width: 1200px;
        margin: 0 auto;
        padding: 0.75rem 1.5rem;
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 1rem;
      }
      .nav-left {
        display: flex;
        align-items: center;
        gap: 2rem;
      }
      .logo {
        display: flex;
        align-items: center;
        gap: 0.6rem;
        text-decoration: none;
        color: #fff;
        font-weight: 800;
        font-size: 1.2rem;
        letter-spacing: 0.04em;
      }
      .logo-icon {
        width: 32px;
        height: 32px;
        border-radius: 8px;
        background: linear-gradient(135deg, #3b82f6, #1d4ed8);
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: 900;
        color: #fff;
        box-shadow: 0 2px 8px rgba(59, 130, 246, 0.45);
      }
      .nav-links {
        display: flex;
        gap: 0.4rem;
      }
      .nav-links a {
        color: #94a3b8;
        text-decoration: none;
        font-weight: 500;
        font-size: 0.9rem;
        padding: 0.5rem 0.9rem;
        border-radius: 8px;
        transition: all 0.15s ease;
      }
      .nav-links a:hover {
        color: #fff;
        background: rgba(255, 255, 255, 0.06);
      }
      .nav-links a.active {
        background: rgba(37, 99, 235, 0.22);
        color: #60a5fa;
        font-weight: 600;
      }
      .nav-user {
        display: flex;
        align-items: center;
        gap: 1rem;
      }
      .user-pill {
        display: flex;
        align-items: center;
        gap: 0.6rem;
      }
      .avatar-circle {
        width: 34px;
        height: 34px;
        border-radius: 50%;
        background: #1e293b;
        border: 1px solid #334155;
        color: #60a5fa;
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: 700;
        font-size: 0.9rem;
      }
      .user-meta {
        display: flex;
        flex-direction: column;
        line-height: 1.15;
      }
      .u-name {
        font-size: 0.88rem;
        font-weight: 600;
        color: #f8fafc;
      }
      .u-role {
        font-size: 0.72rem;
        color: #64748b;
      }
      .btn-logout {
        background: rgba(255, 255, 255, 0.07);
        border: 1px solid rgba(255, 255, 255, 0.12);
        color: #cbd5e1;
        padding: 0.45rem 0.85rem;
        border-radius: 8px;
        font-size: 0.82rem;
        font-weight: 500;
        cursor: pointer;
        transition: all 0.15s ease;
      }
      .btn-logout:hover {
        background: rgba(239, 68, 68, 0.18);
        border-color: rgba(239, 68, 68, 0.4);
        color: #fca5a5;
      }
    `,
  ],
})
export class App {
  auth = inject(AuthService);
}
