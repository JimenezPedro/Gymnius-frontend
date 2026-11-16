import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { GymApiService } from '../../core/services/gym-api.service';
import { UserProfile } from '../../core/models/gymnius.models';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container" *ngIf="profile()">
      <h2>Mi Perfil Biométrico</h2>

      <div class="metrics-grid">
        <div class="card metric-box">
          <span>IMC Calculado</span>
          <strong>{{ profile()?.bmi || '--' }}</strong>
        </div>
        <div class="card metric-box">
          <span>Metabolismo Basal (TMB)</span>
          <strong>{{ profile()?.bmrKcal ? profile()?.bmrKcal + ' kcal/día' : '--' }}</strong>
        </div>
        <div class="card metric-box">
          <span>% Grasa Corporal</span>
          <strong>{{
            profile()?.bodyFatPercentage ? profile()?.bodyFatPercentage + '%' : '--'
          }}</strong>
        </div>
      </div>

      <div class="card">
        <h3>Actualizar Medidas y Datos Corporales</h3>
        <form (ngSubmit)="saveProfile()" class="profile-form">
          <div class="form-group">
            <label>Altura (cm)</label>
            <input
              class="form-control"
              type="number"
              step="0.1"
              [(ngModel)]="form.heightCm"
              name="heightCm"
            />
          </div>
          <div class="form-group">
            <label>Peso actual (kg)</label>
            <input
              class="form-control"
              type="number"
              step="0.1"
              [(ngModel)]="form.weightKg"
              name="weightKg"
            />
          </div>
          <div class="form-group">
            <label>% Grasa Corporal</label>
            <input
              class="form-control"
              type="number"
              step="0.1"
              [(ngModel)]="form.bodyFatPercentage"
              name="bodyFatPercentage"
            />
          </div>
          <div class="form-group">
            <label>Pecho (cm)</label>
            <input
              class="form-control"
              type="number"
              step="0.1"
              [(ngModel)]="form.chestCm"
              name="chestCm"
            />
          </div>
          <div class="form-group">
            <label>Cintura (cm)</label>
            <input
              class="form-control"
              type="number"
              step="0.1"
              [(ngModel)]="form.waistCm"
              name="waistCm"
            />
          </div>
          <div class="form-group">
            <label>Cadera (cm)</label>
            <input
              class="form-control"
              type="number"
              step="0.1"
              [(ngModel)]="form.hipsCm"
              name="hipsCm"
            />
          </div>
          <div class="form-group">
            <label>Bíceps (cm)</label>
            <input
              class="form-control"
              type="number"
              step="0.1"
              [(ngModel)]="form.bicepsCm"
              name="bicepsCm"
            />
          </div>
          <div class="form-group">
            <label>Muslo (cm)</label>
            <input
              class="form-control"
              type="number"
              step="0.1"
              [(ngModel)]="form.thighCm"
              name="thighCm"
            />
          </div>
          <div class="form-group">
            <label>Fecha de nacimiento</label>
            <input class="form-control" type="date" [(ngModel)]="form.birthDate" name="birthDate" />
          </div>
          <div class="form-group">
            <label>Sexo</label>
            <select class="form-control" [(ngModel)]="form.gender" name="gender">
              <option value="MALE">Hombre</option>
              <option value="FEMALE">Mujer</option>
            </select>
          </div>

          <div class="full-span">
            <button type="submit" class="btn btn-primary">Guardar Cambios</button>
            <span class="saved-msg" *ngIf="saved()">¡Perfil actualizado correctamente!</span>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [
    `
      .metrics-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 1rem;
        margin: 1rem 0;
      }
      .metric-box {
        text-align: center;
        border-top: 4px solid var(--primary);
      }
      .metric-box span {
        display: block;
        color: var(--text-muted);
        font-size: 0.85rem;
      }
      .metric-box strong {
        font-size: 1.6rem;
        color: var(--primary);
        margin-top: 0.35rem;
        display: block;
      }
      .profile-form {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
        gap: 1rem;
        margin-top: 1rem;
      }
      .full-span {
        grid-column: 1 / -1;
        display: flex;
        align-items: center;
        gap: 1rem;
      }
      .saved-msg {
        color: var(--success);
        font-weight: 600;
      }
    `,
  ],
})
export class ProfileComponent implements OnInit {
  private api = inject(GymApiService);

  profile = signal<UserProfile | null>(null);
  saved = signal(false);
  form: Partial<UserProfile> = {};

  ngOnInit() {
    this.api.getMyProfile().subscribe((res) => {
      this.profile.set(res);
      this.form = { ...res };
    });
  }

  saveProfile() {
    this.saved.set(false);
    this.api.updateMyProfile(this.form).subscribe((res) => {
      this.profile.set(res);
      this.saved.set(true);
    });
  }
}
