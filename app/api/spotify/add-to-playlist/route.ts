import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { spotifyFetch } from '@/lib/spotify';
import { chunkArray } from '@/lib/batching';
import { AddToPlaylistResponse } from '@/lib/types';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.accessToken) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const { playlistId, uris }: { playlistId: string; uris: string[] } = await request.json();

    if (!playlistId || !uris || !Array.isArray(uris)) {
      return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
    }

    // Split into chunks of 100 (Spotify API limit for adding tracks)
    const chunks = chunkArray(uris, 100);
    let totalAdded = 0;

    for (const chunk of chunks) {
      try {
        await spotifyFetch(
          `/playlists/${playlistId}/tracks`,
          {
            method: 'POST',
            body: JSON.stringify({
              uris: chunk,
            }),
          }
        );
        totalAdded += chunk.length;
      } catch (error) {
        console.error('Error adding chunk to playlist:', error);
        // Continue with other chunks even if one fails
      }
    }

    const result: AddToPlaylistResponse = {
      added: totalAdded,
    };

    return NextResponse.json(result);
  } catch (error: any) {
    console.error('Error adding tracks to playlist:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to add tracks to playlist' },
      { status: 500 }
    );
  }
}

