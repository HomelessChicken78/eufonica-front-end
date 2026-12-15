import { Component, computed, signal } from '@angular/core';
import { Song } from '../models/song';
import { Auth } from '../../../auth/auth';
import { ActivatedRoute, Router } from '@angular/router';
import { UuidService } from '../../../shared/utils/uuid-service';
import { SongService } from '../song-service';
import { LikeService } from '../../../engagement/likes/like-service';
import { ArtistService } from '../../artists/artist-service';
import { ArtistShort } from '../../artists/models/artist-short';
import { forkJoin } from 'rxjs';
import { MatIcon } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatTooltip } from '@angular/material/tooltip';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { DatePipe } from '@angular/common';
import { PlaySongButton } from '../play-song-button/play-song-button';
import { BackButton } from '../../../shared/components/back-button/back-button';
import { parseIsoDate } from '../../../shared/utils/date.util';
import { formatDuration } from '../../../shared/utils/duration.util';
import { MatDialog } from '@angular/material/dialog';
import { NgxMatToastService } from 'ngx-mat-toast';
import {
  ConfirmActionModal,
  ConfirmActionData,
} from '../../../shared/components/confirm-delete-modal/confirm-action-modal';
import { HttpErrorResponse } from '@angular/common/http';
import { SongDeletionCascadeResponse } from '../models/song-deletion-cascade-response';
import { AlbumRef } from '../../albums/models/album-ref';

@Component({
  selector: 'eufonica-song-view',
  imports: [MatIcon, MatCardModule, MatTooltip, TranslatePipe, DatePipe, PlaySongButton, BackButton],
  templateUrl: './song-view.html',
  styleUrl: './song-view.css',
})
export class SongView {
  private readonly songId = signal<string | null>(null);
  protected readonly songId$ = this.songId.asReadonly();

  private readonly song = signal<Song | null>(null);
  protected readonly song$ = this.song.asReadonly();

  private readonly artist = signal<ArtistShort | null>(null);
  protected readonly artist$ = this.artist.asReadonly();

  private readonly creditedArtists = signal<ArtistShort[]>([]);
  protected readonly creditedArtists$ = this.creditedArtists.asReadonly();

  private readonly isLoading = signal(false);
  protected readonly isLoading$ = this.isLoading.asReadonly();

  protected readonly songShort = computed(() => {
    const s = this.song();
    return s !== null ? this.songService.toShort(s) : null;
  });

  protected readonly isOwner = computed(() => {
    const artist = this.auth.affiliatedArtist();
    const s = this.song();
    return artist !== null && s !== null && artist.id === s.artistOwnerId;
  });

  protected readonly parseIsoDate = parseIsoDate;
  protected readonly formatDuration = formatDuration;

  protected readonly creditedArtistsNames = computed(() =>
    this.creditedArtists()
      .map((a) => a.name)
      .join(', '),
  );

  constructor(
    private uuidService: UuidService,
    protected auth: Auth,
    private songService: SongService,
    protected likeService: LikeService,
    private artistService: ArtistService,
    private router: Router,
    private route: ActivatedRoute,
    private dialog: MatDialog,
    private translate: TranslateService,
    private toast: NgxMatToastService,
  ) {}

  private fetchSong() {
    const id = this.songId();
    if (!id) return;

    if (!this.uuidService.isValid(id)) {
      this.router.navigate(['/not-found']);
      return;
    }

    this.isLoading.set(true);
    this.songService.findSong(id).subscribe({
      next: (result) => {
        this.song.set(result);
        this.isLoading.set(false);
        this.likeService.checkLikedSongs([result.id]).subscribe();
        this.fetchArtist(result.artistOwnerId);
        this.fetchCreditedArtists(result.creditedArtistsIds, result.artistOwnerId);
      },
      error: () => {
        this.isLoading.set(false);
      },
    });
  }

  private fetchArtist(artistId: string) {
    this.artistService.getArtistById(artistId).subscribe({
      next: (result) => {
        this.artist.set(result);
      },
    });
  }

  private fetchCreditedArtists(creditedArtistsIds: Set<string> | undefined, ownArtistId: string) {
    const ids = [...(creditedArtistsIds ?? [])].filter((id) => id !== ownArtistId);
    if (ids.length === 0) {
      this.creditedArtists.set([]);
      return;
    }

    forkJoin(ids.map((id) => this.artistService.getArtistById(id))).subscribe({
      next: (artists) => this.creditedArtists.set(artists),
    });
  }

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    this.songId.set(id);

    const navigatedSong = history.state?.song as Song | undefined;
    if (navigatedSong && navigatedSong.id === id) {
      this.song.set(navigatedSong);
      this.likeService.checkLikedSongs([navigatedSong.id]).subscribe();

      const ownArtist = history.state?.ownArtist as ArtistShort | undefined;
      if (ownArtist) {
        this.artist.set(ownArtist);
      } else {
        this.fetchArtist(navigatedSong.artistOwnerId);
      }

      const creditedArtists = history.state?.creditedArtists as ArtistShort[] | undefined;
      this.creditedArtists.set(creditedArtists ?? []);

      return;
    }

    this.fetchSong();
  }

  onLikeClick(): void {
    const s = this.song();
    if (!s) return;

    const delta = this.likeService.isSongLiked(s.id) ? -1 : +1;
    this.likeService.toggleSongLike(s.id).subscribe({
      next: () => {
        this.song.update((current) =>
          current ? { ...current, amountLikes: current.amountLikes + delta } : current,
        );
      },
    });
  }

  onRemoveClick(): void {
    const s = this.song();
    if (!s) return;

    const dialogRef = this.dialog.open<ConfirmActionModal, ConfirmActionData, boolean>(
      ConfirmActionModal,
      {
        data: {
          title: this.translate.instant('catalog.songs.delete.title'),
          message: this.translate.instant('catalog.songs.delete.message'),
        },
      },
    );

    dialogRef.afterClosed().subscribe((confirmed) => {
      (document.activeElement as HTMLElement | null)?.blur();

      if (!confirmed) return;

      this.deleteSong(s.id, false);
    });
  }

  private deleteSong(songId: string, confirmCascade: boolean): void {
    this.songService.delete(songId, confirmCascade).subscribe({
      next: () => {
        this.toast.success(this.translate.instant('catalog.songs.delete.success'));
        this.router.navigate(['/']);
      },
      error: (err: HttpErrorResponse) => {
        const body: SongDeletionCascadeResponse | undefined = err.error;
        if (err.status !== 409 || body?.reason !== 'ALBUM_EMPTY_AFTER_SONG_DELETION') return;

        this.confirmCascadeDelete(songId, body.albumsAtRisk);
      },
    });
  }

  private confirmCascadeDelete(songId: string, albumsAtRisk: AlbumRef[]): void {
    const albumNames = albumsAtRisk.map((a) => a.name).join(', ');

    const dialogRef = this.dialog.open<ConfirmActionModal, ConfirmActionData, boolean>(
      ConfirmActionModal,
      {
        data: {
          title: this.translate.instant('catalog.songs.delete.cascade.title'),
          message: this.translate.instant('catalog.songs.delete.cascade.message', { albumNames }),
          confirmLabel: this.translate.instant('catalog.songs.delete.cascade.confirmLabel'),
        },
      },
    );

    dialogRef.afterClosed().subscribe((confirmed) => {
      (document.activeElement as HTMLElement | null)?.blur();

      if (!confirmed) return;

      this.deleteSong(songId, true);
    });
  }
}
