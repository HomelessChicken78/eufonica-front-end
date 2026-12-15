import { Component } from '@angular/core';

export interface AddSongsToAlbumModalData {
  artistIds: string[];
}

@Component({
  selector: 'eufonica-add-songs-to-album-modal',
  imports: [],
  templateUrl: './add-songs-to-album-modal.html',
  styleUrl: './add-songs-to-album-modal.css',
})
export class AddSongsToAlbumModal {}
