import { Routes } from '@angular/router';
import { Signup } from './auth/signup/signup';
import { CatalogHome } from './catalog/catalog-home/catalog-home';
import { PlaylistView } from './catalog/playlists/playlist-view/playlist-view';
import { MyPlaylists } from './catalog/playlists/my-playlists/my-playlists';
import { NotFound } from './not-found/not-found';
import { Account } from './auth/account/account';

export const routes: Routes = [
  { path: '', component: CatalogHome },
  { path: 'signup', component: Signup },
  { path: 'account', component: Account },
  { path: 'playlists/:id', component: PlaylistView },
  { path: 'playlist/me', component: MyPlaylists },
  { path: 'not-found', component: NotFound },
  { path: 'auth/callback', component: CatalogHome },
  { path: '**', component: NotFound },
];
