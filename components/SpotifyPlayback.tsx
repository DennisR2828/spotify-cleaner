'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import { SimplifiedTrack } from '@/lib/types';

interface SpotifyPlaybackProps {
  currentTrack: SimplifiedTrack | null;
  volume?: number;
  autoPlay?: boolean;
  onPlayerState?: (state: {
    isPlaying: boolean;
    position: number;
    duration: number;
  }) => void;
  onControlMethods?: (methods: {
    togglePlayPause: () => void;
    seekTo: (position: number) => void;
  }) => void;
}

export function SpotifyPlayback({ 
  currentTrack, 
  volume = 0.3, 
  autoPlay = true,
  onPlayerState,
  onControlMethods
}: SpotifyPlaybackProps) {
  const { data: session } = useSession();
  const playerRef = useRef<any>(null);
  const deviceIdRef = useRef<string | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const activateDevice = async (deviceId: string) => {
    if (!session?.accessToken) return;
    
    try {
      console.log('SpotifyPlayback: Activating device', deviceId);
      const response = await fetch('https://api.spotify.com/v1/me/player', {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${session.accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          device_ids: [deviceId],
          play: false, // Don't start playing immediately
        }),
      });
      
      if (response.ok) {
        console.log('SpotifyPlayback: Device activated successfully');
      } else {
        console.warn('SpotifyPlayback: Device activation failed, but continuing...');
      }
    } catch (err) {
      console.warn('SpotifyPlayback: Device activation error:', err);
    }
  };

  // Control methods
  const togglePlayPause = async () => {
    if (!playerRef.current || !isReady) return;
    
    try {
      if (isPlaying) {
        await playerRef.current.pause();
      } else {
        await playerRef.current.resume();
      }
    } catch (err) {
      console.error('Error toggling playback:', err);
    }
  };

  const seekTo = async (positionMs: number) => {
    if (!playerRef.current || !isReady) return;
    
    try {
      await playerRef.current.seek(positionMs);
      setPosition(positionMs);
    } catch (err) {
      console.error('Error seeking:', err);
    }
  };

  const setVolume = async (newVolume: number) => {
    if (!playerRef.current || !isReady) return;
    
    try {
      await playerRef.current.setVolume(newVolume);
    } catch (err) {
      console.error('Error setting volume:', err);
    }
  };


  const initializePlayer = useCallback(() => {
    console.log('SpotifyPlayback: Initializing player', {
      hasToken: !!session?.accessToken,
      tokenPreview: session?.accessToken?.substring(0, 20) + '...',
      hasPlayer: !!playerRef.current,
      spotifySDK: !!(window as any).Spotify
    });

    if (!session?.accessToken) {
      console.log('SpotifyPlayback: No access token available');
      return;
    }
    
    if (playerRef.current) {
      console.log('SpotifyPlayback: Player already initialized');
      return;
    }

    try {
      const player = new (window as any).Spotify.Player({
        name: 'Spotify Cleaner',
        getOAuthToken: (cb: (token: string) => void) => {
          console.log('SpotifyPlayback: Providing OAuth token');
          cb(session.accessToken!);
        },
        volume: volume,
      });

          player.addListener('ready', ({ device_id }: { device_id: string }) => {
            console.log('SpotifyPlayback: Player Ready with Device ID', device_id);
            deviceIdRef.current = device_id;
            setIsReady(true);
            setError(null);
            
            // Activate the device by transferring playback to it
            activateDevice(device_id);
          });

      player.addListener('not_ready', ({ device_id }: { device_id: string }) => {
        console.log('Device ID has gone offline', device_id);
        setIsReady(false);
      });

          player.addListener('player_state_changed', (state: any) => {
            if (state) {
              console.log('SpotifyPlayback: Player state changed', {
                paused: state.paused,
                position: state.position,
                duration: state.duration,
                track: state.track_window?.current_track?.name
              });
              
              setIsPlaying(!state.paused);
              
              // Only update position and duration if we have valid values
              // Reset if we're getting unreasonable values (likely cumulative from previous tracks)
              if (state.position !== undefined && state.position >= 0) {
                // If position is greater than 10 minutes, it's likely wrong
                if (state.position > 600000) { // 10 minutes in ms
                  console.log('SpotifyPlayback: Resetting position - value too large:', state.position);
                  setPosition(0);
                } else {
                  setPosition(state.position);
                }
              }
              
              if (state.duration !== undefined && state.duration > 0) {
                // If duration is greater than 20 minutes, it's likely wrong
                if (state.duration > 1200000) { // 20 minutes in ms
                  console.log('SpotifyPlayback: Resetting duration - value too large:', state.duration);
                  setDuration(0);
                } else {
                  setDuration(state.duration);
                }
              }
            }
          });

      player.addListener('initialization_error', ({ message }: { message: string }) => {
        console.error('Failed to initialize Spotify player:', message);
        setError(message);
      });

      player.addListener('authentication_error', ({ message }: { message: string }) => {
        console.error('Failed to authenticate Spotify player:', message);
        setError(message);
      });

      player.addListener('account_error', ({ message }: { message: string }) => {
        console.error('Failed to validate Spotify account:', message);
        setError(message);
      });

      player.addListener('playback_error', ({ message }: { message: string }) => {
        console.error('Failed to perform playback:', message);
        setError(message);
      });

      player.connect();

      playerRef.current = player;
    } catch (err) {
      console.error('Error initializing Spotify player:', err);
      setError('Failed to initialize player');
    }
  }, [session?.accessToken, volume]);

  // Load Spotify Web Playback SDK
  useEffect(() => {
    console.log('SpotifyPlayback: Loading SDK...');
    
    // Check if SDK is already loaded
    if ((window as any).Spotify) {
      console.log('SpotifyPlayback: SDK already loaded');
      initializePlayer();
      return;
    }

    // Set up the callback before loading the script
    (window as any).onSpotifyWebPlaybackSDKReady = () => {
      console.log('SpotifyPlayback: SDK ready via callback');
      initializePlayer();
    };

    const script = document.createElement('script');
    script.src = 'https://sdk.scdn.co/spotify-player.js';
    script.async = true;
    
    script.onload = () => {
      console.log('SpotifyPlayback: SDK script loaded');
      // Double check if we can initialize immediately
      if ((window as any).Spotify?.Player) {
        console.log('SpotifyPlayback: SDK ready immediately after load');
        initializePlayer();
      } else {
        console.log('SpotifyPlayback: Waiting for SDK ready callback');
      }
    };

    script.onerror = () => {
      console.error('SpotifyPlayback: Failed to load SDK');
      setError('Failed to load Spotify Web Playback SDK');
    };

    document.head.appendChild(script);

    return () => {
      if (playerRef.current) {
        playerRef.current.disconnect();
      }
      if (script.parentNode) {
        document.head.removeChild(script);
      }
      // Clean up the callback
      delete (window as any).onSpotifyWebPlaybackSDKReady;
    };
  }, [initializePlayer]);

  // Play track when currentTrack changes
  useEffect(() => {
    console.log('SpotifyPlayback: Track changed', {
      currentTrack: currentTrack?.name,
      currentTrackUri: currentTrack?.uri,
      hasPlayer: !!playerRef.current,
      isReady,
      hasToken: !!session?.accessToken,
      deviceId: deviceIdRef.current
    });

    // Reset position and duration when track changes
    setPosition(0);
    setDuration(0);
    setIsPlaying(false);
    
    // Force a small delay to ensure state is properly reset
    setTimeout(() => {
      setPosition(0);
      setDuration(0);
    }, 100);
    
    console.log('SpotifyPlayback: Reset position and duration for new track');

    if (!currentTrack) {
      console.log('SpotifyPlayback: No current track');
      return;
    }
    
    if (!playerRef.current) {
      console.log('SpotifyPlayback: Player not initialized');
      return;
    }
    
    if (!isReady) {
      console.log('SpotifyPlayback: Player not ready');
      return;
    }
    
    if (!session?.accessToken) {
      console.log('SpotifyPlayback: No access token');
      return;
    }
    
    if (!deviceIdRef.current) {
      console.log('SpotifyPlayback: No device ID');
      return;
    }

    const playTrack = async () => {
      console.log('SpotifyPlayback: Attempting to play', currentTrack.name);
      
      // Small delay to ensure device is fully activated
      await new Promise(resolve => setTimeout(resolve, 300));
      
      try {
        console.log('SpotifyPlayback: Making play request', {
          deviceId: deviceIdRef.current,
          trackUri: currentTrack.uri,
          endpoint: 'https://api.spotify.com/v1/me/player/play'
        });

        const response = await fetch('https://api.spotify.com/v1/me/player/play', {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${session.accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            device_id: deviceIdRef.current,
            uris: [currentTrack.uri],
            position_ms: 0, // Start from beginning
          }),
        });

        if (!response.ok) {
          const errorData = await response.json();
          console.error('Spotify API error:', errorData);
          setError(`Playback failed: ${errorData.error?.message || 'Unknown error'}`);
        } else {
          console.log('SpotifyPlayback: Successfully started playback');
        }
      } catch (err) {
        console.error('Error playing track:', err);
        setError(`Network error: ${err}`);
      }
    };

    if (autoPlay) {
      playTrack();
    }
  }, [currentTrack, isReady, session?.accessToken, autoPlay]);

  // Update volume when it changes
  useEffect(() => {
    if (playerRef.current && isReady) {
      playerRef.current.setVolume(volume);
    }
  }, [volume, isReady]);

  // Update position periodically when playing
  useEffect(() => {
    if (!isPlaying || !currentTrack) return;

    const interval = setInterval(() => {
      setPosition(prev => {
        // Only increment if we have a valid duration and haven't reached the end
        // Also ensure we don't exceed reasonable limits
        if (duration > 0 && prev < duration && prev < 1200000) { // Max 20 minutes
          return prev + 1000; // Update every second
        }
        return prev;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isPlaying, duration, currentTrack]);

  // Expose control methods to parent
  useEffect(() => {
    if (onControlMethods) {
      onControlMethods({
        togglePlayPause,
        seekTo
      });
    }
  }, [onControlMethods, togglePlayPause, seekTo]);

  // Notify parent of player state changes
  useEffect(() => {
    if (onPlayerState) {
      onPlayerState({
        isPlaying,
        position,
        duration
      });
    }
  }, [onPlayerState, isPlaying, position, duration]);

  // Debug info (remove this in production)
  if (process.env.NODE_ENV === 'development') {
    const formatTime = (ms: number) => {
      const minutes = Math.floor(ms / 60000);
      const seconds = Math.floor((ms % 60000) / 1000);
      return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    };
    
    return (
      <div className="fixed bottom-4 left-4 bg-black bg-opacity-75 text-white p-2 text-xs rounded z-50">
        <div>Track: {currentTrack?.name || 'None'}</div>
        <div>Position: {formatTime(position)} ({position}ms)</div>
        <div>Duration: {formatTime(duration)} ({duration}ms)</div>
        <div>Playing: {isPlaying ? 'Yes' : 'No'}</div>
        <div>Ready: {isReady ? 'Yes' : 'No'}</div>
      </div>
    );
  }

  // Don't render anything visible - this is just for playback control
  return null;
}
