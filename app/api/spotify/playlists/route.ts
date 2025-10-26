import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { spotifyFetch } from '@/lib/spotify';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.accessToken) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    // Fetch user's playlists
    const response = await spotifyFetch<any>('/me/playlists?limit=50');
    
    // Transform playlists to a simpler format
    const playlists = response.items.map((playlist: any) => ({
      id: playlist.id,
      name: playlist.name,
      description: playlist.description,
      image: playlist.images && playlist.images.length > 0 ? playlist.images[0].url : null,
      owner: playlist.owner.display_name || playlist.owner.id,
      totalTracks: playlist.tracks.total,
      snapshotId: playlist.snapshot_id,
    }));

    return NextResponse.json({ playlists });
  } catch (error: any) {
    console.error('Error fetching playlists:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch playlists' },
      { status: 500 }
    );
  }
}

