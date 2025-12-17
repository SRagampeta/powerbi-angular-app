import { Routes } from '@angular/router';
import { Dashboard } from './components/dashboard/dashboard';
import { PowerbiReport } from './components/powerbi-report/powerbi-report';
import { TripInput } from './components/trip-input/trip-input';

export const routes: Routes = [
  { path: '', redirectTo: '/dashboard', pathMatch: 'full' },
  { path: 'dashboard', component: Dashboard },
  { path: 'trip-input', component: TripInput },
  { path: 'report', component: PowerbiReport },
  { path: 'report/:id', component: PowerbiReport },
  { path: 'powerbi-report', component: PowerbiReport },
  { path: '**', redirectTo: '/dashboard' }
];
