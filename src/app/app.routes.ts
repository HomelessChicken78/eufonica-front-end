import { Routes } from '@angular/router';
import { Signup } from './auth/signup/signup';
import { CatalogHome } from './catalog/catalog-home/catalog-home';
import { PlaylistView } from './catalog/playlists/playlist-view/playlist-view';

export const routes: Routes = [
  { path: '', component: CatalogHome },
  { path: 'signup', component: Signup },
  { path: 'playlists/:id', component: PlaylistView },
  { path: '**', redirectTo: '' },
];
