import { Routes } from '@angular/router';
import { Signup } from './auth/signup/signup';
import { CatalogHome } from './catalog/catalog-home/catalog-home';
import { PlaylistView } from './catalog/playlists/playlist-view/playlist-view';
import { MyPlaylists } from './catalog/playlists/my-playlists/my-playlists';
import { NotFound } from './not-found/not-found';
import { Account } from './auth/account/account';
import { SongView } from './catalog/songs/song-view/song-view';
import { MySongs } from './catalog/songs/my-songs/my-songs';
import { PublishSong } from './catalog/songs/publish-song/publish-song';
import { MyArtistRequests } from './moderation/artist-requests/my-artist-requests/my-artist-requests';
import { ArtistRequestsList } from './moderation/artist-requests/artist-requests-list/artist-requests-list';

export const routes: Routes = [
  { path: '', component: CatalogHome },
  { path: 'signup', component: Signup },
  { path: 'account', component: Account },
  { path: 'songs/publish', component: PublishSong },
  { path: 'songs/me', component: MySongs },
  { path: 'songs/:id', component: SongView },
  { path: 'playlists/:id', component: PlaylistView },
  { path: 'playlist/me', component: MyPlaylists },
  { path: 'not-found', component: NotFound },
  { path: 'artists/requests/me', component: MyArtistRequests },
  { path: 'artists/requests', component: ArtistRequestsList },
  { path: 'auth/callback', component: CatalogHome },
  { path: '**', component: NotFound },
];
