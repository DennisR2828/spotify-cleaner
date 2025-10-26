'use client';

import { Trash2, Heart, HelpCircle } from 'lucide-react';

interface BottomBarProps {
  onSwipeLeft: () => void;
  onSwipeRight: () => void;
  onSwipeMaybe?: () => void;
}

export function BottomBar({
  onSwipeLeft,
  onSwipeRight,
  onSwipeMaybe,
}: BottomBarProps) {

  return (
    <div className="bg-gray-800/90 backdrop-blur-sm border-t border-gray-700 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Action buttons */}
        <div className="flex items-center justify-center space-x-6 mb-4">
          {/* Swipe Left / Remove */}
          <button
            onClick={onSwipeLeft}
            className="flex flex-col items-center space-y-2 p-4 bg-red-500 hover:bg-red-600 rounded-full transition-colors duration-200"
          >
            <Trash2 className="w-6 h-6 text-white" />
            <span className="text-xs text-white font-medium">Remove</span>
          </button>

          {/* Maybe button (optional) */}
          {onSwipeMaybe && (
            <button
              onClick={onSwipeMaybe}
              className="flex flex-col items-center space-y-2 p-4 bg-yellow-500 hover:bg-yellow-600 rounded-full transition-colors duration-200"
            >
              <HelpCircle className="w-6 h-6 text-white" />
              <span className="text-xs text-white font-medium">Maybe</span>
            </button>
          )}

          {/* Swipe Right / Keep */}
          <button
            onClick={onSwipeRight}
            className="flex flex-col items-center space-y-2 p-4 bg-green-500 hover:bg-green-600 rounded-full transition-colors duration-200"
          >
            <Heart className="w-6 h-6 text-white" />
            <span className="text-xs text-white font-medium">Keep</span>
          </button>
        </div>

      </div>
    </div>
  );
}

