import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { GymApiService } from '../../core/services/gym-api.service';
import { Exercise, ExerciseLog, Routine, RoutineExercise } from '../../core/models/gymnius.models';

@Component({
  selector: 'app-workouts',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container">
      <div class="page-header">
        <div class="page-title">
          <h2>Mis Rutinas y Marcas</h2>
          <p>Organiza tus bloques de entrenamiento por días y registra tus levantamientos</p>
        </div>
        <button class="btn btn-primary" (click)="openBuilder()">+ Crear Nueva Rutina</button>
      </div>

      <!-- MODAL / DRAWER CONSTRUCTOR DE RUTINA (SIN LISTA INTERMINABLE) -->
      <div class="modal-backdrop" *ngIf="showCreateModal()">
        <div class="builder-modal">
          <div class="modal-header">
            <div>
              <h3>Constructor de Rutina</h3>
              <p>Filtra el catálogo y asigna ejercicios a cada día de entrenamiento</p>
            </div>
            <button class="btn btn-secondary btn-sm" (click)="showCreateModal.set(false)">
              ✕ Cerrar
            </button>
          </div>

          <div class="builder-top-inputs">
            <div class="form-group" style="margin:0">
              <label>Nombre de la rutina *</label>
              <input
                class="form-control"
                [(ngModel)]="newRoutineName"
                placeholder="Ej. Push / Pull / Legs"
              />
            </div>
            <div class="form-group" style="margin:0">
              <label>Descripción / Objetivo</label>
              <input
                class="form-control"
                [(ngModel)]="newRoutineDesc"
                placeholder="Ej. Bloque de fuerza 6 semanas"
              />
            </div>
          </div>

          <!-- 2 COLUMNAS: CATÁLOGO IZQUIERDA | PLANIFICADOR POR DÍAS DERECHA -->
          <div class="builder-split">
            <!-- COLUMNA 1: CATÁLOGO CON BÚSQUEDA Y FILTROS -->
            <div class="catalog-pane">
              <div class="pane-title">1. Selecciona ejercicios del catálogo</div>
              <input
                class="form-control search-input"
                [ngModel]="searchTerm()"
                (ngModelChange)="searchTerm.set($event)"
                placeholder="Buscar ejercicio (ej. Banca, Sentadilla...)"
              />

              <div class="muscle-chips">
                <button
                  *ngFor="let m of muscleFilters"
                  class="chip"
                  [class.active]="selectedMuscle() === m.code"
                  (click)="selectedMuscle.set(m.code)"
                >
                  {{ m.label }}
                </button>
              </div>

              <div class="catalog-scroll">
                <div class="catalog-item" *ngFor="let ex of filteredCatalog()">
                  <div>
                    <div class="ex-name">{{ ex.name }}</div>
                    <span class="muscle-badge">{{ translateMuscle(ex.muscleGroup) }}</span>
                  </div>
                  <button class="btn btn-primary btn-sm" (click)="addExerciseToActiveDay(ex)">
                    + Añadir
                  </button>
                </div>
                <p class="empty-mini" *ngIf="filteredCatalog().length === 0">
                  No hay ejercicios que coincidan con el filtro.
                </p>
              </div>
            </div>

            <!-- COLUMNA 2: DÍAS DE LA RUTINA EN PESTAÑAS -->
            <div class="plan-pane">
              <div class="pane-title">
                2. Distribución por días ({{ draftExercises().length }} ejercicios)
              </div>

              <div class="day-tabs">
                <button
                  *ngFor="let day of builderDays()"
                  class="day-tab"
                  [class.active]="activeBuilderDay() === day"
                  (click)="activeBuilderDay.set(day)"
                >
                  {{ day }}
                  <span class="count-pill">{{ countForDay(day) }}</span>
                </button>
                <button class="day-tab add-day" (click)="addNewDay()">+ Día</button>
              </div>

              <div class="selected-scroll">
                <div class="empty-day" *ngIf="exercisesForActiveDay().length === 0">
                  <p>
                    No hay ejercicios asignados a <strong>{{ activeBuilderDay() }}</strong>.
                  </p>
                  <span>Haz clic en "+ Añadir" en el catálogo de la izquierda.</span>
                </div>

                <div class="selected-card" *ngFor="let item of exercisesForActiveDay()">
                  <div class="sel-header">
                    <strong>{{ item.exerciseName }}</strong>
                    <button class="btn-ghost-danger btn-sm" (click)="removeDraftItem(item)">
                      Quitar
                    </button>
                  </div>
                  <div class="sel-controls">
                    <div>
                      <label>Series</label>
                      <input
                        class="form-control compact"
                        type="number"
                        min="1"
                        [(ngModel)]="item.targetSets"
                      />
                    </div>
                    <div>
                      <label>Reps</label>
                      <input
                        class="form-control compact"
                        [(ngModel)]="item.targetReps"
                        placeholder="8-12"
                      />
                    </div>
                    <div>
                      <label>Descanso (s)</label>
                      <input
                        class="form-control compact"
                        type="number"
                        step="15"
                        [(ngModel)]="item.restSeconds"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="modal-footer">
            <button class="btn btn-secondary" (click)="showCreateModal.set(false)">Cancelar</button>
            <button
              class="btn btn-primary"
              [disabled]="!newRoutineName.trim() || draftExercises().length === 0"
              (click)="saveRoutine()"
            >
              Guardar Rutina ({{ draftExercises().length }} ejercicios)
            </button>
          </div>
        </div>
      </div>

      <!-- LISTADO DE RUTINAS DEL USUARIO -->
      <div *ngIf="routines().length === 0" class="card empty-hero">
        <h3>Todavía no tienes rutinas configuradas</h3>
        <p>
          Crea tu primera rutina personalizada dividida por días y empieza a registrar tus marcas.
        </p>
        <button class="btn btn-primary" style="margin-top:1rem" (click)="openBuilder()">
          + Crear mi primera rutina
        </button>
      </div>

      <div class="card routine-card" *ngFor="let r of routines()">
        <div class="routine-top">
          <div>
            <div class="title-line">
              <h3>{{ r.name }}</h3>
              <span class="creator-tag">Por {{ r.createdByUsername }}</span>
            </div>
            <p class="routine-desc" *ngIf="r.description">{{ r.description }}</p>
          </div>
          <button class="btn btn-ghost-danger btn-sm" (click)="deleteRoutine(r.id)">
            Eliminar rutina
          </button>
        </div>

        <!-- PESTAÑAS DE DÍAS DENTRO DE LA RUTINA -->
        <div class="day-tabs" *ngIf="getRoutineDays(r).length > 1">
          <button
            *ngFor="let d of getRoutineDays(r)"
            class="day-tab"
            [class.active]="getSelectedViewDay(r) === d"
            (click)="setSelectedViewDay(r.id, d)"
          >
            {{ d }}
          </button>
        </div>

        <div class="exercise-grid">
          <div class="ex-row-card" *ngFor="let ex of getExercisesForViewDay(r)">
            <div class="ex-info">
              <div class="ex-title-row">
                <strong>{{ ex.exerciseName }}</strong>
                <span class="muscle-badge">{{ translateMuscle(ex.muscleGroup || '') }}</span>
              </div>
              <div class="ex-targets">
                <span>🎯 {{ ex.targetSets }} series × {{ ex.targetReps }} reps</span>
                <span *ngIf="ex.restSeconds">⏱ {{ ex.restSeconds }}s descanso</span>
              </div>
            </div>

            <div class="ex-actions">
              <button class="btn btn-primary btn-sm" (click)="openLogModal(ex)">
                + Apuntar Marca
              </button>
              <button
                class="btn btn-secondary btn-sm"
                (click)="openHistoryModal(ex.exerciseId, ex.exerciseName!)"
              >
                Ver Progreso
              </button>
            </div>
          </div>
        </div>

        <!-- COMENTARIOS / FEEDBACK -->
        <div class="comments-box">
          <div class="comments-title">
            Notas y feedback del entrenador ({{ r.comments.length }})
          </div>
          <div class="comment-bubble" *ngFor="let c of r.comments">
            <span class="c-author"
              >{{ c.authorUsername }} ·
              {{ c.authorRole === 'TRAINER' ? 'Entrenador' : 'Atleta' }}</span
            >
            <p>{{ c.comment }}</p>
          </div>
          <div class="comment-input-row">
            <input
              class="form-control"
              [(ngModel)]="commentInputs[r.id]"
              placeholder="Añadir nota o comentario..."
            />
            <button class="btn btn-secondary btn-sm" (click)="postComment(r.id)">Enviar</button>
          </div>
        </div>
      </div>

      <!-- MODAL FLOTANTE PARA APUNTAR MARCA -->
      <div class="modal-backdrop" *ngIf="activeLogExercise() as logEx">
        <div class="small-modal">
          <div class="modal-header">
            <div>
              <h3>Apuntar Marca</h3>
              <p>{{ logEx.exerciseName }}</p>
            </div>
            <button class="btn btn-secondary btn-sm" (click)="activeLogExercise.set(null)">
              ✕
            </button>
          </div>

          <div class="log-form-grid">
            <div class="form-group">
              <label>Nº de Serie</label>
              <input class="form-control" type="number" min="1" [(ngModel)]="logForm.setNumber" />
            </div>
            <div class="form-group">
              <label>Peso (kg) *</label>
              <input class="form-control" type="number" step="0.5" [(ngModel)]="logForm.weightKg" />
            </div>
            <div class="form-group">
              <label>Repeticiones *</label>
              <input class="form-control" type="number" min="1" [(ngModel)]="logForm.reps" />
            </div>
            <div class="form-group">
              <label>RPE (1-10)</label>
              <input
                class="form-control"
                type="number"
                step="0.5"
                max="10"
                [(ngModel)]="logForm.rpe"
                placeholder="Opcional"
              />
            </div>
          </div>
          <div class="form-group">
            <label>Notas de la serie</label>
            <input
              class="form-control"
              [(ngModel)]="logForm.notes"
              placeholder="Ej. Subida explosiva, subir peso la próxima"
            />
          </div>

          <div class="modal-footer">
            <button class="btn btn-secondary" (click)="activeLogExercise.set(null)">
              Cancelar
            </button>
            <button class="btn btn-primary" (click)="submitLog()">Guardar Marca</button>
          </div>
        </div>
      </div>

      <!-- MODAL FLOTANTE DE HISTORIAL / PROGRESO -->
      <div class="modal-backdrop" *ngIf="selectedHistoryName()">
        <div class="small-modal">
          <div class="modal-header">
            <div>
              <h3>Historial de Levantamientos</h3>
              <p>{{ selectedHistoryName() }}</p>
            </div>
            <button class="btn btn-secondary btn-sm" (click)="selectedHistoryName.set('')">
              ✕
            </button>
          </div>

          <p class="empty-mini" *ngIf="historyLogs().length === 0">
            Aún no tienes marcas guardadas en este ejercicio.
          </p>

          <div class="history-list" *ngIf="historyLogs().length > 0">
            <div class="history-row" *ngFor="let h of historyLogs()">
              <div>
                <strong>{{ h.weightKg }} kg × {{ h.reps }} reps</strong>
                <span class="h-meta"
                  >Serie #{{ h.setNumber }} {{ h.rpe ? '· RPE ' + h.rpe : '' }}</span
                >
              </div>
              <span class="h-date">{{ h.loggedAt | date: 'dd MMM, HH:mm' }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      /* Modales */
      .modal-backdrop {
        position: fixed;
        inset: 0;
        background: rgba(15, 23, 42, 0.6);
        backdrop-filter: blur(4px);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 100;
        padding: 1rem;
      }
      .builder-modal {
        background: var(--bg-surface);
        border-radius: 16px;
        width: 100%;
        max-width: 1020px;
        max-height: 90vh;
        display: flex;
        flex-direction: column;
        padding: 1.5rem;
        box-shadow: var(--shadow-lg);
      }
      .small-modal {
        background: var(--bg-surface);
        border-radius: 16px;
        width: 100%;
        max-width: 480px;
        padding: 1.5rem;
        box-shadow: var(--shadow-lg);
      }
      .modal-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        padding-bottom: 1rem;
        border-bottom: 1px solid var(--border-color);
        margin-bottom: 1rem;
      }
      .modal-header p {
        color: var(--text-secondary);
        font-size: 0.85rem;
      }
      .modal-footer {
        display: flex;
        justify-content: flex-end;
        gap: 0.75rem;
        padding-top: 1rem;
        border-top: 1px solid var(--border-color);
        margin-top: 1rem;
      }

      /* Constructor Split 2 Columnas */
      .builder-top-inputs {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 1rem;
        margin-bottom: 1rem;
      }
      .builder-split {
        display: grid;
        grid-template-columns: 1fr 1.15fr;
        gap: 1.25rem;
        min-height: 360px;
        overflow: hidden;
      }
      .catalog-pane,
      .plan-pane {
        border: 1px solid var(--border-color);
        border-radius: 12px;
        padding: 1rem;
        display: flex;
        flex-direction: column;
        background: #f8fafc;
        overflow: hidden;
      }
      .pane-title {
        font-size: 0.82rem;
        font-weight: 700;
        text-transform: uppercase;
        color: var(--text-secondary);
        margin-bottom: 0.65rem;
        letter-spacing: 0.03em;
      }
      .search-input {
        margin-bottom: 0.6rem;
        background: #fff;
      }
      .muscle-chips {
        display: flex;
        flex-wrap: wrap;
        gap: 0.35rem;
        margin-bottom: 0.75rem;
      }
      .chip {
        border: 1px solid var(--border-color);
        background: #fff;
        color: var(--text-secondary);
        padding: 0.25rem 0.65rem;
        border-radius: 999px;
        font-size: 0.76rem;
        font-weight: 600;
        cursor: pointer;
      }
      .chip.active {
        background: var(--primary);
        color: #fff;
        border-color: var(--primary);
      }
      .catalog-scroll,
      .selected-scroll {
        overflow-y: auto;
        flex: 1;
        padding-right: 0.25rem;
        max-height: 310px;
      }
      .catalog-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        background: #fff;
        padding: 0.65rem 0.85rem;
        border-radius: 10px;
        border: 1px solid var(--border-color);
        margin-bottom: 0.5rem;
      }
      .ex-name {
        font-weight: 600;
        font-size: 0.88rem;
        margin-bottom: 0.2rem;
      }

      /* Pestañas de días */
      .day-tabs {
        display: flex;
        gap: 0.4rem;
        flex-wrap: wrap;
        margin-bottom: 0.75rem;
      }
      .day-tab {
        display: inline-flex;
        align-items: center;
        gap: 0.4rem;
        padding: 0.4rem 0.85rem;
        border-radius: 8px;
        border: 1px solid var(--border-color);
        background: #fff;
        font-size: 0.82rem;
        font-weight: 600;
        color: var(--text-secondary);
        cursor: pointer;
      }
      .day-tab.active {
        background: var(--primary);
        color: #fff;
        border-color: var(--primary);
      }
      .day-tab.add-day {
        border-style: dashed;
        color: var(--primary);
      }
      .count-pill {
        background: rgba(0, 0, 0, 0.12);
        padding: 0.05rem 0.4rem;
        border-radius: 999px;
        font-size: 0.72rem;
      }

      .selected-card {
        background: #fff;
        border: 1px solid var(--border-color);
        border-radius: 10px;
        padding: 0.75rem;
        margin-bottom: 0.55rem;
      }
      .sel-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 0.5rem;
        font-size: 0.9rem;
      }
      .sel-controls {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 0.5rem;
      }
      .sel-controls label {
        font-size: 0.72rem;
        color: var(--text-muted);
        font-weight: 600;
      }
      .compact {
        padding: 0.35rem 0.5rem;
        font-size: 0.85rem;
      }
      .empty-day {
        text-align: center;
        padding: 2.5rem 1rem;
        color: var(--text-secondary);
        font-size: 0.88rem;
      }
      .empty-day span {
        display: block;
        font-size: 0.8rem;
        color: var(--text-muted);
        margin-top: 0.25rem;
      }

      /* Tarjetas de Rutina Activa */
      .empty-hero {
        text-align: center;
        padding: 3rem 1.5rem;
      }
      .empty-hero p {
        color: var(--text-secondary);
        margin-top: 0.4rem;
      }
      .routine-top {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        margin-bottom: 1rem;
      }
      .title-line {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        flex-wrap: wrap;
      }
      .creator-tag {
        font-size: 0.75rem;
        font-weight: 600;
        background: var(--bg-subtle);
        color: var(--text-secondary);
        padding: 0.2rem 0.6rem;
        border-radius: 6px;
      }
      .routine-desc {
        color: var(--text-secondary);
        font-size: 0.9rem;
        margin-top: 0.3rem;
      }

      .exercise-grid {
        display: flex;
        flex-direction: column;
        gap: 0.6rem;
      }
      .ex-row-card {
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-wrap: wrap;
        gap: 0.75rem;
        padding: 0.85rem 1rem;
        border: 1px solid var(--border-color);
        border-radius: 10px;
        background: #fcfcfd;
      }
      .ex-title-row {
        display: flex;
        align-items: center;
        gap: 0.6rem;
      }
      .ex-targets {
        display: flex;
        gap: 1rem;
        font-size: 0.82rem;
        color: var(--text-secondary);
        margin-top: 0.25rem;
      }
      .ex-actions {
        display: flex;
        gap: 0.5rem;
      }

      /* Comentarios y Log Modal */
      .comments-box {
        margin-top: 1.25rem;
        padding-top: 1rem;
        border-top: 1px solid var(--border-color);
      }
      .comments-title {
        font-size: 0.82rem;
        font-weight: 700;
        color: var(--text-secondary);
        margin-bottom: 0.5rem;
      }
      .comment-bubble {
        background: var(--bg-subtle);
        padding: 0.6rem 0.85rem;
        border-radius: 8px;
        margin-bottom: 0.45rem;
        font-size: 0.88rem;
      }
      .c-author {
        display: block;
        font-size: 0.75rem;
        font-weight: 700;
        color: var(--primary);
        margin-bottom: 0.15rem;
      }
      .comment-input-row {
        display: flex;
        gap: 0.5rem;
        margin-top: 0.5rem;
      }
      .log-form-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 0.75rem;
      }
      .history-list {
        max-height: 320px;
        overflow-y: auto;
      }
      .history-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 0.65rem 0;
        border-bottom: 1px solid var(--border-color);
      }
      .h-meta {
        display: block;
        font-size: 0.8rem;
        color: var(--text-secondary);
      }
      .h-date {
        font-size: 0.8rem;
        color: var(--text-muted);
      }
      .empty-mini {
        color: var(--text-muted);
        font-size: 0.88rem;
        text-align: center;
        padding: 1rem 0;
      }

      @media (max-width: 768px) {
        .builder-split,
        .builder-top-inputs {
          grid-template-columns: 1fr;
        }
      }
    `,
  ],
})
export class WorkoutsComponent implements OnInit {
  private api = inject(GymApiService);

  catalog = signal<Exercise[]>([]);
  routines = signal<Routine[]>([]);
  showCreateModal = signal(false);

  // Filtros del catálogo
  searchTerm = signal('');
  selectedMuscle = signal('ALL');
  muscleFilters = [
    { code: 'ALL', label: 'Todos' },
    { code: 'CHEST', label: 'Pecho' },
    { code: 'BACK', label: 'Espalda' },
    { code: 'LEGS', label: 'Pierna' },
    { code: 'SHOULDERS', label: 'Hombros' },
    { code: 'ARMS', label: 'Brazos' },
    { code: 'CORE', label: 'Core' },
  ];

  filteredCatalog = computed(() => {
    const term = this.searchTerm().toLowerCase().trim();
    const muscle = this.selectedMuscle();
    return this.catalog().filter((ex) => {
      const matchesMuscle = muscle === 'ALL' || ex.muscleGroup === muscle;
      const matchesName = !term || ex.name.toLowerCase().includes(term);
      return matchesMuscle && matchesName;
    });
  });

  // Constructor por días
  newRoutineName = '';
  newRoutineDesc = '';
  builderDays = signal<string[]>(['Día 1', 'Día 2']);
  activeBuilderDay = signal<string>('Día 1');
  draftExercises = signal<RoutineExercise[]>([]);

  exercisesForActiveDay = computed(() =>
    this.draftExercises().filter((item) => item.dayLabel === this.activeBuilderDay()),
  );

  // Vista por días en rutinas guardadas
  selectedViewDays: Record<number, string> = {};

  // Modales de marcas e historial
  activeLogExercise = signal<RoutineExercise | null>(null);
  logForm: ExerciseLog = { exerciseId: 0, setNumber: 1, weightKg: 0, reps: 0 };
  selectedHistoryName = signal('');
  historyLogs = signal<ExerciseLog[]>([]);
  commentInputs: Record<number, string> = {};

  ngOnInit() {
    this.loadAll();
  }

  loadAll() {
    this.api.getExercises().subscribe((res) => this.catalog.set(res));
    this.api.getRoutines().subscribe((res) => this.routines.set(res));
  }

  openBuilder() {
    this.newRoutineName = '';
    this.newRoutineDesc = '';
    this.builderDays.set(['Día 1', 'Día 2']);
    this.activeBuilderDay.set('Día 1');
    this.draftExercises.set([]);
    this.searchTerm.set('');
    this.selectedMuscle.set('ALL');
    this.showCreateModal.set(true);
  }

  addNewDay() {
    const nextNum = this.builderDays().length + 1;
    const label = `Día ${nextNum}`;
    this.builderDays.update((days) => [...days, label]);
    this.activeBuilderDay.set(label);
  }

  countForDay(day: string): number {
    return this.draftExercises().filter((e) => e.dayLabel === day).length;
  }

  addExerciseToActiveDay(ex: Exercise) {
    this.draftExercises.update((list) => [
      ...list,
      {
        exerciseId: ex.id,
        exerciseName: ex.name,
        dayLabel: this.activeBuilderDay(),
        targetSets: 3,
        targetReps: '8-12',
        restSeconds: 90,
      },
    ]);
  }

  removeDraftItem(target: RoutineExercise) {
    this.draftExercises.update((list) => list.filter((item) => item !== target));
  }

  saveRoutine() {
    if (!this.newRoutineName.trim() || this.draftExercises().length === 0) return;
    this.api
      .createRoutine({
        name: this.newRoutineName,
        description: this.newRoutineDesc,
        exercises: this.draftExercises(),
      })
      .subscribe(() => {
        this.showCreateModal.set(false);
        this.loadAll();
      });
  }

  deleteRoutine(id: number) {
    this.api.deleteRoutine(id).subscribe(() => this.loadAll());
  }

  getRoutineDays(r: Routine): string[] {
    const days = Array.from(new Set(r.exercises.map((e) => e.dayLabel || 'General')));
    return days.length > 0 ? days : ['General'];
  }

  getSelectedViewDay(r: Routine): string {
    const days = this.getRoutineDays(r);
    return this.selectedViewDays[r.id] && days.includes(this.selectedViewDays[r.id])
      ? this.selectedViewDays[r.id]
      : days[0];
  }

  setSelectedViewDay(routineId: number, day: string) {
    this.selectedViewDays[routineId] = day;
  }

  getExercisesForViewDay(r: Routine): RoutineExercise[] {
    const activeDay = this.getSelectedViewDay(r);
    return r.exercises.filter((e) => (e.dayLabel || 'General') === activeDay);
  }

  openLogModal(ex: RoutineExercise) {
    this.activeLogExercise.set(ex);
    this.logForm = {
      exerciseId: ex.exerciseId,
      routineExerciseId: ex.id,
      setNumber: 1,
      weightKg: 0,
      reps: 0,
    };
  }

  submitLog() {
    this.api.logSet(this.logForm).subscribe(() => {
      const name = this.activeLogExercise()?.exerciseName || '';
      const exId = this.logForm.exerciseId;
      this.activeLogExercise.set(null);
      this.openHistoryModal(exId, name);
    });
  }

  openHistoryModal(exerciseId: number, name: string) {
    this.selectedHistoryName.set(name);
    this.api.getExerciseHistory(exerciseId).subscribe((logs) => this.historyLogs.set(logs));
  }

  postComment(routineId: number) {
    const text = this.commentInputs[routineId]?.trim();
    if (!text) return;
    this.api.addRoutineComment(routineId, text).subscribe(() => {
      this.commentInputs[routineId] = '';
      this.loadAll();
    });
  }

  translateMuscle(code: string): string {
    const map: Record<string, string> = {
      CHEST: 'Pecho',
      BACK: 'Espalda',
      LEGS: 'Pierna',
      SHOULDERS: 'Hombros',
      ARMS: 'Brazos',
      CORE: 'Core',
      FULL_BODY: 'Full Body',
    };
    return map[code] || code;
  }
}
