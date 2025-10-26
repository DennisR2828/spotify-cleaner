'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Music, Loader2, Play } from 'lucide-react';

interface Playlist {
  id: string;
  name: string;
  description: string | null;
  image: string | null;
  owner: string;
  totalTracks: number;
}

export function PlaylistSelector() {
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const { data: session, status } = useSession();

  // Redirect if not authenticated
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/');
    }
  }, [status, router]);

  useEffect(() => {
    fetchPlaylists();
  }, []);

  const fetchPlaylists = async () => {
    try {
      console.log('Fetching playlists...');
      const response = await fetch('/api/spotify/playlists');
      if (!response.ok) {
        throw new Error('Failed to fetch playlists');
      }
      const data = await response.json();
      console.log('Playlists fetched:', data.playlists?.length || 0, 'playlists');
      setPlaylists(data.playlists || []);
    } catch (err: any) {
      console.error('Error fetching playlists:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectPlaylist = (playlist: Playlist) => {
    router.push(`/swipe?playlist=${playlist.id}&name=${encodeURIComponent(playlist.name)}`);
  };

  const handleSelectLikedSongs = () => {
    router.push('/swipe?playlist=liked');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 mx-auto text-green-400 animate-spin mb-4" />
          <p className="text-gray-300">Loading your playlists...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center p-4">
        <div className="text-center">
          <p className="text-red-400 mb-4">{error}</p>
          <button
            onClick={fetchPlaylists}
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 p-4">
      <div className="max-w-4xl mx-auto pt-20">
        <div className="text-center mb-12">
          <Music className="w-16 h-16 mx-auto text-green-400 mb-4" />
          <h1 className="text-4xl font-bold text-white mb-2">Spotify Cleaner</h1>
          <p className="text-gray-300 text-lg">Choose what you want to clean up</p>
        </div>

        {/* Liked Songs Option */}
        <div className="mb-6">
          <button
            onClick={handleSelectLikedSongs}
            className="w-full bg-gradient-to-r from-green-600 to-green-500 hover:from-green-700 hover:to-green-600 text-white font-semibold py-6 px-6 rounded-xl transition-all duration-200 flex items-center gap-4 shadow-lg"
          >
            <Music className="w-8 h-8" />
            <div className="flex-1 text-left">
              <div className="text-xl font-bold">Liked Songs</div>
              <div className="text-sm text-green-100">Clean up your liked songs</div>
            </div>
            <Play className="w-6 h-6" />
          </button>
        </div>

        {/* Divider */}
        <div className="relative my-8">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-600"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-4 bg-gray-900 text-gray-400">or choose a playlist</span>
          </div>
        </div>

        {/* Playlists Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {playlists.map((playlist) => (
            <button
              key={playlist.id}
              onClick={() => handleSelectPlaylist(playlist)}
              className="bg-gray-800 hover:bg-gray-700 border border-gray-700 hover:border-green-500 rounded-xl p-4 transition-all duration-200 text-left group"
            >
              <div className="flex items-start gap-3">
                {playlist.image ? (
                  <img
                    src={playlist.image}
                    alt={playlist.name}
                    className="w-16 h-16 rounded-lg object-cover"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-lg bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center">
                    <Music className="w-8 h-8 text-white" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <h3 className="text-white font-semibold truncate mb-1 group-hover:text-green-400 transition-colors">
                    {playlist.name}
                  </h3>
                  <p className="text-gray-400 text-sm truncate">{playlist.owner}</p>
                  <p className="text-gray-500 text-xs mt-1">{playlist.totalTracks} songs</p>
                </div>
              </div>
            </button>
          ))}
        </div>

        {playlists.length === 0 && (
          <div className="text-center text-gray-400 mt-12">
            <p>No playlists found</p>
          </div>
        )}
      </div>
    </div>
  );
}

