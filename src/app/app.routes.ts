import { Routes } from '@angular/router';
import { LoginComponent } from './auth/login/login';
import { RegisterComponent } from './auth/register/register';
import { AuthGuard } from './core/guards/auth-guard';

export const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { 
    path: 'jobs',
    loadChildren: () => import('./jobs/jobs.routes').then(m => m.JOBS_ROUTES),
    canActivate: [AuthGuard]
  },
  { 
    path: 'proposals',
    loadChildren: () => import('./proposals/proposals.routes').then(m => m.PROPOSALS_ROUTES),
    canActivate: [AuthGuard]
  },
  { 
    path: 'reviews',
    loadChildren: () => import('./reviews/reviews.routes').then(m => m.REVIEWS_ROUTES),
    canActivate: [AuthGuard]
  },
  { path: '**', redirectTo: '/login' }
];