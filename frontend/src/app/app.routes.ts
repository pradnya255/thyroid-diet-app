import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: '/dashboard', pathMatch: 'full' },
  {
    path: 'dashboard',
    loadComponent: () =>
      import('./components/dashboard/dashboard.component').then(m => m.DashboardComponent),
  },
  {
    path: 'analyze',
    loadComponent: () =>
      import('./components/thyroid-form/thyroid-form.component').then(m => m.ThyroidFormComponent),
  },
  {
    path: 'results',
    loadComponent: () =>
      import('./components/diet-result/diet-result.component').then(m => m.DietResultComponent),
  },
  { path: '**', redirectTo: '/dashboard' },
];
