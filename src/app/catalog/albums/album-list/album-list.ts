import { Component, computed, input } from '@angular/core';
import { AlbumShort } from '../models/album-short';
import { AlbumCard } from '../album-card/album-card';
import { AlbumService } from '../album-service';

@Component({
  selector: 'eufonica-album-list',
  imports: [AlbumCard],
  templateUrl: './album-list.html',
  styleUrl: './album-list.css',
})
export class AlbumList {
  constructor(private albumService: AlbumService) {}

  albums = computed(() => this.albumService.albumResults$()?.content ?? []);
}
