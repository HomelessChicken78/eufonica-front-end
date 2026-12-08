import { Component, input } from '@angular/core';
import { AlbumShort } from '../models/album-short';
import { AlbumCard } from '../album-card/album-card';

@Component({
  selector: 'eufonica-album-list',
  imports: [AlbumCard],
  templateUrl: './album-list.html',
  styleUrl: './album-list.css',
})
export class AlbumList {
  albums = input<AlbumShort[]>([]);
}
