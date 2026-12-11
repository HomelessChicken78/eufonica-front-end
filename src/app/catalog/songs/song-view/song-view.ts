import { Component, computed, signal } from '@angular/core';
import { Song } from '../models/song';
import { Auth } from '../../../auth/auth';
import { ActivatedRoute, Router } from '@angular/router';
import { UuidService } from '../../../shared/utils/uuid-service';
import { SongService } from '../song-service';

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
    private uuidService: UuidService,
    private auth: Auth,
    private songService: SongService,
    private router: Router,
    private route: ActivatedRoute,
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
      },
      error: () => {
        this.isLoading.set(false);
      },
    });
  }

  ngOnInit() {
    this.songId.set(this.route.snapshot.paramMap.get('id'));
    this.fetchSong();
  }
}
