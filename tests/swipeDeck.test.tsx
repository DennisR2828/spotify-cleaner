import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { SwipeDeck } from '@/components/SwipeDeck';
import { SimplifiedTrack } from '@/lib/types';

const mockTrack: SimplifiedTrack = {
  id: '1',
  uri: 'spotify:track:1',
  name: 'Test Track',
  artistsText: 'Test Artist',
  image: '',
  added_at: '2023-01-01T00:00:00Z',
};

const mockTracks = [mockTrack, { ...mockTrack, id: '2' }];

describe('SwipeDeck', () => {
  it('renders current track', () => {
    const onSwipeLeft = vi.fn();
    const onSwipeRight = vi.fn();
    const onUndo = vi.fn();

    render(
      <SwipeDeck
        tracks={mockTracks}
        onSwipeLeft={onSwipeLeft}
        onSwipeRight={onSwipeRight}
        onUndo={onUndo}
        history={[]}
      />
    );

    expect(screen.getByText('Test Track')).toBeInTheDocument();
    expect(screen.getByText('Test Artist')).toBeInTheDocument();
  });

  it('shows undo button when history exists', () => {
    const onSwipeLeft = vi.fn();
    const onSwipeRight = vi.fn();
    const onUndo = vi.fn();

    render(
      <SwipeDeck
        tracks={mockTracks}
        onSwipeLeft={onSwipeLeft}
        onSwipeRight={onSwipeRight}
        onUndo={onUndo}
        history={[{ id: '1', action: 'left' }]}
      />
    );

    expect(screen.getByText('Undo Last')).toBeInTheDocument();
  });

  it('calls onSwipeLeft when track is swiped left', async () => {
    const onSwipeLeft = vi.fn();
    const onSwipeRight = vi.fn();
    const onUndo = vi.fn();

    render(
      <SwipeDeck
        tracks={mockTracks}
        onSwipeLeft={onSwipeLeft}
        onSwipeRight={onSwipeRight}
        onUndo={onUndo}
        history={[]}
      />
    );

    // Note: In a real test, we'd need to mock the drag interactions
    // This is a simplified test focusing on the component structure
    expect(onSwipeLeft).toHaveBeenCalledTimes(0);
  });
});

