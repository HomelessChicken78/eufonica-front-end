import { computed, Injectable, signal } from '@angular/core';
import { SongShort } from '../catalog/songs/models/song-short';
import { LikeService } from '../catalog/likes/like-service';

@Injectable({
  providedIn: 'root',
})
export class PlayerService {
  private readonly queue = signal<SongShort[]>([]);
  readonly queue$ = this.queue.asReadonly();

  private readonly currentIndex = signal<number | null>(null);
  readonly currentIndex$ = this.currentIndex.asReadonly();

  readonly currentSong = computed(() => {
    const i = this.currentIndex();
    return i !== null ? (this.queue()[i] ?? null) : null;
  });

  readonly isCurrentSongLiked = computed(() => {
    const song = this.currentSong();
    return song !== null && this.likeService.isSongLiked(song.id);
  });

  private readonly isPlaying = signal(false);
  readonly isPlaying$ = this.isPlaying.asReadonly();

  private readonly volume = signal(1); // 0–1
  readonly volume$ = this.volume.asReadonly();

  private readonly currentTime = signal(0);
  readonly currentTime$ = this.currentTime.asReadonly();

  private readonly duration = signal(0);
  readonly duration$ = this.duration.asReadonly();

  constructor(private likeService: LikeService) {}


  updateCurrentTime(seconds: number): void {
    this.currentTime.set(seconds);
  }

  updateDuration(seconds: number): void {
    this.duration.set(seconds);
  }
}
