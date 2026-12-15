import { Component, computed, signal } from '@angular/core';
import { ListenService } from '../listen-service';
import { Listen } from '../../models/listen';
import { ListenCard } from '../listen-card/listen-card';
import { BackButton } from '../../../shared/components/back-button/back-button';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'eufonica-listen-history',
  imports: [ListenCard, BackButton, MatButton, MatIcon, MatProgressSpinner, TranslatePipe],
  templateUrl: './listen-history.html',
  styleUrl: './listen-history.css',
})
export class ListenHistory {
  private readonly listens = signal<Listen[]>([]);
  protected readonly listens$ = this.listens.asReadonly();

  private readonly isLoading = signal(false);
  protected readonly isLoading$ = this.isLoading.asReadonly();

  private readonly totalPages = signal<number>(1);
  protected readonly hasMorePages = computed(() => this.currentPage() < this.totalPages());

  private readonly currentPage = signal<number>(1);

  constructor(private listenService: ListenService) {}

  private fetchPage(pageNumber: number, append: boolean): void {
    this.isLoading.set(true);
    this.listenService.getHistory(undefined, pageNumber).subscribe({
      next: (result) => {
        this.currentPage.set(result.currentPage);
        this.totalPages.set(result.totalPages);
        this.isLoading.set(false);
        this.listens.update((prev) => (append ? [...prev, ...result.content] : result.content));
      },
      error: () => {
        this.isLoading.set(false);
      },
    });
  }

  ngOnInit() {
    this.fetchPage(1, false);
  }

  loadMore(): void {
    if (!this.hasMorePages()) return;
    this.fetchPage(this.currentPage() + 1, true);
  }
}
