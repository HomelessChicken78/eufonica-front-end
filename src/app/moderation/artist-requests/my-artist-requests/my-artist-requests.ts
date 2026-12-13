import { Component, computed, signal } from '@angular/core';
import { BackButton } from '../../../shared/components/back-button/back-button';
import { ArtistRequestShort } from '../models/artist-request-short';
import { TranslatePipe } from '@ngx-translate/core';
import { AddCard } from '../../../shared/components/add-card/add-card';
import { ArtistRequestCard } from '../artist-request-card/artist-request-card';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { ArtistRequestsService } from '../artist-requests-service';
import { BecomeArtistModal } from '../become-artist-modal/become-artist-modal';
import { MatDialog } from '@angular/material/dialog';

@Component({
  selector: 'eufonica-my-artist-requests',
  imports: [
    BackButton,
    TranslatePipe,
    AddCard,
    ArtistRequestCard,
    MatButton,
    MatIcon,
    MatProgressSpinner,
  ],
  templateUrl: './my-artist-requests.html',
  styleUrl: './my-artist-requests.css',
})
export class MyArtistRequests {
  private readonly ownedRequests = signal<ArtistRequestShort[]>([]);
  protected readonly ownedRequests$ = this.ownedRequests.asReadonly();

  private readonly isLoading = signal(false);
  protected readonly isLoading$ = this.isLoading.asReadonly();

  private readonly totalPages = signal<number>(1);
  protected readonly hasMorePages = computed(() => this.currentPage() < this.totalPages());

  protected readonly hasPendingRequest = signal(false);
  protected readonly hasAcceptedRequest = signal(false);

  private readonly currentPage = signal<number>(1);

  constructor(
    private requestService: ArtistRequestsService,
    private dialog: MatDialog,
  ) {}

  ngOnInit() {
    this.fetchPage(1, false);

    this.requestService.hasStatus('PENDING').subscribe({
      next: (result) => this.hasPendingRequest.set(result),
    });

    this.requestService.hasStatus('ACCEPTED').subscribe({
      next: (result) => this.hasAcceptedRequest.set(result),
    });
  }

  private fetchPage(pageNumber: number, append: boolean): void {
    this.isLoading.set(true);
    this.requestService.searchOwn({}, pageNumber, undefined).subscribe({
      next: (result) => {
        this.currentPage.set(result.currentPage);
        this.totalPages.set(result.totalPages);
        this.isLoading.set(false);
        this.ownedRequests.update((prev) =>
          append ? [...prev, ...result.content] : result.content,
        );
      },
      error: () => {
        this.isLoading.set(false);
      },
    });
  }

  loadMore(): void {
    if (!this.hasMorePages()) return;
    this.fetchPage(this.currentPage() + 1, true);
  }

  onAddClicked(): void {
    this.dialog.open(BecomeArtistModal, {
      width: '800px',
      maxWidth: '90vw',
      autoFocus: false,
    });
  }
}
