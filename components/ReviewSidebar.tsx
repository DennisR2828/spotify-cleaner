'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { SimplifiedTrack } from '@/lib/types';
import { ChevronLeft, ChevronRight, Check, X, Eye, RotateCcw } from 'lucide-react';

interface ReviewDecision {
  track: SimplifiedTrack;
  decision: 'keep' | 'remove';
  timestamp: number;
}

interface ReviewSidebarProps {
  decisions: ReviewDecision[];
  onUndo: (index: number) => void;
  onOpenFullReview: () => void;
  totalTracks: number;
  currentIndex: number;
}

export function ReviewSidebar({ 
  decisions, 
  onUndo, 
  onOpenFullReview, 
  totalTracks, 
  currentIndex 
}: ReviewSidebarProps) {
  const [isExpanded, setIsExpanded] = useState(true);
  
  const keepCount = decisions.filter(d => d.decision === 'keep').length;
  const removeCount = decisions.filter(d => d.decision === 'remove').length;
  const progress = currentIndex / totalTracks;
  
  const recentDecisions = decisions.slice(-5).reverse(); // Show last 5 decisions

  return (
    <>
      {/* Collapsed Sidebar - Only show when collapsed */}
      {!isExpanded && (
        <motion.div
          className="fixed right-0 top-1/2 -translate-y-1/2 z-40"
          initial={{ x: 0 }}
          animate={{ x: 0 }}
          transition={{ duration: 0.3, ease: "easeInOut" }}
        >
          <div className="bg-gray-800/95 backdrop-blur-sm rounded-l-2xl shadow-2xl border border-gray-700">
            {/* Toggle Button */}
            <button
              onClick={() => setIsExpanded(true)}
              className="w-12 h-16 bg-gray-700 hover:bg-gray-600 rounded-l-2xl flex items-center justify-center transition-colors duration-200"
            >
              <ChevronLeft size={20} className="text-white" />
            </button>
          </div>
        </motion.div>
      )}

      {/* Expanded Sidebar */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            className="fixed right-0 top-1/2 -translate-y-1/2 z-40"
            initial={{ x: 0 }}
            animate={{ x: 0 }}
            exit={{ x: 320 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
          >
            <div className="w-80 h-96 bg-gray-800/95 backdrop-blur-sm rounded-l-2xl shadow-2xl border border-gray-700 flex flex-col">
              {/* Header */}
              <div className="p-4 border-b border-gray-700">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h3 className="text-lg font-bold text-white">Review Progress</h3>
                    <p className="text-xs text-gray-400">Pending decisions</p>
                  </div>
                  <button
                    onClick={() => setIsExpanded(false)}
                    className="p-1 hover:bg-gray-700 rounded transition-colors duration-200"
                    title="Minimize sidebar"
                  >
                    <ChevronRight size={20} className="text-gray-400" />
                  </button>
                </div>
                
                {/* Progress Bar */}
                <div className="w-full bg-gray-700 rounded-full h-2 mb-2">
                  <div 
                    className="bg-green-500 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${progress * 100}%` }}
                  />
                </div>
                <p className="text-sm text-gray-400">
                  {currentIndex} of {totalTracks} tracks reviewed
                </p>
              </div>

              {/* Stats */}
              <div className="p-4 border-b border-gray-700">
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-500">{keepCount}</div>
                    <div className="text-sm text-gray-400">Keep</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-red-500">{removeCount}</div>
                    <div className="text-sm text-gray-400">Remove</div>
                  </div>
                </div>
              </div>

              {/* Recent Decisions */}
              <div className="flex-1 p-4 overflow-y-auto">
                <h4 className="text-sm font-semibold text-gray-300 mb-3">Recent Decisions</h4>
                <div className="space-y-2">
                  {recentDecisions.length === 0 ? (
                    <p className="text-gray-500 text-sm">No decisions yet</p>
                  ) : (
                    recentDecisions.map((decision, index) => (
                      <motion.div
                        key={decision.timestamp}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex items-center justify-between p-2 bg-gray-700 rounded-lg"
                      >
                        <div className="flex items-center gap-2 flex-1 min-w-0">
                          {decision.decision === 'keep' ? (
                            <Check size={16} className="text-green-500 flex-shrink-0" />
                          ) : (
                            <X size={16} className="text-red-500 flex-shrink-0" />
                          )}
                          <div className="min-w-0 flex-1">
                            <p className="text-white text-sm font-medium truncate">
                              {decision.track.name}
                            </p>
                            <p className="text-gray-400 text-xs truncate">
                              {decision.track.artistsText}
                            </p>
                          </div>
                        </div>
                        <button
                          onClick={() => onUndo(decisions.length - 1 - index)}
                          className="p-1 hover:bg-gray-600 rounded transition-colors duration-200"
                          title="Undo this decision"
                        >
                          <RotateCcw size={14} className="text-gray-400" />
                        </button>
                      </motion.div>
                    ))
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="p-4 border-t border-gray-700">
                <button
                  onClick={onOpenFullReview}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg flex items-center justify-center gap-2 transition-colors duration-200"
                >
                  <Eye size={16} />
                  Review All
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
