import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { spotifyFetch, simplifyTrack, sortTracks } from '@/lib/spotify';
import { LikedTracksResponse } from '@/lib/types';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.accessToken) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = parseInt(searchParams.get('offset') || '0');
    const sort = searchParams.get('sort') as 'oldest' | 'newest' | 'random' || 'random';

    const playlistId = params.id;
    
    // Fetch tracks from the playlist
    const response = await spotifyFetch<any>(
      `/playlists/${playlistId}/tracks?limit=${Math.min(limit, 100)}&offset=${offset}`
    );

    // Simplify the tracks (playlist tracks have a similar structure to liked tracks)
    const tracks = response.items
      .filter((item: any) => item.track) // Filter out null tracks
      .map((item: any) => ({
        ...simplifyTrack(item),
        // Override with playlist-specific data
        added_at: item.added_at,
      }));
    
    const sortedTracks = sortTracks(tracks, sort);

    const result: LikedTracksResponse = {
      tracks: sortedTracks,
      total: response.total,
      hasMore: offset + limit < response.total,
    };

    return NextResponse.json(result);
  } catch (error: any) {
    console.error('Error fetching playlist tracks:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch playlist tracks' },
      { status: 500 }
    );
  }
}

