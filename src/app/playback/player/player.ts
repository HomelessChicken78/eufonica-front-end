import { Component, effect, ElementRef, ViewChild } from '@angular/core';
import { PlayerService } from '../player-service';

@Component({
  selector: 'eufonica-player',
  imports: [],
  templateUrl: './player.html',
  styleUrl: './player.css',
})
export class Player {
  @ViewChild('audioElement') audioRef!: ElementRef<HTMLAudioElement>;

  constructor(protected playerService: PlayerService) {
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
      audioElement.play();
    });
  }

  onTimeUpdate(): void {
    this.playerService.updateCurrentTime(this.audioRef.nativeElement.currentTime);
  }

  onLoadedMetadata(): void {
    this.playerService.updateDuration(this.audioRef.nativeElement.duration);
  }
}
