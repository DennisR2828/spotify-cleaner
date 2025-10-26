import { getServerSession } from 'next-auth';
import { authOptions } from './auth';
import axios, { AxiosResponse } from 'axios';
import { handleRateLimit, sleep } from './batching';

const SPOTIFY_API_BASE = 'https://api.spotify.com/v1';

export async function getAccessToken() {
  const session = await getServerSession(authOptions);
  
  if (!session?.accessToken) {
    throw new Error('No valid access token');
  }

  // Check if token is expired and needs refresh
  if (session.expiresAt && Date.now() >= session.expiresAt * 1000) {
    throw new Error('Access token expired');
  }

  return session.accessToken;
}

export async function spotifyFetch<T = any>(
  path: string,
  options: RequestInit = {},
  retryCount: number = 0
): Promise<T> {
  const accessToken = await getAccessToken();
  const url = `${SPOTIFY_API_BASE}${path}`;

  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('Unauthorized - token may be invalid');
      }

      if (response.status === 429) {
        const retryAfter = response.headers.get('Retry-After');
        const waitTime = retryAfter ? parseInt(retryAfter) * 1000 : Math.pow(2, retryCount) * 1000;
        
        if (retryCount < 3) {
          console.log(`Rate limited, waiting ${waitTime}ms before retry ${retryCount + 1}`);
          await sleep(waitTime);
          return spotifyFetch<T>(path, options, retryCount + 1);
        }
      }

      throw new Error(`Spotify API error: ${response.status} ${response.statusText}`);
    }

    return await response.json();
  } catch (error: any) {
    if (error.message.includes('Rate limited')) {
      if (retryCount < 3) {
        await sleep(Math.pow(2, retryCount) * 1000);
        return spotifyFetch<T>(path, options, retryCount + 1);
      }
    }
    throw error;
  }
}

export function simplifyTrack(track: any) {
  // Handle both liked tracks and playlist tracks structure
  const trackData = track.track || track;
  
  // Get the largest available image (usually index 0 is largest)
  const images = trackData.album?.images || [];
  const imageUrl = images.length > 0 ? images[0].url : null;
  
  // Debug log to see what we're getting
  if (process.env.NODE_ENV === 'development') {
    console.log(`Track: ${trackData.name}, Images:`, images.map((img: any) => img.url));
  }
  
  return {
    id: trackData.id,
    uri: trackData.uri,
    name: trackData.name,
    artistsText: trackData.artists.map((a: any) => a.name).join(', '),
    image: imageUrl,
    added_at: track.added_at || track.addedAt,
  };
}

export function sortTracks(tracks: any[], sortBy: 'oldest' | 'newest' | 'random' = 'random') {
  if (sortBy === 'random') {
    // Fisher-Yates shuffle algorithm
    const shuffled = [...tracks];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }
  
  return [...tracks].sort((a, b) => {
    const dateA = new Date(a.added_at).getTime();
    const dateB = new Date(b.added_at).getTime();
    return sortBy === 'oldest' ? dateA - dateB : dateB - dateA;
  });
}
