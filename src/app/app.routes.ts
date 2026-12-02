import { Routes } from '@angular/router';
import { Home } from './home/home';

export const routes: Routes = [
  { path: '', component: Home },
  { path: 'signup', component: Home }, // TODO temporarily assigned to Home
  { path: '**', redirectTo: '' }
];
