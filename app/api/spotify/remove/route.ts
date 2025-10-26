import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { spotifyFetch } from '@/lib/spotify';
import { chunkArray } from '@/lib/batching';
import { RemoveResponse } from '@/lib/types';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.accessToken) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const { ids }: { ids: string[] } = await request.json();

    if (!ids || !Array.isArray(ids)) {
      return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
    }

    // Split into chunks of 50 (Spotify API limit)
    const chunks = chunkArray(ids, 50);
    const removedIds: string[] = [];

    for (const chunk of chunks) {
      try {
        const idsParam = chunk.join(',');
        await spotifyFetch(`/me/tracks?ids=${idsParam}`, {
          method: 'DELETE',
        });
        removedIds.push(...chunk);
      } catch (error) {
        console.error('Error removing chunk:', error);
        // Continue with other chunks even if one fails
      }
    }

    const result: RemoveResponse = {
      removed: removedIds,
    };

    return NextResponse.json(result);
  } catch (error: any) {
    console.error('Error removing tracks:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to remove tracks' },
      { status: 500 }
    );
  }
}

