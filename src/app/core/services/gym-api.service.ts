import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import {
  ClientSummary,
  Exercise,
  ExerciseLog,
  Routine,
  RoutineComment,
  UserProfile,
} from '../models/gymnius.models';

@Injectable({ providedIn: 'root' })
export class GymApiService {
  private http = inject(HttpClient);
  private readonly BASE_URL = 'http://localhost:8082/api/v1';

  // Perfil
  getMyProfile() {
    return this.http.get<UserProfile>(`${this.BASE_URL}/profile/me`);
  }

  updateMyProfile(data: Partial<UserProfile>) {
    return this.http.put<UserProfile>(`${this.BASE_URL}/profile/me`, data);
  }

  // Ejercicios
  getExercises() {
    return this.http.get<Exercise[]>(`${this.BASE_URL}/workouts/exercises`);
  }

  // Rutinas (opcional clientId si el entrenador gestiona la de un asesorado)
  getRoutines(clientId?: number) {
    const params = clientId ? new HttpParams().set('clientId', clientId) : undefined;
    return this.http.get<Routine[]>(`${this.BASE_URL}/workouts/routines`, { params });
  }

  createRoutine(data: any, clientId?: number) {
    const params = clientId ? new HttpParams().set('clientId', clientId) : undefined;
    return this.http.post<Routine>(`${this.BASE_URL}/workouts/routines`, data, { params });
  }

  updateRoutine(routineId: number, data: any) {
    return this.http.put<Routine>(`${this.BASE_URL}/workouts/routines/${routineId}`, data);
  }

  deleteRoutine(routineId: number) {
    return this.http.delete<void>(`${this.BASE_URL}/workouts/routines/${routineId}`);
  }

  addRoutineComment(routineId: number, comment: string) {
    return this.http.post<RoutineComment>(
      `${this.BASE_URL}/workouts/routines/${routineId}/comments`,
      { comment },
    );
  }

  // Marcas / Series
  logSet(data: ExerciseLog) {
    return this.http.post<ExerciseLog>(`${this.BASE_URL}/workouts/logs`, data);
  }

  updateLog(logId: number, data: ExerciseLog) {
    return this.http.put<ExerciseLog>(`${this.BASE_URL}/workouts/logs/${logId}`, data);
  }

  getExerciseHistory(exerciseId: number, clientId?: number) {
    const params = clientId ? new HttpParams().set('clientId', clientId) : undefined;
    return this.http.get<ExerciseLog[]>(`${this.BASE_URL}/workouts/logs/exercise/${exerciseId}`, {
      params,
    });
  }

  // Entrenador
  getMyClients() {
    return this.http.get<ClientSummary[]>(`${this.BASE_URL}/trainer/clients`);
  }

  addClient(clientIdentifier: string) {
    return this.http.post<ClientSummary>(`${this.BASE_URL}/trainer/clients`, { clientIdentifier });
  }

  getClientProfile(clientId: number) {
    return this.http.get<UserProfile>(`${this.BASE_URL}/trainer/clients/${clientId}/profile`);
  }
}
