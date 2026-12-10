export interface PlaylistEntryRepositionResponse {
  movedEntryId: string;

  newRankOrder: number;

  cascadeChanges: PlaylistEntryCascadeReposition[];
}

export interface PlaylistEntryCascadeReposition {
  entryId: string;

  newRankOrder: number;
}
