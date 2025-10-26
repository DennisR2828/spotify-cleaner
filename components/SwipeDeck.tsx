'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence, useMotionValue, useTransform } from 'framer-motion';
import { TrackCard } from './TrackCard';
import { SimplifiedTrack, SwipeHistory } from '@/lib/types';
import { Check, X } from 'lucide-react';

interface SwipeDeckProps {
  tracks: SimplifiedTrack[];
  onSwipeLeft: (track: SimplifiedTrack) => void;
  onSwipeRight: (track: SimplifiedTrack) => void;
  onSwipeMaybe?: (track: SimplifiedTrack) => void;
  onExhausted?: () => void;
  history: SwipeHistory[];
  onCurrentTrackChange?: (track: SimplifiedTrack | null) => void;
  onCurrentIndexChange?: (index: number) => void;
}

// Custom TrackCard wrapper that tracks drag state
function DraggableTrackCard({ 
  track, 
  onVote, 
  onDragChange 
}: { 
  track: SimplifiedTrack; 
  onVote: (direction: 'left' | 'right' | 'none') => void;
  onDragChange: (direction: 'left' | 'right' | null) => void;
}) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  
  // Transform values for rotation and opacity based on drag
  const rotate = useTransform(x, [-200, 200], [-30, 30]);
  const opacity = useTransform(x, [-200, -100, 0, 100, 200], [0, 1, 1, 1, 0]);
  const scale = useTransform(x, [-200, 0, 200], [0.8, 1, 0.8]);

  return (
    <motion.div
      style={{ 
        x,
        y,
        rotate,
        opacity,
        scale
      }}
      className="absolute inset-0 w-full h-full"
      drag
      dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
      dragElastic={0.1}
      onDrag={(event, info) => {
        // Update drag direction for indicators
        if (info.offset.x > 50) {
          onDragChange('right');
        } else if (info.offset.x < -50) {
          onDragChange('left');
        } else {
          onDragChange(null);
        }
      }}
      onDragEnd={(event, info) => {
        const threshold = 100;
        if (info.offset.x > threshold) {
          onVote('right');
        } else if (info.offset.x < -threshold) {
          onVote('left');
        } else {
          onVote('none');
        }
        onDragChange(null);
      }}
    >
      <TrackCard track={track} />
    </motion.div>
  );
}

