import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { Role } from '../../core/models/gymnius.models';

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="auth-wrapper">
      <div class="card auth-card">
        <div class="brand">
          <h1>GYMNIUS</h1>
          <p>Tu progreso, tus marcas y tu entrenamiento bajo control</p>
        </div>

        <div class="tabs">
          <button [class.active]="isLogin()" (click)="isLogin.set(true)">Iniciar Sesión</button>
          <button [class.active]="!isLogin()" (click)="isLogin.set(false)">Crear Cuenta</button>
        </div>

        <form (ngSubmit)="onSubmit()">
          <div class="form-group" *ngIf="!isLogin()">
            <label>Nombre de usuario</label>
            <input
              class="form-control"
              [(ngModel)]="username"
              name="username"
              required
              placeholder="ej. pedro_fit"
            />
          </div>

          <div class="form-group">
            <label>Correo electrónico</label>
            <input
              class="form-control"
              type="email"
              [(ngModel)]="email"
              name="email"
              required
              placeholder="tu@email.com"
            />
          </div>

          <div class="form-group">
            <label>Contraseña</label>
            <input
              class="form-control"
              type="password"
              [(ngModel)]="password"
              name="password"
              required
              placeholder="Mínimo 6 caracteres"
            />
          </div>

          <div class="form-group" *ngIf="!isLogin()">
            <label>Tipo de perfil</label>
            <select class="form-control" [(ngModel)]="role" name="role">
              <option value="USER">Atleta (Gestiono mis rutinas y marcas)</option>
              <option value="TRAINER">Entrenador (Gestiono asesorados y sus rutinas)</option>
            </select>
          </div>

          <p class="error-msg" *ngIf="error()">{{ error() }}</p>

          <button type="submit" class="btn btn-primary full-width" [disabled]="loading()">
            {{ loading() ? 'Procesando...' : isLogin() ? 'Entrar a Gymnius' : 'Registrarme' }}
          </button>
        </form>
      </div>
    </div>
  `,
  styles: [
    `
      .auth-wrapper {
        min-height: 100vh;
        display: flex;
        align-items: center;
        justify-content: center;
        background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%);
        padding: 1rem;
      }
      .auth-card {
        width: 100%;
        max-width: 420px;
      }
      .brand {
        text-align: center;
        margin-bottom: 1.5rem;
      }
      .brand h1 {
        color: var(--primary);
        font-size: 2rem;
        letter-spacing: 1px;
      }
      .brand p {
        color: var(--text-muted);
        font-size: 0.9rem;
        margin-top: 0.25rem;
      }
      .tabs {
        display: flex;
        gap: 0.5rem;
        margin-bottom: 1.25rem;
        background: #f1f5f9;
        padding: 0.25rem;
        border-radius: 8px;
      }
      .tabs button {
        flex: 1;
        padding: 0.5rem;
        border: none;
        background: transparent;
        border-radius: 6px;
        font-weight: 600;
        cursor: pointer;
        color: var(--text-muted);
      }
      .tabs button.active {
        background: #fff;
        color: var(--primary);
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
      }
      .full-width {
        width: 100%;
        margin-top: 0.5rem;
      }
      .error-msg {
        color: var(--danger);
        font-size: 0.85rem;
        margin-bottom: 0.75rem;
      }
    `,
  ],
})
export class AuthComponent {
  private auth = inject(AuthService);
  private router = inject(Router);

  isLogin = signal(true);
  loading = signal(false);
  error = signal('');

  username = '';
  email = '';
  password = '';
  role: Role = 'USER';

  onSubmit() {
    this.loading.set(true);
    this.error.set('');

    const obs$ = this.isLogin()
      ? this.auth.login({ email: this.email, password: this.password })
      : this.auth.register({
          username: this.username,
          email: this.email,
          password: this.password,
          role: this.role,
        });

    obs$.subscribe({
      next: (res) => {
        this.loading.set(false);
        this.router.navigate([res.role === 'TRAINER' ? '/trainer' : '/workouts']);
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err.error?.message || 'Error de autenticación. Revisa tus datos.');
      },
    });
  }
}
