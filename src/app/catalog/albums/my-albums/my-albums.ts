import { Component, computed, signal } from '@angular/core';
import { LikeService } from '../../likes/like-service';
import { AlbumService } from '../album-service';
import { AlbumShort } from '../models/album-short';
import { AlbumCard } from '../album-card/album-card';
import { BackButton } from '../../../shared/components/back-button/back-button';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { AddCard } from '../../../shared/components/add-card/add-card';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import {
  ConfirmActionModal,
  ConfirmActionData,
} from '../../../shared/components/confirm-delete-modal/confirm-action-modal';
import { NgxMatToastService } from 'ngx-mat-toast';

@Component({
  selector: 'eufonica-my-albums',
  imports: [AlbumCard, BackButton, MatButton, MatIcon, MatProgressSpinner, TranslatePipe, AddCard],
  templateUrl: './my-albums.html',
  styleUrl: './my-albums.css',
})
export class MyAlbums {
  private readonly ownedAlbums = signal<AlbumShort[]>([]);
  protected readonly ownedAlbums$ = this.ownedAlbums.asReadonly();

  private readonly isLoading = signal<boolean>(false);
  protected readonly isLoading$ = this.isLoading.asReadonly();

  private readonly totalPages = signal<number>(1);
  protected readonly hasMorePages = computed(() => this.currentPage() < this.totalPages());

  private readonly currentPage = signal<number>(1);

  constructor(
    private router: Router,
    private albumService: AlbumService,
    public likeService: LikeService,
    private dialog: MatDialog,
    private translate: TranslateService,
    private toast: NgxMatToastService,
  ) {}

  private fetchPage(pageNumber: number, append: boolean): void {
    this.isLoading.set(true);
    this.albumService.searchOwn({}, undefined, undefined).subscribe({
      next: (result) => {
        this.currentPage.set(result.currentPage);
        this.totalPages.set(result.totalPages);
        this.isLoading.set(false);
        this.ownedAlbums.update((prev) => (append ? [...prev, ...result.content] : result.content));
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

  onAddAlbum() {
    this.router.navigate(['/albums/publish']);
  }

  onDeleteClick(albumId: string): void {
    const dialogRef = this.dialog.open<ConfirmActionModal, ConfirmActionData, boolean>(
      ConfirmActionModal,
      {
        data: {
          title: this.translate.instant('catalog.albums.delete.title'),
          message: this.translate.instant('catalog.albums.delete.message'),
        },
      },
    );

    dialogRef.afterClosed().subscribe((confirmed) => {
      (document.activeElement as HTMLElement | null)?.blur();

      if (!confirmed) return;

      this.albumService.delete(albumId).subscribe({
        next: () => {
          this.toast.success(this.translate.instant('catalog.albums.delete.success'));
          this.ownedAlbums.update((current) => current.filter((album) => album.id !== albumId));
        },
      });
    });
  }
}
