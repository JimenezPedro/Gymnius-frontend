export type Role = 'USER' | 'TRAINER';

export interface AuthResponse {
  token: string;
  userId: number;
  username: string;
  email: string;
  role: Role;
}

export interface UserProfile {
  userId: number;
  username: string;
  email: string;
  heightCm?: number;
  weightKg?: number;
  bodyFatPercentage?: number;
  chestCm?: number;
  waistCm?: number;
  hipsCm?: number;
  bicepsCm?: number;
  thighCm?: number;
  birthDate?: string;
  gender?: string;
  avatarUrl?: string;
  bmi?: number;
  bmrKcal?: number;
  updatedAt?: string;
}

export interface ClientSummary {
  relationshipId: number;
  clientId: number;
  username: string;
  email: string;
  status: string;
  assignedAt: string;
}

export interface Exercise {
  id: number;
  name: string;
  muscleGroup: string;
  description?: string;
  isCustom: boolean;
}

export interface RoutineExercise {
  id?: number;
  exerciseId: number;
  exerciseName?: string;
  muscleGroup?: string;
  dayLabel?: string;
  orderIndex?: number;
  targetSets: number;
  targetReps: string;
  restSeconds?: number;
  notes?: string;
}

export interface RoutineComment {
  id: number;
  authorUsername: string;
  authorRole: Role;
  comment: string;
  createdAt: string;
}

export interface Routine {
  id: number;
  ownerId: number;
  ownerUsername: string;
  createdByUsername: string;
  name: string;
  description?: string;
  isActive: boolean;
  exercises: RoutineExercise[];
  comments: RoutineComment[];
  createdAt: string;
}

export interface ExerciseLog {
  id?: number;
  exerciseId: number;
  exerciseName?: string;
  routineExerciseId?: number;
  setNumber: number;
  weightKg: number;
  reps: number;
  rpe?: number;
  notes?: string;
  loggedAt?: string;
}
