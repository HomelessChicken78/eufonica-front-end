import { Component, computed, signal } from '@angular/core';
import { LikeService } from '../../likes/like-service';
import { AlbumService } from '../album-service';
import { AlbumShort } from '../models/album-short';

@Component({
  selector: 'eufonica-my-albums',
  imports: [],
  templateUrl: './my-albums.html',
  styleUrl: './my-albums.css',
})
export class MyAlbums {}
