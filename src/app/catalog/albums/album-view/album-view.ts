import { Component, computed, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Album } from '../models/album';
import { AlbumService } from '../album-service';
import { ArtistService } from '../../artists/artist-service';
import { Artist } from '../../artists/models/artist';
import { SongService } from '../../songs/song-service';
import { SongShort } from '../../songs/models/song-short';
import { UuidService } from '../../../shared/utils/uuid-service';
import { LikeService } from '../../../engagement/likes/like-service';
import { Auth } from '../../../auth/auth';
import { forkJoin } from 'rxjs';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { DatePipe } from '@angular/common';
import { BackButton } from '../../../shared/components/back-button/back-button';
import { SongCard } from '../../songs/song-card/song-card';
import { parseIsoDate } from '../../../shared/utils/date.util';
import { MatDialog } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { MatTooltip } from '@angular/material/tooltip';
import {
  AddSongsToAlbumModal,
  AddSongsToAlbumModalData,
} from '../add-songs-to-album-modal/add-songs-to-album-modal';
import { AddCard } from '../../../shared/components/add-card/add-card';
import {
  ConfirmActionModal,
  ConfirmActionData,
} from '../../../shared/components/confirm-delete-modal/confirm-action-modal';
import { NgxMatToastService } from 'ngx-mat-toast';

@Component({
  selector: 'eufonica-album-view',
  imports: [
    MatCardModule,
    MatProgressSpinner,
    TranslatePipe,
    DatePipe,
    BackButton,
    SongCard,
    AddCard,
    MatIcon,
    MatTooltip,
  ],
  templateUrl: './album-view.html',
  styleUrl: './album-view.css',
})
export class AlbumView {
  private readonly albumId = signal<string | null>(null);
  protected readonly albumId$ = this.albumId.asReadonly();

  private readonly album = signal<Album | null>(null);
  protected readonly album$ = this.album.asReadonly();

  private readonly artists = signal<Artist[]>([]);
  protected readonly artists$ = this.artists.asReadonly();

  private readonly songs = signal<SongShort[]>([]);
  protected readonly songs$ = this.songs.asReadonly();

  private readonly isLoading = signal(false);
  protected readonly isLoading$ = this.isLoading.asReadonly();

  protected readonly artistNames = computed(() =>
    this.artists().map((a) => a.name).join(', '),
  );

  protected readonly isOwner = computed(() => {
    const ownArtistId = this.auth.affiliatedArtist()?.id;
    const album = this.album();
    return !!ownArtistId && !!album && album.artistIds.includes(ownArtistId);
  });

  protected readonly parseIsoDate = parseIsoDate;

  constructor(
    private uuidService: UuidService,
    protected auth: Auth,
    private albumService: AlbumService,
    private artistService: ArtistService,
    private songService: SongService,
    protected likeService: LikeService,
    private router: Router,
    private route: ActivatedRoute,
    private dialog: MatDialog,
    private translate: TranslateService,
    private toast: NgxMatToastService,
  ) {}

  private fetchAlbum(): void {
    const id = this.albumId();
    if (!id) return;

    if (!this.uuidService.isValid(id)) {
      this.router.navigate(['/not-found']);
      return;
    }

    this.isLoading.set(true);
    this.albumService.findAlbum(id).subscribe({
      next: (result) => {
        this.album.set(result);
        this.fetchArtistsAndSongs(result);
      },
      error: () => {
        this.isLoading.set(false);
      },
    });
  }

  private fetchArtistsAndSongs(album: Album): void {
    const artists = forkJoin(album.artistIds.map((id) => this.artistService.getArtistById(id)));
    const songs = forkJoin(album.songIds.map((id) => this.songService.findSong(id)));

    forkJoin([artists, songs]).subscribe({
      next: ([artists, songs]) => {
        this.artists.set(artists);
        this.songs.set(songs.map((song) => this.songService.toShort(song)));
        this.isLoading.set(false);

        if (songs.length > 0) this.likeService.checkLikedSongs(songs.map((s) => s.id)).subscribe();
      },
      error: () => {
        this.isLoading.set(false);
      },
    });
  }

  ngOnInit() {
    this.albumId.set(this.route.snapshot.paramMap.get('id'));
    this.fetchAlbum();
  }

  onLikeToggled(event: { songId: string; delta: number }): void {
    this.songs.update((current) =>
      current.map((song) =>
        song.id === event.songId
          ? { ...song, amountLikes: song.amountLikes + event.delta }
          : song,
      ),
    );
  }

  onAddSongsClick(): void {
    const album = this.album();
    if (!album) return;

    const dialogRef = this.dialog.open<
      AddSongsToAlbumModal,
      AddSongsToAlbumModalData,
      SongShort[] | undefined
    >(AddSongsToAlbumModal, {
      data: { artistIds: album.artistIds, excludedSongIds: album.songIds },
    });

    dialogRef.afterClosed().subscribe((songs) => {
      (document.activeElement as HTMLElement | null)?.blur();

      if (songs && songs.length > 0) {
        this.addSongs(songs);
      }
    });
  }

  private addSongs(songsToAdd: SongShort[]): void {
    const id = this.albumId();
    if (!id) return;

    forkJoin(songsToAdd.map((song) => this.albumService.addSongToAlbum(id, song.id))).subscribe({
      next: () => {
        const updatedSongs = [...this.songs(), ...songsToAdd];
        this.songs.set(updatedSongs);
        this.album.update((current) =>
          current
            ? { ...current, songIds: [...current.songIds, ...songsToAdd.map((s) => s.id)] }
            : current,
        );

        this.likeService.checkLikedSongs(updatedSongs.map((s) => s.id)).subscribe();
      },
    });
  }

  onRemoveSongClick(event: { songId: string; albumId?: string }): void {
    const albumId = event.albumId;
    if (!albumId) return;

    const dialogRef = this.dialog.open<ConfirmActionModal, ConfirmActionData, boolean>(
      ConfirmActionModal,
      {
        data: {
          title: this.translate.instant('catalog.albums.removeSongs.title'),
          message: this.translate.instant('catalog.albums.removeSongs.message'),
        },
      },
    );

    dialogRef.afterClosed().subscribe((confirmed) => {
      (document.activeElement as HTMLElement | null)?.blur();

      if (!confirmed) return;

      this.albumService.removeSongFromAlbum(albumId, event.songId).subscribe({
        next: () => {
          this.toast.success(this.translate.instant('catalog.albums.removeSongs.success'));
          this.songs.update((current) => current.filter((song) => song.id !== event.songId));
          this.album.update((current) =>
            current
              ? { ...current, songIds: current.songIds.filter((id) => id !== event.songId) }
              : current,
          );
        },
      });
    });
  }

  onDeleteAlbumClick(): void {
    const id = this.albumId();
    if (!id) return;

    const dialogRef = this.dialog.open<ConfirmActionModal, ConfirmActionData, boolean>(
      ConfirmActionModal,
      {
        data: {
          title: this.translate.instant('catalog.albums.delete.title'),
          message: this.translate.instant('catalog.albums.delete.message'),
        },
      },
    );

    dialogRef.afterClosed().subscribe((confirmed) => {
      (document.activeElement as HTMLElement | null)?.blur();

      if (!confirmed) return;

      this.albumService.delete(id).subscribe({
        next: () => {
          this.toast.success(this.translate.instant('catalog.albums.delete.success'));
          this.albumService.removeOwnAlbum(id);
          this.router.navigate(['/albums/me']);
        },
      });
    });
  }
}
