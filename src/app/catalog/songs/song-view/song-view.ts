import { Component, computed, signal } from '@angular/core';
import { Song } from '../models/song';
import { Auth } from '../../../auth/auth';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'eufonica-song-view',
  imports: [],
  templateUrl: './song-view.html',
  styleUrl: './song-view.css',
})
export class SongView {
  private readonly songId = signal<string | null>(null);
  protected readonly songId$ = this.songId.asReadonly();

  private readonly song = signal<Song | null>(null);
  protected readonly song$ = this.song.asReadonly();

  private readonly isLoading = signal(false);
  protected readonly isLoading$ = this.isLoading.asReadonly();

  protected readonly isOwner = computed(() => {
    const artist = this.auth.affiliatedArtist();
    const s = this.song();
    return artist !== null && s !== null && artist.id === s.artistOwnerId;
  });

  constructor(
    private auth: Auth,
    private route: ActivatedRoute,
  ) {}

  ngOnInit() {
    this.songId.set(this.route.snapshot.paramMap.get('id'));
  }
}
