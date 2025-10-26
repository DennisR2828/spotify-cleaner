export interface SpotifyTrack {
  id: string;
  uri: string;
  name: string;
  artists: Array<{
    id: string;
    name: string;
  }>;
  album: {
    images: Array<{
      url: string;
      height: number;
      width: number;
    }>;
    name: string;
  };
  added_at: string;
}

export interface SimplifiedTrack {
  id: string;
  uri: string;
  name: string;
  artistsText: string;
  image: string;
  added_at: string;
}

export interface SpotifyProfile {
  id: string;
  display_name: string;
  images: Array<{
    url: string;
    height: number;
    width: number;
  }>;
}

export interface SwipeHistory {
  id: string;
  action: 'left' | 'right' | 'maybe';
}

export interface Settings {
  batchSize: number;
  addToKeepPlaylist: boolean;
  confirmDialogs: boolean;
}

export interface ApiResponse<T> {
  data?: T;
  error?: string;
}

export interface LikedTracksResponse {
  tracks: SimplifiedTrack[];
  total: number;
  hasMore: boolean;
}

export interface RemoveResponse {
  removed: string[];
}

export interface AddToPlaylistResponse {
  added: number;
}

export interface EnsurePlaylistResponse {
  playlistId: string;
}