export function SwipeDeck({
  tracks,
  onSwipeLeft,
  onSwipeRight,
  onSwipeMaybe,
  onExhausted,
  history,
  onCurrentTrackChange,
  onCurrentIndexChange,
}: SwipeDeckProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [lastSwipeDirection, setLastSwipeDirection] = useState<'left' | 'right' | null>(null);
  const [currentDragDirection, setCurrentDragDirection] = useState<'left' | 'right' | null>(null);

  const currentTrack = tracks[currentIndex];
  const nextTrack = tracks[currentIndex + 1];

  // Notify parent of current track changes
  // Add a small delay to ensure Spotify has started playing before UI updates
  useEffect(() => {
    const timer = setTimeout(() => {
      onCurrentTrackChange?.(currentTrack || null);
    }, 400); // Slightly more than the 300ms delay in SpotifyPlayback
    
    // Notify index changes immediately (used for progress tracking)
    onCurrentIndexChange?.(currentIndex);
    
    // Reset swipe direction when track changes
    setLastSwipeDirection(null);
    setCurrentDragDirection(null);
    
    return () => clearTimeout(timer);
  }, [currentTrack, currentIndex, onCurrentTrackChange, onCurrentIndexChange]);

  const handleVote = useCallback(
    (direction: 'left' | 'right' | 'none') => {
      if (!currentTrack) return;

      // Store the swipe direction for exit animation
      if (direction === 'left' || direction === 'right') {
        setLastSwipeDirection(direction);
      }

      // Add a small delay to let the animation play
      setTimeout(() => {
        if (direction === 'left') {
          onSwipeLeft(currentTrack);
        } else if (direction === 'right') {
          onSwipeRight(currentTrack);
        } else if (direction === 'none' && onSwipeMaybe) {
          onSwipeMaybe(currentTrack);
        }

        // Immediately advance to next track for most swipes (except maybe)
        if (direction !== 'none') {
          setCurrentIndex(prev => prev + 1);
        }
      }, 100);
    },
    [currentTrack, onSwipeLeft, onSwipeRight, onSwipeMaybe]
  );

  const handleDragChange = useCallback((direction: 'left' | 'right' | null) => {
    setCurrentDragDirection(direction);
  }, []);

  // Handle undo functionality
  useEffect(() => {
    if (history.length === 0 && currentIndex > 0) {
      setCurrentIndex(prev => Math.max(0, prev - 1));
    }
  }, [history.length]);

  // Check if we need to fetch more tracks
  useEffect(() => {
    if (currentIndex >= tracks.length - 10 && onExhausted) {
      onExhausted();
    }
  }, [currentIndex, tracks.length, onExhausted]);


  if (!currentTrack) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <h3 className="text-xl font-semibold text-gray-300 mb-2">
            No more tracks to swipe!
          </h3>
          <p className="text-gray-500">
            You've gone through all your liked songs.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 relative flex items-center justify-center overflow-visible bg-transparent">
      {/* Swipe indicators - positioned at screen edges */}
      {currentTrack && (
        <>
          {/* Left side - Remove indicator */}
          <motion.div 
            className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none z-30"
            initial={{ x: -200, opacity: 0, scale: 0.8 }}
            animate={{ 
              x: currentDragDirection === 'left' ? 0 : -200, 
              opacity: currentDragDirection === 'left' ? 1 : 0,
              scale: currentDragDirection === 'left' ? 1 : 0.8
            }}
            transition={{ duration: 0.2, ease: "easeOut" }}
          >
            <div className="bg-red-500 text-white px-8 py-6 rounded-2xl font-bold text-2xl flex items-center gap-4 shadow-2xl border-2 border-red-400">
              <X size={32} />
              REMOVE
            </div>
          </motion.div>
          
          {/* Right side - Keep indicator */}
          <motion.div 
            className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none z-30"
            initial={{ x: 200, opacity: 0, scale: 0.8 }}
            animate={{ 
              x: currentDragDirection === 'right' ? 0 : 200, 
              opacity: currentDragDirection === 'right' ? 1 : 0,
              scale: currentDragDirection === 'right' ? 1 : 0.8
            }}
            transition={{ duration: 0.2, ease: "easeOut" }}
          >
            <div className="bg-green-500 text-white px-8 py-6 rounded-2xl font-bold text-2xl flex items-center gap-4 shadow-2xl border-2 border-green-400">
              <Check size={32} />
              KEEP
            </div>
          </motion.div>
        </>
      )}

      {/* Card stack */}
      <div className="relative w-full max-w-sm mx-auto aspect-[3/4] min-h-[500px] overflow-visible">
        <AnimatePresence>
          {/* Next card (background) */}
          {nextTrack && (
            <motion.div
              key={`next-${currentIndex + 1}`}
              className="absolute inset-0"
              initial={{ scale: 0.8, opacity: 0, y: 20 }}
              animate={{ scale: 0.95, opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: "easeOut", delay: 0.1 }}
            >
              <TrackCard track={nextTrack} />
            </motion.div>
          )}

          {/* Current card (foreground) */}
          {currentTrack && (
            <motion.div
              key={currentTrack.id}
              className="absolute inset-0 z-10"
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ 
                x: lastSwipeDirection === 'left' ? -400 : lastSwipeDirection === 'right' ? 400 : 0, 
                opacity: 0, 
                scale: 0.8,
                rotate: lastSwipeDirection === 'left' ? -30 : lastSwipeDirection === 'right' ? 30 : 0,
                transition: { duration: 0.4, ease: "easeInOut" } 
              }}
              transition={{ duration: 0.3, ease: "easeOut" }}
            >
              <DraggableTrackCard 
                track={currentTrack} 
                onVote={handleVote} 
                onDragChange={handleDragChange}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
