import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { GymApiService } from '../../core/services/gym-api.service';
import {
  ClientSummary,
  Exercise,
  Routine,
  RoutineExercise,
  UserProfile,
} from '../../core/models/gymnius.models';

@Component({
  selector: 'app-trainer-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container">
      <h2>Panel de Entrenador — Mis Asesorados</h2>

      <!-- AÑADIR ASESORADO -->
      <div class="card add-box">
        <input
          class="form-control"
          [(ngModel)]="newClientIdentifier"
          placeholder="Email o username del atleta a vincular..."
        />
        <button class="btn btn-primary" (click)="linkClient()">+ Vincular Asesorado</button>
      </div>

      <div class="trainer-layout">
        <!-- LISTA DE CLIENTES -->
        <div class="card">
          <h3>Asesorados Activos ({{ clients().length }})</h3>
          <div
            class="client-item"
            *ngFor="let c of clients()"
            [class.selected]="selectedClient()?.clientId === c.clientId"
            (click)="selectClient(c)"
          >
            <strong>{{ c.username }}</strong>
            <span>{{ c.email }}</span>
          </div>
        </div>

        <!-- DETALLE DEL ASESORADO SELECCIONADO -->
        <div *ngIf="selectedClient()">
          <div class="card" *ngIf="clientProfile()">
            <h3>Perfil de {{ selectedClient()?.username }}</h3>
            <p>
              <strong>Peso:</strong> {{ clientProfile()?.weightKg || '--' }} kg |
              <strong>Altura:</strong> {{ clientProfile()?.heightCm || '--' }} cm |
              <strong>% Grasa:</strong> {{ clientProfile()?.bodyFatPercentage || '--' }}% |
              <strong>IMC:</strong> {{ clientProfile()?.bmi || '--' }}
            </p>
            <p class="measures">
              Pecho: {{ clientProfile()?.chestCm || '-' }}cm · Cintura:
              {{ clientProfile()?.waistCm || '-' }}cm · Bíceps:
              {{ clientProfile()?.bicepsCm || '-' }}cm · Muslo:
              {{ clientProfile()?.thighCm || '-' }}cm
            </p>
          </div>

          <!-- ASIGNAR RUTINA AL ASESORADO -->
          <div class="card">
            <div class="row-between">
              <h3>Rutinas de {{ selectedClient()?.username }}</h3>
              <button class="btn btn-primary" (click)="showAssignForm.set(!showAssignForm())">
                {{ showAssignForm() ? 'Cerrar' : '+ Asignar Rutina' }}
              </button>
            </div>

            <div *ngIf="showAssignForm()" class="assign-box">
              <div class="form-group">
                <label>Nombre de la rutina</label>
                <input
                  class="form-control"
                  [(ngModel)]="routineName"
                  placeholder="Ej. Hipertrofia Semana 1-4"
                />
              </div>
              <div class="builder-row" *ngFor="let item of draftExercises; let i = index">
                <select class="form-control" [(ngModel)]="item.exerciseId">
                  <option *ngFor="let ex of catalog()" [ngValue]="ex.id">{{ ex.name }}</option>
                </select>
                <input class="form-control" [(ngModel)]="item.dayLabel" placeholder="Día" />
                <input
                  class="form-control"
                  type="number"
                  [(ngModel)]="item.targetSets"
                  placeholder="Series"
                />
                <input class="form-control" [(ngModel)]="item.targetReps" placeholder="Reps" />
              </div>
              <button class="btn btn-secondary" (click)="addExercise()">+ Ejercicio</button>
              <button class="btn btn-primary" style="margin-left:0.5rem" (click)="assignRoutine()">
                Enviar Rutina
              </button>
            </div>

            <div class="routine-mini" *ngFor="let r of clientRoutines()">
              <h4>{{ r.name }}</h4>
              <ul>
                <li *ngFor="let ex of r.exercises">
                  {{ ex.dayLabel }} - {{ ex.exerciseName }} ({{ ex.targetSets }}x{{
                    ex.targetReps
                  }})
                </li>
              </ul>
              <div class="comment-form">
                <input
                  class="form-control"
                  [(ngModel)]="feedback[r.id]"
                  placeholder="Escribir feedback como entrenador..."
                />
                <button class="btn btn-secondary" (click)="sendFeedback(r.id)">Comentar</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .add-box {
        display: flex;
        gap: 0.75rem;
        margin-top: 1rem;
      }
      .trainer-layout {
        display: grid;
        grid-template-columns: 300px 1fr;
        gap: 1.25rem;
        align-items: start;
      }
      .client-item {
        padding: 0.75rem;
        border-radius: 8px;
        border: 1px solid #e2e8f0;
        margin-top: 0.6rem;
        cursor: pointer;
      }
      .client-item.selected {
        background: #eff6ff;
        border-color: var(--primary);
      }
      .client-item span {
        display: block;
        font-size: 0.85rem;
        color: var(--text-muted);
      }
      .measures {
        color: var(--text-muted);
        font-size: 0.9rem;
        margin-top: 0.4rem;
      }
      .row-between {
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
      .assign-box {
        background: #f8fafc;
        padding: 1rem;
        border-radius: 8px;
        margin: 1rem 0;
      }
      .builder-row {
        display: grid;
        grid-template-columns: 2fr 1fr 70px 90px;
        gap: 0.4rem;
        margin-bottom: 0.5rem;
      }
      .routine-mini {
        border-top: 1px solid #e2e8f0;
        padding-top: 0.85rem;
        margin-top: 0.85rem;
      }
      .comment-form {
        display: flex;
        gap: 0.5rem;
        margin-top: 0.6rem;
      }
    `,
  ],
})
export class TrainerDashboardComponent implements OnInit {
  private api = inject(GymApiService);

  clients = signal<ClientSummary[]>([]);
  selectedClient = signal<ClientSummary | null>(null);
  clientProfile = signal<UserProfile | null>(null);
  clientRoutines = signal<Routine[]>([]);
  catalog = signal<Exercise[]>([]);

  newClientIdentifier = '';
  showAssignForm = signal(false);
  routineName = '';
  draftExercises: RoutineExercise[] = [];
  feedback: Record<number, string> = {};

  ngOnInit() {
    this.api.getMyClients().subscribe((res) => this.clients.set(res));
    this.api.getExercises().subscribe((res) => this.catalog.set(res));
  }

  linkClient() {
    if (!this.newClientIdentifier.trim()) return;
    this.api.addClient(this.newClientIdentifier).subscribe(() => {
      this.newClientIdentifier = '';
      this.api.getMyClients().subscribe((res) => this.clients.set(res));
    });
  }

  selectClient(client: ClientSummary) {
    this.selectedClient.set(client);
    this.api.getClientProfile(client.clientId).subscribe((p) => this.clientProfile.set(p));
    this.api.getRoutines(client.clientId).subscribe((r) => this.clientRoutines.set(r));
  }

  addExercise() {
    const id = this.catalog()[0]?.id || 1;
    this.draftExercises.push({
      exerciseId: id,
      dayLabel: 'Día 1',
      targetSets: 3,
      targetReps: '10',
    });
  }

  assignRoutine() {
    const client = this.selectedClient();
    if (!client || !this.routineName.trim()) return;
    this.api
      .createRoutine({ name: this.routineName, exercises: this.draftExercises }, client.clientId)
      .subscribe(() => {
        this.showAssignForm.set(false);
        this.routineName = '';
        this.draftExercises = [];
        this.selectClient(client);
      });
  }

  sendFeedback(routineId: number) {
    const text = this.feedback[routineId]?.trim();
    const client = this.selectedClient();
    if (!text || !client) return;
    this.api.addRoutineComment(routineId, text).subscribe(() => {
      this.feedback[routineId] = '';
      this.selectClient(client);
    });
  }
}
