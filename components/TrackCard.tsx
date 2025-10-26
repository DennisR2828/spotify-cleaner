'use client';

import { SimplifiedTrack } from '@/lib/types';
import { motion } from 'framer-motion';
import Image from 'next/image';

interface TrackCardProps {
  track: SimplifiedTrack;
  style?: React.CSSProperties;
  onVote?: (direction: 'left' | 'right' | 'none') => void;
}

export function TrackCard({ track, style, onVote }: TrackCardProps) {
  const formatDate = (addedAt: string) => {
    const date = new Date(addedAt);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    return `${Math.floor(diffDays / 30)} months ago`;
  };

  return (
    <motion.div
      style={style}
      className="absolute inset-0 w-full h-full bg-gray-800 rounded-2xl shadow-2xl overflow-hidden border border-gray-600"
      initial={{ scale: 0.95, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ 
        x: 0, 
        opacity: 0, 
        scale: 0.8,
        transition: { duration: 0.3, ease: "easeInOut" } 
      }}
      whileTap={{ scale: 0.95 }}
    >
      <div className="relative w-full h-full">
        {/* Background Image */}
        <div className="absolute inset-0 w-full h-full">
          {track.image ? (
            <Image
              src={track.image}
              alt={track.name}
              fill
              className="object-cover opacity-20"
              unoptimized
              sizes="(max-width: 500px) 100vw, 500px"
              onError={(e) => {
                console.log('Image failed to load:', track.image);
                e.currentTarget.style.display = 'none';
              }}
              onLoad={() => {
                console.log('Image loaded successfully:', track.image);
              }}
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 opacity-40" />
          )}
        </div>

        {/* Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

        {/* Content */}
        <div className="relative z-10 h-full flex flex-col justify-end p-6">
          <div className="space-y-4">
            <div>
              <h2 className="text-2xl font-bold text-white mb-2 leading-tight">
                {track.name}
              </h2>
              <p className="text-gray-300 text-lg">
                {track.artistsText}
              </p>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-400">
                Added {formatDate(track.added_at)}
              </span>
            </div>
          </div>
        </div>

      </div>
    </motion.div>
  );
}
