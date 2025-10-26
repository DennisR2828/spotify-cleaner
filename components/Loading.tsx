'use client';

import { motion } from 'framer-motion';
import { Music } from 'lucide-react';

export function Loading({ message = 'Loading...' }: { message?: string }) {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          className="inline-block mb-4"
        >
          <Music className="w-12 h-12 text-green-400" />
        </motion.div>
        <p className="text-gray-300 text-lg">{message}</p>
      </div>
    </div>
  );
}

