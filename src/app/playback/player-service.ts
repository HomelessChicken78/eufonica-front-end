import { computed, effect, Injectable, signal } from '@angular/core';
import { SongShort } from '../catalog/songs/models/song-short';
import { PlaylistEntry } from '../catalog/playlists/models/playlist-entry';
import { LikeService } from '../engagement/likes/like-service';
import { SongAudioService } from '../catalog/songs/song-audio-service';
import { ListenService } from '../engagement/listens/listen-service';
import { ArtistService } from '../catalog/artists/artist-service';
import { QueueItem } from './models/queue-item';

@Injectable({
  providedIn: 'root',
})
export class PlayerService {
  private readonly queue = signal<QueueItem[]>([]);
  readonly queue$ = this.queue.asReadonly();

  private readonly currentIndex = signal<number | null>(null);
  readonly currentIndex$ = this.currentIndex.asReadonly();

  private readonly currentItem = computed(() => {
    const i = this.currentIndex();
    return i !== null ? (this.queue()[i] ?? null) : null;
  });

  readonly currentSong = computed(() => this.currentItem()?.song ?? null);

  readonly currentEntryId$ = computed(() => this.currentItem()?.entry?.id ?? null);

  readonly isCurrentSongLiked = computed(() => {
    const song = this.currentSong();
    return song !== null && this.likeService.isSongLiked(song.id);
  });

  private readonly artistName = signal<string | null>(null);
  readonly artistName$ = this.artistName.asReadonly();

  private readonly audioSrc = signal<string | null>(null);
  readonly audioSrc$ = this.audioSrc.asReadonly();

  private readonly isPlaying = signal(false);
  readonly isPlaying$ = this.isPlaying.asReadonly();

  private readonly volume = signal(1); // 0–1
  readonly volume$ = this.volume.asReadonly();

  private readonly currentTime = signal(0);
  readonly currentTime$ = this.currentTime.asReadonly();

  private readonly duration = signal(0);
  readonly duration$ = this.duration.asReadonly();

  constructor(
    private likeService: LikeService,
    private listenService: ListenService,
    private audioService: SongAudioService,
    private artistService: ArtistService,
  ) {
    effect(() => {
      const song = this.currentSong();

      if (!song) {
        this.artistName.set(null);
        return;
      }

      this.artistService.getArtistById(song.artistOwnerId).subscribe({
        next: (art) => this.artistName.set(art.name),
        error: () => this.artistName.set(null),
      });
    });
  }

  private loadAndPlay(song: SongShort): void {
    this.audioService.getAudioUrl(song.id).subscribe({
      next: (response) => {
        this.audioSrc.set(response.url);
        this.isPlaying.set(true);
      },
    });
  }

  private reportCurrentListen(secPlayed: number): void {
    if (!this.currentSong()) return;
    this.listenService.reportListen(this.currentSong()!.id, secPlayed).subscribe();
  }

  private advance(): void {
    if (this.currentIndex() === null) return;

    const nextIndex = this.currentIndex()! + 1;
    if (nextIndex < this.queue().length) {
      this.currentIndex.set(nextIndex);
      this.loadAndPlay(this.queue()[nextIndex].song);
    } else {
      this.isPlaying.set(false);
    }
  }

  private retreat(): void {
    if (this.currentIndex() === null) return;

    const prevIndex = this.currentIndex()! - 1;
    if (prevIndex >= 0) {
      this.currentIndex.set(prevIndex);
      this.loadAndPlay(this.queue()[prevIndex].song);
    } else {
      this.isPlaying.set(false);
    }
  }

  isCurrentlyPlaying(songId: string): boolean {
    return this.isPlaying() && this.currentSong()?.id === songId;
  }

  isCurrentlyPlayingEntry(entryId: string): boolean {
    return this.isPlaying() && this.currentEntryId$() === entryId;
  }

  updateCurrentTime(seconds: number): void {
    this.currentTime.set(seconds);
  }

  updateVolume(value: number): void {
    if (value < 0 || value > 1) return;
    this.volume.set(value);
  }

  updateDuration(seconds: number): void {
    this.duration.set(seconds);
  }

  togglePlayPause(): void {
    this.isPlaying.update((v) => !v);
  }

  playOrStop(song: SongShort, entry: PlaylistEntry | null = null) {
    const isSameSong = this.currentSong()?.id === song.id;
    const isSameEntry = this.currentEntryId$() === (entry?.id ?? null);

    if (isSameSong && isSameEntry) {
      this.togglePlayPause();
    } else {
      this.play(song, entry);
    }
  }

  play(song: SongShort, entry: PlaylistEntry | null = null): void {
    const idx = this.currentIndex();

    const insertAt = idx !== null ? idx + 1 : 0;
    const item: QueueItem = { song, entry };
    const newQueue = [...this.queue().slice(0, insertAt), item, ...this.queue().slice(insertAt)];

    this.queue.set(newQueue);
    this.currentIndex.set(insertAt);
    this.loadAndPlay(song);
  }

  playAll(items: QueueItem[]): void {
    if (items.length === 0) return;

    const index = this.currentIndex();
    const insertAt = index !== null ? index + 1 : 0;
    const newQueue = [
      ...this.queue().slice(0, insertAt),
      ...items,
      ...this.queue().slice(insertAt),
    ];

    this.queue.set(newQueue);
    this.currentIndex.set(insertAt);
    this.loadAndPlay(items[0].song);
  }

  playFromQueue(index: number): void {
    if (index < 0 || index >= this.queue().length) return;
    this.currentIndex.set(index);
    this.loadAndPlay(this.queue()[index].song);
  }

  seekTo(seconds: number): void {
    this.currentTime.set(seconds);
  }

  next(): void {
    this.reportCurrentListen(this.currentTime());
    this.advance();
  }

  previous(): void {
    this.reportCurrentListen(this.currentTime());
    this.retreat();
  }

  onSongEnded(): void {
    this.reportCurrentListen(this.duration());
    this.advance();
  }
}
