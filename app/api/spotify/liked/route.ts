import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { spotifyFetch, simplifyTrack, sortTracks } from '@/lib/spotify';
import { LikedTracksResponse } from '@/lib/types';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.accessToken) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = parseInt(searchParams.get('offset') || '0');
    const sort = searchParams.get('sort') as 'oldest' | 'newest' | 'random' || 'random';

    const response = await spotifyFetch<any>(
      `/me/tracks?limit=${Math.min(limit, 50)}&offset=${offset}`
    );

    const tracks = response.items.map(simplifyTrack);
    const sortedTracks = sortTracks(tracks, sort);

    const result: LikedTracksResponse = {
      tracks: sortedTracks,
      total: response.total,
      hasMore: offset + limit < response.total,
    };

    return NextResponse.json(result);
  } catch (error: any) {
    console.error('Error fetching liked tracks:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch liked tracks' },
      { status: 500 }
    );
  }
}

