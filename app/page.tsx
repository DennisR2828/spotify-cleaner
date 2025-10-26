'use client';

import { useSession, signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Music, Heart, RefreshCw } from 'lucide-react';

export default function HomePage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (session) {
      router.push('/swipe');
    }
  }, [session, router]);

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-900 via-gray-900 to-green-800 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-400"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-900 via-gray-900 to-green-800 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-gray-800 rounded-2xl p-8 text-center shadow-2xl">
        <div className="mb-8">
          <Music className="w-16 h-16 mx-auto text-green-400 mb-4" />
          <h1 className="text-3xl font-bold text-white mb-2">Spotify Cleaner</h1>
          <p className="text-gray-300">
            Clean up your Liked Songs with a Tinder-style swipe interface
          </p>
        </div>

        <div className="space-y-4 mb-8">
          <div className="flex items-center text-gray-300">
            <Heart className="w-5 h-5 mr-3 text-red-400" />
            <span>Swipe right to keep songs</span>
          </div>
          <div className="flex items-center text-gray-300">
            <RefreshCw className="w-5 h-5 mr-3 text-orange-400" />
            <span>Swipe left to remove from Liked Songs</span>
          </div>
        </div>

        <button
          onClick={() => signIn('spotify')}
          className="w-full bg-green-500 hover:bg-green-600 text-white font-semibold py-4 px-6 rounded-xl transition-colors duration-200 flex items-center justify-center gap-3"
        >
          <Music className="w-5 h-5" />
          Connect with Spotify
        </button>

        <p className="text-sm text-gray-400 mt-4">
          We'll need access to read and modify your liked songs
        </p>
      </div>
    </div>
  );
}

