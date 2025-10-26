'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { TopBar } from '@/components/TopBar';
import { SwipeDeck } from '@/components/SwipeDeck';
import { BottomBar } from '@/components/BottomBar';
import { SettingsModal } from '@/components/SettingsModal';
import { Loading } from '@/components/Loading';
import { SpotifyPlayer } from '@/components/SpotifyPlayer';
import { ReviewSidebar } from '@/components/ReviewSidebar';
import { ReviewModal } from '@/components/ReviewModal';
import { SimplifiedTrack, SwipeHistory, Settings, SpotifyProfile } from '@/lib/types';

interface ReviewDecision {
  track: SimplifiedTrack;
  decision: 'keep' | 'remove';
  timestamp: number;
}

const DEFAULT_SETTINGS: Settings = {
  batchSize: 20,
  addToKeepPlaylist: false,
  confirmDialogs: true,
};

export default function SwipePage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  // State management
  const [tracks, setTracks] = useState<SimplifiedTrack[]>([]);
  const [totalTracks, setTotalTracks] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [offset, setOffset] = useState(0);
  
  // Swipe state
  const [toRemove, setToRemove] = useState<string[]>([]);
  const [toAddToKeep, setToAddToKeep] = useState<string[]>([]);
  const [history, setHistory] = useState<SwipeHistory[]>([]);
  const [isApplying, setIsApplying] = useState(false);
  
  // Settings
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [showSettings, setShowSettings] = useState(false);
  const [sortBy, setSortBy] = useState<'oldest' | 'newest' | 'random'>('random');
  
  // User profile
  const [profile, setProfile] = useState<SpotifyProfile | null>(null);
  
  // Current track tracking
  const [currentTrack, setCurrentTrack] = useState<SimplifiedTrack | null>(null);
  
  // Playlist/context tracking
  const [playlistId, setPlaylistId] = useState<string | null>(null);
  const [playlistName, setPlaylistName] = useState<string>('Liked Songs');
  const [isPlaylist, setIsPlaylist] = useState(false);
  
  // Review functionality
  const [reviewDecisions, setReviewDecisions] = useState<ReviewDecision[]>([]);
  const [pendingDecisions, setPendingDecisions] = useState<ReviewDecision[]>([]);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  // Fetch tracks - MUST be defined before any useEffect that uses it
  const fetchTracks = useCallback(async (newOffset: number = 0, append: boolean = false, usePlaylistId?: string | null) => {
    if (!session) return;

    try {
      setError(null);
      
      // Determine which API to call - use the passed parameter or fall back to state
      const targetPlaylistId = usePlaylistId !== undefined ? usePlaylistId : playlistId;
      const targetIsPlaylist = usePlaylistId !== undefined ? !!usePlaylistId : isPlaylist;
      
      let apiUrl = '/api/spotify/liked';
      if (targetIsPlaylist && targetPlaylistId) {
        apiUrl = `/api/spotify/playlist/${targetPlaylistId}`;
        console.log('Fetching tracks from playlist:', targetPlaylistId);
      } else {
        console.log('Fetching tracks from liked songs');
      }
      
      const response = await fetch(
        `${apiUrl}?limit=50&offset=${newOffset}&sort=${sortBy}`
      );
      
      if (!response.ok) {
        throw new Error('Failed to fetch tracks');
      }

      const data = await response.json();
      
      if (append) {
        setTracks(prev => [...prev, ...data.tracks]);
      } else {
        setTracks(data.tracks);
      }
      
      setTotalTracks(data.total);
      setOffset(newOffset + data.tracks.length);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [session, sortBy, isPlaylist, playlistId]);

  // Redirect if not authenticated
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/');
    }
  }, [status, router]);

  // Read URL parameters on mount and trigger fetch
  useEffect(() => {
    if (typeof window !== 'undefined' && session) {
      const params = new URLSearchParams(window.location.search);
      const playlistParam = params.get('playlist');
      const nameParam = params.get('name');
      
      // Determine context first
      let isPlaylistMode = false;
      let currentPlaylistId = null;
      let currentPlaylistName = 'Liked Songs';
      
      if (playlistParam) {
        if (playlistParam === 'liked') {
          isPlaylistMode = false;
          currentPlaylistName = 'Liked Songs';
        } else {
          isPlaylistMode = true;
          currentPlaylistId = playlistParam;
          currentPlaylistName = nameParam ? decodeURIComponent(nameParam) : 'Playlist';
        }
      }
      
      // Update state for UI
      setIsPlaylist(isPlaylistMode);
      setPlaylistId(currentPlaylistId);
      setPlaylistName(currentPlaylistName);
      
      // Trigger initial fetch with the correct playlist ID passed directly
      if (loading) {
        console.log('Initializing fetch with playlist:', currentPlaylistId);
        fetchTracks(0, false, currentPlaylistId);
      }
    }
  }, [session, loading, fetchTracks]);

  // Load settings from localStorage
  useEffect(() => {
    const savedSettings = localStorage.getItem('spotify-cleaner-settings');
    if (savedSettings) {
      setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(savedSettings) });
    }
  }, []);

  // Fetch user profile
  useEffect(() => {
    if (session) {
      fetch('/api/spotify/me')
        .then(res => res.json())
        .then(data => setProfile(data))
        .catch(console.error);
    }
  }, [session]);

  // Refetch when sort changes
  useEffect(() => {
    if (session && !loading) {
      setLoading(true);
      setOffset(0);
      fetchTracks(0, false);
    }
  }, [sortBy]);

  // Swipe handlers
  const handleSwipeLeft = useCallback((track: SimplifiedTrack) => {
    setToRemove(prev => [...prev, track.id]);
    setHistory(prev => [...prev, { id: track.id, action: 'left' }]);
    setReviewDecisions(prev => [...prev, { 
      track, 
      decision: 'remove', 
      timestamp: Date.now() 
    }]);
    setPendingDecisions(prev => [...prev, { 
      track, 
      decision: 'remove', 
      timestamp: Date.now() 
    }]);
  }, []);

  const handleSwipeRight = useCallback((track: SimplifiedTrack) => {
    if (settings.addToKeepPlaylist) {
      setToAddToKeep(prev => [...prev, track.uri]);
    }
    setHistory(prev => [...prev, { id: track.id, action: 'right' }]);
    setReviewDecisions(prev => [...prev, { 
      track, 
      decision: 'keep', 
      timestamp: Date.now() 
    }]);
    setPendingDecisions(prev => [...prev, { 
      track, 
      decision: 'keep', 
      timestamp: Date.now() 
    }]);
  }, [settings.addToKeepPlaylist]);

  const handleUndo = useCallback(() => {
    if (history.length === 0) return;

    const lastAction = history[history.length - 1];
    setHistory(prev => prev.slice(0, -1));
    setReviewDecisions(prev => prev.slice(0, -1));
    setPendingDecisions(prev => prev.slice(0, -1));

    if (lastAction.action === 'left') {
      setToRemove(prev => prev.filter(id => id !== lastAction.id));
      // Add track to the end of the queue instead of the beginning
      const track = tracks.find(t => t.id === lastAction.id);
      if (track) {
        setTracks(prev => [...prev.filter(t => t.id !== lastAction.id), track]);
      }
    } else if (lastAction.action === 'right' && settings.addToKeepPlaylist) {
      const track = tracks.find(t => t.id === lastAction.id);
      if (track) {
        setToAddToKeep(prev => prev.filter(uri => uri !== track.uri));
        // Add track to the end of the queue for consistency
        setTracks(prev => [...prev.filter(t => t.id !== lastAction.id), track]);
      }
    }
  }, [history, tracks, settings.addToKeepPlaylist]);

  // Apply changes
  const handleApplyChanges = useCallback(async () => {
    if (toRemove.length === 0 && toAddToKeep.length === 0) return;

    if (settings.confirmDialogs) {
      const confirmed = confirm(
        `Are you sure you want to apply these changes?\n\n` +
        `• Remove ${toRemove.length} tracks from Liked Songs\n` +
        `${toAddToKeep.length > 0 ? `• Add ${toAddToKeep.length} tracks to Keep playlist\n` : ''}` +
        `\nThis action cannot be undone.`
      );
      if (!confirmed) return;
    }

    setIsApplying(true);

    try {
      const promises = [];

      if (toRemove.length > 0) {
        promises.push(
          fetch('/api/spotify/remove', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ids: toRemove }),
          })
        );
      }

      let keepPlaylistId: string | null = null;
      if (toAddToKeep.length > 0 && settings.addToKeepPlaylist) {
        const keepPlaylistResponse = await fetch('/api/spotify/ensure-keep-playlist', {
          method: 'POST',
        });
        const keepPlaylistData = await keepPlaylistResponse.json();
        keepPlaylistId = keepPlaylistData.playlistId;

        promises.push(
          fetch('/api/spotify/add-to-playlist', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
              playlistId: keepPlaylistId, 
              uris: toAddToKeep 
            }),
          })
        );
      }

      await Promise.all(promises);

      // Clear state
      setToRemove([]);
      setToAddToKeep([]);
      setHistory([]);

      // Show success message
      alert('Changes applied successfully!');

    } catch (error) {
      console.error('Error applying changes:', error);
      alert('Failed to apply changes. Please try again.');
    } finally {
      setIsApplying(false);
    }
  }, [toRemove, toAddToKeep, settings.confirmDialogs, settings.addToKeepPlaylist]);

  // Handle exhausted tracks
  const handleExhausted = useCallback(() => {
    if (offset < totalTracks) {
      fetchTracks(offset, true);
    }
  }, [offset, totalTracks, fetchTracks]);

  // Save settings
  const handleSaveSettings = useCallback((newSettings: Settings) => {
    setSettings(newSettings);
    localStorage.setItem('spotify-cleaner-settings', JSON.stringify(newSettings));
  }, []);

  // Review functionality handlers
  const handleReviewUndo = useCallback((index: number) => {
    const decision = pendingDecisions[index];
    if (!decision) return;

    // Remove from both review and pending decisions
    setReviewDecisions(prev => prev.filter((_, i) => i !== index));
    setPendingDecisions(prev => prev.filter((_, i) => i !== index));
    
    // Don't affect the current track queue - just remove from pending decisions
    // The track will come back around naturally in the queue
  }, [pendingDecisions]);

  const handleUpdateDecision = useCallback((index: number, newDecision: 'keep' | 'remove') => {
    setReviewDecisions(prev => prev.map((decision, i) => 
      i === index ? { ...decision, decision: newDecision } : decision
    ));
    setPendingDecisions(prev => prev.map((decision, i) => 
      i === index ? { ...decision, decision: newDecision } : decision
    ));

    // Don't immediately affect the main state - just update pending decisions
    // Changes will be applied when user confirms
  }, []);

  const handleStartOver = useCallback(() => {
    setReviewDecisions([]);
    setPendingDecisions([]);
    setToRemove([]);
    setToAddToKeep([]);
    setHistory([]);
    setCurrentIndex(0);
    setShowReviewModal(false);
  }, []);

  const handleConfirmChanges = useCallback(() => {
    // Apply pending decisions to main state
    const newToRemove: string[] = [];
    const newToAddToKeep: string[] = [];
    
    pendingDecisions.forEach(decision => {
      if (decision.decision === 'remove') {
        newToRemove.push(decision.track.id);
      } else if (decision.decision === 'keep' && settings.addToKeepPlaylist) {
        newToAddToKeep.push(decision.track.uri);
      }
    });

    setToRemove(prev => [...prev, ...newToRemove]);
    setToAddToKeep(prev => [...prev, ...newToAddToKeep]);
    setPendingDecisions([]);
    setShowReviewModal(false);
    handleApplyChanges();
  }, [pendingDecisions, settings.addToKeepPlaylist, handleApplyChanges]);

  if (status === 'loading' || loading) {
    const loadingMessage = playlistName 
      ? `Loading ${playlistName.toLowerCase()}...`
      : 'Loading your library...';
    return <Loading message={loadingMessage} />;
  }

  if (error) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-400 mb-4">Error: {error}</p>
          <button
            onClick={() => {
              setError(null);
              setLoading(true);
              fetchTracks(0, false);
            }}
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden">
      {/* Dynamic Background */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-all duration-1000 ease-out"
        style={{
          backgroundImage: currentTrack?.image ? `url(${currentTrack.image})` : 'linear-gradient(135deg, #1f2937 0%, #111827 100%)',
          filter: currentTrack?.image ? 'blur(20px) brightness(0.6)' : 'none',
          transform: currentTrack?.image ? 'scale(1.05)' : 'scale(1)',
        }}
      />
      
      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-gray-900/60 via-gray-900/40 to-gray-900/70" />
      
      {/* Content */}
      <div className="relative z-10 flex flex-col min-h-screen">
        <TopBar
          totalTracks={totalTracks}
          sortBy={sortBy}
          onSortChange={setSortBy}
          onSettingsClick={() => setShowSettings(true)}
          playlistName={playlistName}
        />
      
      <SwipeDeck
        tracks={tracks}
        onSwipeLeft={handleSwipeLeft}
        onSwipeRight={handleSwipeRight}
        onExhausted={handleExhausted}
        history={history}
        onCurrentTrackChange={setCurrentTrack}
        onCurrentIndexChange={setCurrentIndex}
      />
      
      {/* Spotify Player Component with Controls */}
      <SpotifyPlayer 
        currentTrack={currentTrack} 
        showControls={true}
        autoPlay={true}
        volume={0.3}
      />
      
      <BottomBar
        onSwipeLeft={() => {
          if (currentTrack) handleSwipeLeft(currentTrack);
        }}
        onSwipeRight={() => {
          if (currentTrack) handleSwipeRight(currentTrack);
        }}
      />

      <SettingsModal
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        settings={settings}
        onSave={handleSaveSettings}
      />

      {/* Review Sidebar */}
      <ReviewSidebar
        decisions={pendingDecisions}
        onUndo={handleReviewUndo}
        onOpenFullReview={() => setShowReviewModal(true)}
        totalTracks={totalTracks}
        currentIndex={currentIndex}
      />

      {/* Review Modal */}
      <ReviewModal
        isOpen={showReviewModal}
        onClose={() => setShowReviewModal(false)}
        decisions={pendingDecisions}
        onUpdateDecision={handleUpdateDecision}
        onConfirmChanges={handleConfirmChanges}
        onStartOver={handleStartOver}
      />
      </div>
    </div>
  );
}
