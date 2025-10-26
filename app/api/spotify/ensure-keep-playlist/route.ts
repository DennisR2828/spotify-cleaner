import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { spotifyFetch } from '@/lib/spotify';
import { EnsurePlaylistResponse } from '@/lib/types';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.accessToken) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const playlistName = process.env.KEEP_PLAYLIST_NAME || 'Keep from Swipe';
    
    // Get user's playlists to check if it already exists
    const playlistsResponse = await spotifyFetch('/me/playlists?limit=50');
    const existingPlaylist = playlistsResponse.items.find(
      (playlist: any) => playlist.name === playlistName
    );

    if (existingPlaylist) {
      const result: EnsurePlaylistResponse = {
        playlistId: existingPlaylist.id,
      };
      return NextResponse.json(result);
    }

    // Get user ID
    const userProfile = await spotifyFetch('/me');
    
    // Create new playlist
    const newPlaylist = await spotifyFetch(
      `/users/${userProfile.id}/playlists`,
      {
        method: 'POST',
        body: JSON.stringify({
          name: playlistName,
          description: 'Tracks kept from Spotify Cleaner swipe session',
          public: false,
        }),
      }
    );

    const result: EnsurePlaylistResponse = {
      playlistId: newPlaylist.id,
    };

    return NextResponse.json(result);
  } catch (error: any) {
    console.error('Error ensuring keep playlist:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to ensure keep playlist' },
      { status: 500 }
    );
  }
}

