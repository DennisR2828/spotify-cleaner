'use client';

import React, { useState, useCallback, useEffect } from 'react';
import { SimplifiedTrack } from '@/lib/types';
import { SpotifyPlayback } from './SpotifyPlayback';
import { AudioControls } from './AudioControls';

interface SpotifyPlayerProps {
  currentTrack: SimplifiedTrack | null;
  volume?: number;
  autoPlay?: boolean;
  showControls?: boolean;
}

export function SpotifyPlayer({
  currentTrack,
  volume = 0.3,
  autoPlay = true,
  showControls = true
}: SpotifyPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const [controlMethods, setControlMethods] = useState<{
    togglePlayPause: () => void;
    seekTo: (position: number) => void;
  } | null>(null);

  // Reset state when track changes
  const handleTrackChange = useCallback(() => {
    setPosition(0);
    setDuration(0);
    setIsPlaying(false);
  }, []);

  // Track changes
  useEffect(() => {
    handleTrackChange();
  }, [currentTrack, handleTrackChange]);

  const handleControlMethods = useCallback((methods: any) => {
    setControlMethods(methods);
  }, []);

  const handlePlayerState = useCallback((state: {
    isPlaying: boolean;
    position: number;
    duration: number;
  }) => {
    setIsPlaying(state.isPlaying);
    setPosition(state.position);
    setDuration(state.duration);
  }, []);

  const handlePlayPause = () => {
    if (controlMethods) {
      controlMethods.togglePlayPause();
    }
  };

  const handleSeek = (position: number) => {
    if (controlMethods) {
      controlMethods.seekTo(position);
    }
  };


  return (
    <>
      <SpotifyPlayback
        currentTrack={currentTrack}
        volume={volume}
        autoPlay={autoPlay}
        onPlayerState={handlePlayerState}
        onControlMethods={handleControlMethods}
      />
      
      {showControls && currentTrack && (
        <AudioControls
          isPlaying={isPlaying}
          position={position}
          duration={duration}
          onPlayPause={handlePlayPause}
          onSeek={handleSeek}
          disabled={!controlMethods}
        />
      )}
    </>
  );
}
