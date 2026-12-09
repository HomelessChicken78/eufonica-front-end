import { Component, effect, ElementRef, ViewChild } from '@angular/core';
import { PlayerService } from '../player-service';
import { LikeService } from '../../catalog/likes/like-service';
import { SongShort } from '../../catalog/songs/models/song-short';
import { MatIcon } from '@angular/material/icon';
import { Auth } from '../../auth/auth';
import { MatSlider, MatSliderThumb } from '@angular/material/slider';
import { MatIconButton } from '@angular/material/button';

@Component({
  selector: 'eufonica-player',
  imports: [MatIcon, MatSlider, MatSliderThumb, MatIconButton],
  templateUrl: './player.html',
  styleUrl: './player.css',
})
export class Player {
  @ViewChild('audioElement') audioRef!: ElementRef<HTMLAudioElement>;

  constructor(
    protected playerService: PlayerService,
    protected auth: Auth,
    protected likeService: LikeService,
  ) {
    effect(() => {
      const playing = this.playerService.isPlaying$();
      const src = this.playerService.audioSrc$();
      const audioElement = this.audioRef?.nativeElement;
      if (!audioElement) return;

      const srcMatches = audioElement.src === src;
      if (!srcMatches) return;

      if (playing) {
        audioElement.play();
      } else {
        audioElement.pause();
      }
    });

    effect(() => {
      const src = this.playerService.audioSrc$();
      const audioElement = this.audioRef?.nativeElement;
      if (!audioElement || !src) return;

      audioElement.src = src;
      audioElement.play().catch(() => {});
    });
  }

  onTimeUpdate(): void {
    this.playerService.updateCurrentTime(this.audioRef.nativeElement.currentTime);
  }

  onLoadedMetadata(): void {
    this.playerService.updateDuration(this.audioRef.nativeElement.duration);
  }

  onVolumeChange(event: Event): void {
    const volume = Number((event.target as HTMLInputElement).value) / 100;

    this.audioRef.nativeElement.volume = volume;
    this.playerService.updateVolume(volume);
  }

  onSeek(event: Event): void {
    const seconds = Number((event.target as HTMLInputElement).value);
    this.audioRef.nativeElement.currentTime = seconds;
    this.playerService.updateCurrentTime(seconds);
  }

  protected formatDuration(seconds: number): string {
    const totalSeconds = Math.floor(seconds);

    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const remainingSeconds = totalSeconds % 60;

    if (hours > 0) {
      return `${hours}:${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`;
    }

    return `${minutes}:${String(remainingSeconds).padStart(2, '0')}`;
  }

  protected readonly Math = Math;
}
