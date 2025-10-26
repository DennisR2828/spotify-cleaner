'use client';

import { useState } from 'react';
import { useSession, signOut } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { User, LogOut, Settings, ArrowLeft } from 'lucide-react';
import Image from 'next/image';

interface TopBarProps {
  totalTracks: number;
  sortBy: 'oldest' | 'newest' | 'random';
  onSortChange: (sort: 'oldest' | 'newest' | 'random') => void;
  onSettingsClick: () => void;
  playlistName?: string;
}

export function TopBar({ totalTracks, sortBy, onSortChange, onSettingsClick, playlistName }: TopBarProps) {
  const { data: session } = useSession();
  const router = useRouter();
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  if (!session?.user) return null;

  const handleSelectPlaylist = () => {
    window.location.href = '/select';
  };

  return (
    <div className="bg-gray-800/90 backdrop-blur-sm border-b border-gray-700 p-4">
      <div className="max-w-4xl mx-auto flex items-center justify-between">
        {/* Left side - Back button and Profile */}
        <div className="flex items-center space-x-3">
          {/* Back button */}
          <button
            onClick={handleSelectPlaylist}
            className="flex items-center space-x-2 px-3 py-2 hover:bg-gray-700 rounded-lg transition-colors text-gray-300 relative z-50"
            title="Select a different playlist"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="text-sm font-medium">Select Playlist</span>
          </button>

          <div className="relative">
            <button
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              className="flex items-center space-x-2 hover:bg-gray-700 rounded-lg p-2 transition-colors"
            >
              {session.user.image ? (
                <Image
                  src={session.user.image}
                  alt={session.user.name || 'User'}
                  width={32}
                  height={32}
                  className="rounded-full"
                />
              ) : (
                <div className="w-8 h-8 bg-gray-600 rounded-full flex items-center justify-center">
                  <User className="w-4 h-4" />
                </div>
              )}
              <span className="text-white font-medium hidden sm:block">
                {session.user.name || 'User'}
              </span>
            </button>

            {/* Profile dropdown */}
            {showProfileMenu && (
              <div className="absolute top-full left-0 mt-2 bg-gray-700 rounded-lg shadow-lg z-50 min-w-[200px]">
                <button
                  onClick={() => signOut()}
                  className="w-full flex items-center space-x-2 px-4 py-3 text-left hover:bg-gray-600 rounded-lg transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Center - Title and count */}
        <div className="flex flex-col items-center">
          <h1 className="text-lg font-semibold text-white">{playlistName || 'Spotify Cleaner'}</h1>
          <span className="text-sm text-gray-400">
            {totalTracks.toLocaleString()} tracks
          </span>
        </div>

        {/* Right side - Controls */}
        <div className="flex items-center space-x-3">
          {/* Sort dropdown */}
          <select
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value as 'oldest' | 'newest' | 'random')}
            className="bg-gray-700 border border-gray-600 text-white rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent"
          >
            <option value="random">Random</option>
            <option value="oldest">Oldest First</option>
            <option value="newest">Newest First</option>
          </select>

          {/* Settings button */}
          <button
            onClick={onSettingsClick}
            className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
          >
            <Settings className="w-5 h-5 text-gray-300" />
          </button>
        </div>
      </div>
    </div>
  );
}

