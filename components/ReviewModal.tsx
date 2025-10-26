'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { SimplifiedTrack } from '@/lib/types';
import { X, Check, RotateCcw, Download, Trash2, Music } from 'lucide-react';
import Image from 'next/image';

interface ReviewDecision {
  track: SimplifiedTrack;
  decision: 'keep' | 'remove';
  timestamp: number;
}

interface ReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  decisions: ReviewDecision[];
  onUpdateDecision: (index: number, newDecision: 'keep' | 'remove') => void;
  onConfirmChanges: () => void;
  onStartOver: () => void;
}

export function ReviewModal({
  isOpen,
  onClose,
  decisions,
  onUpdateDecision,
  onConfirmChanges,
  onStartOver
}: ReviewModalProps) {
  const [activeTab, setActiveTab] = useState<'keep' | 'remove'>('keep');
  
  const keepDecisions = decisions.filter(d => d.decision === 'keep');
  const removeDecisions = decisions.filter(d => d.decision === 'remove');
  
  const currentDecisions = activeTab === 'keep' ? keepDecisions : removeDecisions;

  const formatDate = (addedAt: string) => {
    const date = new Date(addedAt);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 bg-black bg-opacity-75 z-50 flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="bg-gray-900 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="p-6 border-b border-gray-700">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-white mb-2">Review Your Decisions</h2>
                  <p className="text-gray-400">
                    {decisions.length} pending decisions • {keepDecisions.length} to keep • {removeDecisions.length} to remove
                  </p>
                  <p className="text-sm text-yellow-400 mt-1">
                    Changes will be applied when you confirm
                  </p>
                </div>
                <button
                  onClick={onClose}
                  className="p-2 hover:bg-gray-800 rounded-lg transition-colors duration-200"
                >
                  <X size={24} className="text-gray-400" />
                </button>
              </div>
            </div>

            {/* Tabs */}
            <div className="px-6 py-4 border-b border-gray-700">
              <div className="flex gap-1 bg-gray-800 rounded-lg p-1">
                <button
                  onClick={() => setActiveTab('keep')}
                  className={`flex-1 py-2 px-4 rounded-md transition-colors duration-200 flex items-center justify-center gap-2 ${
                    activeTab === 'keep'
                      ? 'bg-green-600 text-white'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  <Check size={16} />
                  Keep ({keepDecisions.length})
                </button>
                <button
                  onClick={() => setActiveTab('remove')}
                  className={`flex-1 py-2 px-4 rounded-md transition-colors duration-200 flex items-center justify-center gap-2 ${
                    activeTab === 'remove'
                      ? 'bg-red-600 text-white'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  <X size={16} />
                  Remove ({removeDecisions.length})
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6">
              {currentDecisions.length === 0 ? (
                <div className="text-center py-12">
                  <Music size={48} className="text-gray-600 mx-auto mb-4" />
                  <p className="text-gray-400 text-lg">No tracks in this category</p>
                </div>
              ) : (
                <div className="grid gap-3">
                  {currentDecisions.map((decision, index) => (
                    <motion.div
                      key={decision.timestamp}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-center gap-4 p-4 bg-gray-800 rounded-lg hover:bg-gray-750 transition-colors duration-200"
                    >
                      {/* Album Art */}
                      <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-700 flex-shrink-0">
                        {decision.track.image ? (
                          <Image
                            src={decision.track.image}
                            alt={decision.track.name}
                            width={48}
                            height={48}
                            className="w-full h-full object-cover"
                            unoptimized
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-purple-900 to-blue-900 flex items-center justify-center">
                            <Music size={20} className="text-gray-400" />
                          </div>
                        )}
                      </div>

                      {/* Track Info */}
                      <div className="flex-1 min-w-0">
                        <h3 className="text-white font-medium truncate">
                          {decision.track.name}
                        </h3>
                        <p className="text-gray-400 text-sm truncate">
                          {decision.track.artistsText}
                        </p>
                        <p className="text-gray-500 text-xs">
                          Added {formatDate(decision.track.added_at)}
                        </p>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => onUpdateDecision(
                            decisions.findIndex(d => d.timestamp === decision.timestamp),
                            activeTab === 'keep' ? 'remove' : 'keep'
                          )}
                          className={`px-3 py-1 rounded-md text-sm font-medium transition-colors duration-200 ${
                            activeTab === 'keep'
                              ? 'bg-red-600 hover:bg-red-700 text-white'
                              : 'bg-green-600 hover:bg-green-700 text-white'
                          }`}
                        >
                          {activeTab === 'keep' ? 'Remove' : 'Keep'}
                        </button>
                        <button
                          onClick={() => onUpdateDecision(
                            decisions.findIndex(d => d.timestamp === decision.timestamp),
                            activeTab === 'keep' ? 'remove' : 'keep'
                          )}
                          className="p-2 hover:bg-gray-700 rounded transition-colors duration-200"
                          title="Change decision"
                        >
                          <RotateCcw size={16} className="text-gray-400" />
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer Actions */}
            <div className="p-6 border-t border-gray-700">
              <div className="flex items-center justify-between">
                <div className="flex gap-3">
                  <button
                    onClick={onStartOver}
                    className="px-4 py-2 text-gray-400 hover:text-white transition-colors duration-200 flex items-center gap-2"
                  >
                    <RotateCcw size={16} />
                    Start Over
                  </button>
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={onClose}
                    className="px-6 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors duration-200"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={onConfirmChanges}
                    className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors duration-200 flex items-center gap-2"
                  >
                    <Check size={16} />
                    Confirm Changes
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
