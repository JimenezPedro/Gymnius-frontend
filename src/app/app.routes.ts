import { Routes } from '@angular/router';
import { AuthComponent } from './features/auth/auth.component';
import { WorkoutsComponent } from './features/workouts/workouts.component';
import { ProfileComponent } from './features/profile/profile.component';
import { TrainerDashboardComponent } from './features/trainer/trainer-dashboard.component';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: 'login', component: AuthComponent },
  { path: 'workouts', component: WorkoutsComponent, canActivate: [authGuard] },
  { path: 'profile', component: ProfileComponent, canActivate: [authGuard] },
  { path: 'trainer', component: TrainerDashboardComponent, canActivate: [authGuard] },
  { path: '', redirectTo: 'workouts', pathMatch: 'full' },
  { path: '**', redirectTo: 'workouts' },
];
