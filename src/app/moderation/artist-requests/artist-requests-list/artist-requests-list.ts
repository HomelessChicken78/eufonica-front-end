import { Component, computed, signal } from '@angular/core';
import { ArtistRequestShort } from '../models/artist-request-short';
import { ArtistRequestsService } from '../artist-requests-service';
import { RequestStatus } from '../models/request-status';
import { AddCard } from '../../../shared/components/add-card/add-card';
import { ArtistRequestCard } from '../artist-request-card/artist-request-card';
import { BackButton } from '../../../shared/components/back-button/back-button';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { TranslatePipe } from '@ngx-translate/core';
import { Auth } from '../../../auth/auth';

@Component({
  selector: 'eufonica-artist-requests-list',
  imports: [
    ArtistRequestCard,
    BackButton,
    MatButton,
    MatIcon,
    MatProgressSpinner,
    TranslatePipe,
  ],
  templateUrl: './artist-requests-list.html',
  styleUrl: './artist-requests-list.css',
})
export class ArtistRequestsList {
  private readonly requests = signal<ArtistRequestShort[]>([]);
  protected readonly requests$ = this.requests.asReadonly();

  private readonly isLoading = signal(false);
  protected readonly isLoading$ = this.isLoading.asReadonly();

  private readonly totalPages = signal<number>(1);
  protected readonly hasMorePages = computed(() => this.currentPage() < this.totalPages());

  private readonly currentPage = signal<number>(1);

  constructor(
    protected auth: Auth,
    private requestService: ArtistRequestsService
  ) {}

  ngOnInit() {
    this.fetchPage(1, false);
  }

  private fetchPage(pageNumber: number, append: boolean): void {
    this.isLoading.set(true);
    this.requestService.search({}, undefined, pageNumber, undefined).subscribe({
      next: (result) => {
        this.currentPage.set(result.currentPage);
        this.totalPages.set(result.totalPages);
        this.isLoading.set(false);
        this.requests.update((prev) =>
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

  onEvaluated(event: { requestId: string; status: RequestStatus }): void {
    this.requests.update((current) => {
      return current.map((request) => {
        if (request.id === event.requestId)
          return { ...request, status: event.status };

        return request;
      });
    });
  }
}

