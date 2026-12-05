import { Routes } from '@angular/router';
import { Signup } from './auth/signup/signup';
import { CatalogHome } from './catalog/catalog-home/catalog-home';

export const routes: Routes = [
  { path: '', component: CatalogHome },
  { path: 'signup', component: Signup },
  { path: '**', redirectTo: '' },
];
