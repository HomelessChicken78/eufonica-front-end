import { Routes } from '@angular/router';
import { Home } from './home/home';
import { Signup } from './auth/signup/signup';

export const routes: Routes = [
  { path: '', component: Home },
  { path: 'signup', component: Signup },
  { path: '**', redirectTo: '' }
];
